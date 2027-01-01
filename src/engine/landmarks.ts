import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { FacePhotoQuality, FeatureVector8 } from '../types/poketing';
import { averageFeatures8, extractFacialGeometry } from './features';

const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// Roll (in-plane head tilt) is mathematically auto-corrected in extractFacialGeometry -> no warning needed.
// Only strong 3D side-profile rotation (Yaw >= 22 deg) causes perspective foreshortening warning.
const YAW_WARNING_DEG = 22;
const MAX_CANVAS_DIM = 1024;

// Minimum detected face size thresholds to ensure accurate eye/brow/lip landmarks
const MIN_FACE_WIDTH_PX = 72;
const MIN_FACE_HEIGHT_PX = 85;
const MIN_FACE_WIDTH_RATIO = 0.12;
const MIN_FACE_HEIGHT_RATIO = 0.1;

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

export type FaceQualityErrorCode =
  | 'NO_FACE'
  | 'MULTIPLE_FACES'
  | 'FACE_TOO_SMALL'
  | 'IMAGE_LOAD_FAILED'
  | 'ENGINE_INIT_FAILED';

export class FaceQualityError extends Error {
  code: FaceQualityErrorCode;
  photoIndex: number;
  fileName: string;

  constructor(code: FaceQualityErrorCode, message: string, photoIndex = 0, fileName = '') {
    super(message);
    this.name = 'FaceQualityError';
    this.code = code;
    this.photoIndex = photoIndex;
    this.fileName = fileName;
  }
}

function isFaceTooSmall(extracted: {
  faceWidthPx: number;
  faceHeightPx: number;
  faceWidthRatio: number;
  faceHeightRatio: number;
}): boolean {
  if (extracted.faceWidthPx < MIN_FACE_WIDTH_PX || extracted.faceHeightPx < MIN_FACE_HEIGHT_PX) {
    return true;
  }
  if (
    extracted.faceWidthRatio < MIN_FACE_WIDTH_RATIO &&
    extracted.faceHeightRatio < MIN_FACE_HEIGHT_RATIO
  ) {
    return true;
  }
  return false;
}

async function createFaceLandmarker(): Promise<FaceLandmarker> {
  try {
    const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
    try {
      return await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        numFaces: 3,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: true,
      });
    } catch {
      return await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate: 'CPU',
        },
        runningMode: 'IMAGE',
        numFaces: 3,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: true,
      });
    }
  } catch (err) {
    landmarkerPromise = null;
    throw new FaceQualityError(
      'ENGINE_INIT_FAILED',
      `온디바이스 얼굴 분석 엔진(MediaPipe) 로드에 실패했습니다. 네트워크 연결을 확인한 뒤 다시 시도해주세요. (${err instanceof Error ? err.message : String(err)})`
    );
  }
}

export function getFaceLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = createFaceLandmarker();
  }
  return landmarkerPromise;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
    img.src = src;
  });
}

/**
 * Draws image onto an aspect-preserving, EXIF-baked offscreen canvas
 * so MediaPipe and extractFacialGeometry use the exact same pixel dimensions.
 */
function renderToNormalizedCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const srcW = Math.max(1, img.naturalWidth || img.width);
  const srcH = Math.max(1, img.naturalHeight || img.height);
  const scale = Math.min(1, MAX_CANVAS_DIM / Math.max(srcW, srcH));
  const dstW = Math.max(1, Math.round(srcW * scale));
  const dstH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = dstW;
  canvas.height = dstH;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, dstW, dstH);
  }
  return canvas;
}

export interface MultiPhotoExtractionResult {
  averagedFeatures8: FeatureVector8;
  qualityReports: FacePhotoQuality[];
  hasAnyAngleWarning: boolean;
}

/**
 * Processes 1~3 uploaded photo files strictly inside browser memory.
 * Object URLs and offscreen canvas buffers are immediately released upon completion.
 */
