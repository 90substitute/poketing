import type { FeatureVector10, FeatureVector8 } from '../types/poketing';

export interface NormalizedLandmark2D {
  x: number;
  y: number;
  z?: number;
}

interface Point2D {
  x: number;
  y: number;
}

function dist2D(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function mid2D(a: Point2D, b: Point2D): Point2D {
  return { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
}

function safeDiv(num: number, den: number, fallback = 0): number {
  return Math.abs(den) > 1e-6 ? num / den : fallback;
}

export interface ExtractedGeometry {
  features8: FeatureVector8;
  rollDeg: number;
  yawDeg: number;
  faceWidthPx: number;
  faceHeightPx: number;
  faceWidthRatio: number;
  faceHeightRatio: number;
}

/**
 * Extracts 8 pixel-aspect-restored, roll-aligned facial geometry features
 * from MediaPipe 478 FaceLandmarker landmarks.
 *
 * IMPORTANT: Kept 100% mathematically identical to scripts/calibrate_faces.py.
 *  - Pixel aspect ratio restoration: (lm.x * imageWidth, lm.y * imageHeight)
 *  - Roll counter-rotation around outer eye corners (33, 263)
 *  - Angles in degrees with browser y-down sign convention (y_inner - y_outer > 0 = upturned)
 */
export function extractFacialGeometry(
  landmarks: NormalizedLandmark2D[],
  imageWidth: number,
  imageHeight: number,
  transformationMatrixData?: number[]
): ExtractedGeometry {
  if (!landmarks || landmarks.length < 468) {
    throw new Error('얼굴 랜드마크가 충분히 감지되지 않았습니다.');
  }

  const w = Math.max(1, imageWidth);
  const h = Math.max(1, imageHeight);

  // Step 1: Restore pixel aspect ratio from MediaPipe normalized [0, 1] landmarks
  const pts: Point2D[] = landmarks.map((lm) => ({
    x: lm.x * w,
    y: lm.y * h,
  }));

  // Step 2: Compute Roll angle from outer eye corners (33, 263) and counter-rotate
  const p33 = pts[33];
  const p263 = pts[263];
  const eyeCenter = mid2D(p33, p263);

  const leftOuter = p33.x <= p263.x ? p33 : p263;
  const rightOuter = p33.x <= p263.x ? p263 : p33;
  const rollRad = Math.atan2(rightOuter.y - leftOuter.y, rightOuter.x - leftOuter.x);
  const rollDeg = (rollRad * 180) / Math.PI;

  const cosR = Math.cos(-rollRad);
  const sinR = Math.sin(-rollRad);
  const aligned: Point2D[] = pts.map((p) => {
    const dx = p.x - eyeCenter.x;
    const dy = p.y - eyeCenter.y;
    return {
      x: eyeCenter.x + dx * cosR - dy * sinR,
      y: eyeCenter.y + dx * sinR + dy * cosR,
    };
  });

  // Estimate Yaw (degrees) from nose-to-cheek asymmetry & optional 4x4 pose matrix
  const noseTip = aligned[1];
  const cheekL = aligned[234];
  const cheekR = aligned[454];
  const dLeft = Math.abs(noseTip.x - cheekL.x);
  const dRight = Math.abs(cheekR.x - noseTip.x);
  const asym = safeDiv(Math.abs(dLeft - dRight), dLeft + dRight, 0);
  let yawDeg = (Math.asin(Math.min(1, asym)) * 180) / Math.PI;

  if (transformationMatrixData && transformationMatrixData.length === 16) {
    const r02 = transformationMatrixData[8];
    const r22 = transformationMatrixData[10];
    const matrixYawDeg = Math.abs((Math.atan2(r02, r22) * 180) / Math.PI);
    if (Number.isFinite(matrixYawDeg) && matrixYawDeg < 85) {
      yawDeg = Math.max(yawDeg, matrixYawDeg);
    }
  }

  // 1. faceAspect: 얼굴 높이(10-152) / 광대 폭(234-454)
  const faceHeight = dist2D(aligned[10], aligned[152]);
  const cheekWidth = dist2D(aligned[234], aligned[454]);
  const faceAspect = safeDiv(faceHeight, cheekWidth, 1.28);

  // 2. jawTaper: 1 - (하관 폭(172-397) / 광대 폭(234-454))
  const jawWidth = dist2D(aligned[172], aligned[397]);
  const jawTaper = 1 - safeDiv(jawWidth, cheekWidth, 0.78);

  // 3. eyeOpenness: 양안 EAR(159-145/33-133, 386-374/263-362) 평균
  const leftEyeWidth = dist2D(aligned[33], aligned[133]);
  const rightEyeWidth = dist2D(aligned[263], aligned[362]);
  const earLeft = safeDiv(dist2D(aligned[159], aligned[145]), leftEyeWidth, 0.28);
  const earRight = safeDiv(dist2D(aligned[386], aligned[374]), rightEyeWidth, 0.28);
  const eyeOpenness = (earLeft + earRight) * 0.5;

  // 4. canthalTilt (deg): Roll 보정 후 양안 atan2(y_inner - y_outer, |x_outer - x_inner|) 평균
  // Browser y increases downward => higher outer eye corner (smaller y_outer) => positive tilt
  const tiltLeft =
    (Math.atan2(
      aligned[133].y - aligned[33].y,
      Math.max(1e-4, Math.abs(aligned[33].x - aligned[133].x))
    ) *
      180) /
    Math.PI;
  const tiltRight =
    (Math.atan2(
      aligned[362].y - aligned[263].y,
      Math.max(1e-4, Math.abs(aligned[263].x - aligned[362].x))
    ) *
      180) /
    Math.PI;
  const canthalTilt = (tiltLeft + tiltRight) * 0.5;

  // 5. browSlope (deg): 눈썹 내곽 중앙(55/107, 285/336) → 외곽 산 중앙(63/105, 293/334) 상승 각도
  // (MediaPipe 70/300 sits at the downward temple tail yielding -13°; arch midpoints measure true brow slope ~+5~6°)
  const leftBrowInner = mid2D(aligned[55], aligned[107]);
  const leftBrowOuter = mid2D(aligned[63], aligned[105]);
  const rightBrowInner = mid2D(aligned[285], aligned[336]);
  const rightBrowOuter = mid2D(aligned[293], aligned[334]);

  const browLeft =
    (Math.atan2(
      leftBrowInner.y - leftBrowOuter.y,
      Math.max(1e-4, Math.abs(leftBrowOuter.x - leftBrowInner.x))
    ) *
      180) /
    Math.PI;
  const browRight =
    (Math.atan2(
      rightBrowInner.y - rightBrowOuter.y,
      Math.max(1e-4, Math.abs(rightBrowOuter.x - rightBrowInner.x))
    ) *
      180) /
    Math.PI;
  const browSlope = (browLeft + browRight) * 0.5;

  // 6. mouthRatio: 입폭(61-291) / 하관 폭(172-397)
  const mouthWidth = dist2D(aligned[61], aligned[291]);
  const mouthRatio = safeDiv(mouthWidth, jawWidth, 0.45);

  // 7. midfaceRatio: 중안부(168-2) / 얼굴 높이(10-152)
  const midfaceHeight = dist2D(aligned[168], aligned[2]);
  const midfaceRatio = safeDiv(midfaceHeight, faceHeight, 0.34);

  // 8. eyeSpacing: 실제 눈앞머리 간격(243-463) / 양안 전체 폭(130-243, 359-463) 평균
  // (Uses full palpebral fissure corners so canonical ratio ~1.10 instead of inset 133-362/33-133 ~1.46)
  const fullLeftEyeW = dist2D(aligned[130], aligned[243]);
  const fullRightEyeW = dist2D(aligned[359], aligned[463]);
  const interCanthalDist = dist2D(aligned[243], aligned[463]);
  const meanFullEyeWidth = (fullLeftEyeW + fullRightEyeW) * 0.5;
  const eyeSpacing = safeDiv(interCanthalDist, meanFullEyeWidth, 1.1);

  return {
    features8: [
      faceAspect,
      jawTaper,
      eyeOpenness,
      canthalTilt,
      browSlope,
      mouthRatio,
      midfaceRatio,
      eyeSpacing,
    ],
    rollDeg: Math.round(rollDeg * 10) / 10,
    yawDeg: Math.round(yawDeg * 10) / 10,
    faceWidthPx: Math.round(cheekWidth),
    faceHeightPx: Math.round(faceHeight),
    faceWidthRatio: Math.round((cheekWidth / w) * 1000) / 1000,
    faceHeightRatio: Math.round((faceHeight / h) * 1000) / 1000,
  };
}

export function averageFeatures8(vectors: FeatureVector8[]): FeatureVector8 {
  if (vectors.length === 0) {
    throw new Error('평균낼 얼굴 특징 벡터가 없습니다.');
  }
  const sum = [0, 0, 0, 0, 0, 0, 0, 0];
  for (const vec of vectors) {
    for (let i = 0; i < 8; i++) {
      sum[i] += vec[i];
    }
  }
  return sum.map((v) => v / vectors.length) as FeatureVector8;
}

export function combineFeatures10(
  features8: FeatureVector8,
  vibeTemp: number,
  vibeEnergy: number
): FeatureVector10 {
  return [...features8, vibeTemp, vibeEnergy] as FeatureVector10;
}
