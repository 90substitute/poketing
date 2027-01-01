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

function safeDiv(num: number, den: number, fallback = 0): number {
  return Math.abs(den) > 1e-6 ? num / den : fallback;
}

export interface ExtractedGeometry {
  features8: FeatureVector8;
  rollDeg: number;
  yawDeg: number;
}

/**
 * Extracts 8 roll-aligned, aspect-ratio-corrected facial geometry features
 * from MediaPipe 478 FaceLandmarker landmarks.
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

  // Convert normalized [0,1] landmarks to isotropic pixel space
  const pts: Point2D[] = landmarks.map((lm) => ({
    x: lm.x * w,
    y: lm.y * h,
  }));

  // Compute roll from outer eye corners (33: subject right / image left, 263: subject left / image right)
  const p33 = pts[33];
  const p263 = pts[263];
  const midX = (p33.x + p263.x) * 0.5;
  const midY = (p33.y + p263.y) * 0.5;

  // Ensure vector goes left-to-right in image space so roll is near 0° for upright faces
  const leftOuter = p33.x <= p263.x ? p33 : p263;
  const rightOuter = p33.x <= p263.x ? p263 : p33;
  const rollRad = Math.atan2(rightOuter.y - leftOuter.y, rightOuter.x - leftOuter.x);
  const rollDeg = (rollRad * 180) / Math.PI;

  // Counter-rotate all 2D coordinates by -rollRad to normalize head tilt
  const cosR = Math.cos(-rollRad);
  const sinR = Math.sin(-rollRad);
  const aligned: Point2D[] = pts.map((p) => {
    const dx = p.x - midX;
    const dy = p.y - midY;
    return {
      x: midX + dx * cosR - dy * sinR,
      y: midY + dx * sinR + dy * cosR,
    };
  });

  // Estimate yaw from horizontal nose-to-cheek asymmetry (and cross-check with pose matrix if present)
  const noseTip = aligned[1];
  const cheekL = aligned[234];
  const cheekR = aligned[454];
  const dLeft = Math.abs(noseTip.x - cheekL.x);
  const dRight = Math.abs(cheekR.x - noseTip.x);
  const asym = safeDiv(Math.abs(dLeft - dRight), dLeft + dRight, 0);
  let yawDeg = (Math.asin(Math.min(1, asym)) * 180) / Math.PI;

  if (transformationMatrixData && transformationMatrixData.length === 16) {
    // Column-major 4x4 matrix from MediaPipe: R(0,2) = m[8], R(2,2) = m[10]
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
  const faceAspect = safeDiv(faceHeight, cheekWidth, 1.32);

  // 2. jawTaper: 1 - (하관 폭(172-397) / 광대 폭(234-454))
  const jawWidth = dist2D(aligned[172], aligned[397]);
  const jawTaper = 1 - safeDiv(jawWidth, cheekWidth, 0.78);

  // 3. eyeOpenness: 양안 EAR(159-145/33-133, 386-374/263-362) 평균
  const leftEyeWidth = dist2D(aligned[33], aligned[133]);
  const rightEyeWidth = dist2D(aligned[263], aligned[362]);
  const earLeft = safeDiv(dist2D(aligned[159], aligned[145]), leftEyeWidth, 0.31);
  const earRight = safeDiv(dist2D(aligned[386], aligned[374]), rightEyeWidth, 0.31);
  const eyeOpenness = (earLeft + earRight) * 0.5;

  // 4. canthalTilt: Roll 보정 후 양안 atan2(y_inner - y_outer, |x_outer - x_inner|) 평균 (deg)
  // Browser y increases downward => higher outer eye corner has smaller y_outer => positive tilt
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

  // 5. browSlope: 눈썹 외곽(70,300)-내곽(107,336) 상승 각도 평균 (deg)
  const browLeft =
    (Math.atan2(
      aligned[107].y - aligned[70].y,
      Math.max(1e-4, Math.abs(aligned[70].x - aligned[107].x))
    ) *
      180) /
    Math.PI;
  const browRight =
    (Math.atan2(
      aligned[336].y - aligned[300].y,
      Math.max(1e-4, Math.abs(aligned[300].x - aligned[336].x))
    ) *
      180) /
    Math.PI;
  const browSlope = (browLeft + browRight) * 0.5;

  // 6. mouthRatio: 입폭(61-291) / 하관 폭(172-397)
  const mouthWidth = dist2D(aligned[61], aligned[291]);
  const mouthRatio = safeDiv(mouthWidth, jawWidth, 0.44);

  // 7. midfaceRatio: 중안부(168-2) / 얼굴 높이(10-152)
  const midfaceHeight = dist2D(aligned[168], aligned[2]);
  const midfaceRatio = safeDiv(midfaceHeight, faceHeight, 0.34);

  // 8. eyeSpacing: 내안각 거리(133-362) / 양안 폭 평균
  const interCanthalDist = dist2D(aligned[133], aligned[362]);
  const meanEyeWidth = (leftEyeWidth + rightEyeWidth) * 0.5;
  const eyeSpacing = safeDiv(interCanthalDist, meanEyeWidth, 1.15);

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