export async function extractFaceFeaturesFromFiles(
  files: File[],
  onStatus?: (message: string) => void
): Promise<MultiPhotoExtractionResult> {
  if (files.length === 0) {
    throw new FaceQualityError('IMAGE_LOAD_FAILED', '분석할 얼굴 사진을 1장 이상 선택해주세요.');
  }

  onStatus?.('온디바이스 MediaPipe 랜드마크 모델 준비 중...');
  const landmarker = await getFaceLandmarker();

  const vectors: FeatureVector8[] = [];
  const qualityReports: FacePhotoQuality[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    onStatus?.(
      files.length > 1
        ? `사진 ${i + 1}/${files.length} 정밀 랜드마크 추출 중... (메모리 전용)`
        : '478개 얼굴 랜드마크 추출 중... (메모리 전용)'
    );

    const objectUrl = URL.createObjectURL(file);
    let canvas: HTMLCanvasElement | null = null;
    try {
      let img: HTMLImageElement;
      try {
        img = await loadImageElement(objectUrl);
      } catch {
        throw new FaceQualityError(
          'IMAGE_LOAD_FAILED',
          `${i + 1}번째 사진("${file.name}")을 불러올 수 없습니다. JPG, PNG, WebP 이미지를 사용해주세요.`,
          i,
          file.name
        );
      }

      canvas = renderToNormalizedCanvas(img);
      const result = landmarker.detect(canvas);
      const faceCount = result.faceLandmarks?.length ?? 0;

      if (faceCount === 0) {
        throw new FaceQualityError(
          'NO_FACE',
          `${i + 1}번째 사진에서 얼굴을 찾지 못했습니다. 밝은 조명에서 정면 얼굴이 잘 보이는 사진으로 다시 올려주세요.`,
          i,
          file.name
        );
      }

      if (faceCount >= 2) {
        throw new FaceQualityError(
          'MULTIPLE_FACES',
          `${i + 1}번째 사진에서 ${faceCount}명의 얼굴이 감지되었습니다. 정확한 분석을 위해 혼자 나온 단독 사진을 올려주세요.`,
          i,
          file.name
        );
      }

      const landmarks = result.faceLandmarks[0];
      const matrixData = result.facialTransformationMatrixes?.[0]?.data;
      const extracted = extractFacialGeometry(
        landmarks,
        canvas.width,
        canvas.height,
        matrixData ? Array.from(matrixData) : undefined
      );

      if (isFaceTooSmall(extracted)) {
        throw new FaceQualityError(
          'FACE_TOO_SMALL',
          `${i + 1}번째 사진에서 얼굴이 너무 작게 나왔어요(${extracted.faceWidthPx}×${extracted.faceHeightPx}px). 전신·원거리 사진 대신 얼굴이 크게 잘 보이는 상반신/셀카 사진으로 바꿔주세요.`,
          i,
          file.name
        );
      }

      // Roll is automatically counter-rotated; only strong side-profile (Yaw >= 22°) triggers warning
      const absYaw = Math.abs(extracted.yawDeg);
      const hasAngleWarning = absYaw >= YAW_WARNING_DEG;

      qualityReports.push({
        photoIndex: i,
        fileName: file.name,
        faceCount,
        rollDeg: extracted.rollDeg,
        yawDeg: extracted.yawDeg,
        hasAngleWarning,
        warningReason: hasAngleWarning ? `옆모습 회전(Yaw) 약 ${Math.round(absYaw)}°` : undefined,
      });

      vectors.push(extracted.features8);
    } finally {
      // Absolute Privacy Principle: immediately release memory & object URL
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      URL.revokeObjectURL(objectUrl);
    }
  }

  return {
    averagedFeatures8: averageFeatures8(vectors),
    qualityReports,
    hasAnyAngleWarning: qualityReports.some((r) => r.hasAngleWarning),
  };
}

export interface BatchCalibrationPhotoOutcome {
  fileName: string;
  accepted: boolean;
  reason?: string;
  features8?: FeatureVector8;
  rollDeg?: number;
  yawDeg?: number;
}

/**
 * Extracts a single photo strictly in browser memory for the ?debug=1 batch calibrator.
 * Auto-corrects Roll; rejects photos with != 1 face, too-small face, or |yaw| > 22°.
 */
export async function extractSinglePhotoForCalibration(
  file: File
): Promise<BatchCalibrationPhotoOutcome> {
  const landmarker = await getFaceLandmarker();
  const objectUrl = URL.createObjectURL(file);
  let canvas: HTMLCanvasElement | null = null;
  try {
    const img = await loadImageElement(objectUrl);
    canvas = renderToNormalizedCanvas(img);
    const result = landmarker.detect(canvas);
    const faceCount = result.faceLandmarks?.length ?? 0;

    if (faceCount !== 1) {
      return {
        fileName: file.name,
        accepted: false,
        reason: faceCount === 0 ? '얼굴 미감지 (0명)' : `다중 얼굴 감지 (${faceCount}명)`,
      };
    }

    const landmarks = result.faceLandmarks[0];
    const matrixData = result.facialTransformationMatrixes?.[0]?.data;
    const extracted = extractFacialGeometry(
      landmarks,
      canvas.width,
      canvas.height,
      matrixData ? Array.from(matrixData) : undefined
    );

    if (isFaceTooSmall(extracted)) {
      return {
        fileName: file.name,
        accepted: false,
        reason: `얼굴 크기 부족 (${extracted.faceWidthPx}×${extracted.faceHeightPx}px)`,
      };
    }

    if (Math.abs(extracted.yawDeg) > YAW_WARNING_DEG) {
      return {
        fileName: file.name,
        accepted: false,
        reason: `측면 회전 초과 (Yaw ${extracted.yawDeg}°)`,
        rollDeg: extracted.rollDeg,
        yawDeg: extracted.yawDeg,
      };
    }

    return {
      fileName: file.name,
      accepted: true,
      features8: extracted.features8,
      rollDeg: extracted.rollDeg,
      yawDeg: extracted.yawDeg,
    };
  } catch (err) {
    return {
      fileName: file.name,
      accepted: false,
      reason: err instanceof Error ? err.message : '이미지 분석 실패',
    };
  } finally {
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
    URL.revokeObjectURL(objectUrl);
  }
}
