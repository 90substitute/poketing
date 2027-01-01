import type { FeatureVector10, FeatureVector8 } from '../types/poketing';

export interface AxisCalibrationMeta {
  index: number;
  key: string;
  label: string;
  unit: string;
  mu: number;
  sigma: number;
  isSlider?: boolean;
  positivePhrase: string;
  negativePhrase: string;
  positiveTrait: string;
  negativeTrait: string;
}

/**
 * Empirically calibrated (mu, sigma) for pixel-isotropic, roll-aligned
 * MediaPipe FaceLandmarker 478-point geometry + 2 vibe sliders.
 */
export const AXIS_CALIBRATION: readonly AxisCalibrationMeta[] = [
  {
    index: 0,
    key: 'faceAspect',
    label: '얼굴 세로 비율',
    unit: 'ratio',
    mu: 1.32,
    sigma: 0.11,
    positivePhrase: '시원하게 뻗은 세련된 얼굴선',
    negativePhrase: '동글고 친근한 동안 비율의 얼굴형',
    positiveTrait: '슬림·세련 라인',
    negativeTrait: '동안·둥근 라인',
  },
  {
    index: 1,
    key: 'jawTaper',
    label: '턱선 샤프도',
    unit: 'ratio',
    mu: 0.22,
    sigma: 0.055,
    positivePhrase: '날렵하게 정리된 V라인 하관',
    negativePhrase: '부드럽고 안정감 있는 하관 윤곽',
    positiveTrait: '샤프한 턱선',
    negativeTrait: '부드러운 하관',
  },
  {
    index: 2,
    key: 'eyeOpenness',
    label: '눈매 크기 (EAR)',
    unit: 'EAR',
    mu: 0.31,
    sigma: 0.06,
    positivePhrase: '또렷하고 맑게 트인 큰 눈망울',
    negativePhrase: '그윽하고 시크하게 길게 뻗은 눈매',
    positiveTrait: '크고 맑은 눈매',
    negativeTrait: '그윽한 눈매',
  },
  {
    index: 3,
    key: 'canthalTilt',
    label: '눈꼬리 각도',
    unit: 'deg',
    mu: 4.5,
    sigma: 3.8,
    positivePhrase: '살짝 올라간 도도한 고양이·여우 눈꼬리',
    negativePhrase: '순하고 다정하게 내려온 강아지 눈꼬리',
    positiveTrait: '올라간 눈꼬리',
    negativeTrait: '순한 눈꼬리',
  },
  {
    index: 4,
    key: 'browSlope',
    label: '눈썹 상승 각도',
    unit: 'deg',
    mu: 6.5,
    sigma: 4.8,
    positivePhrase: '또렷한 카리스마가 느껴지는 눈썹 라인',
    negativePhrase: '선하고 부드러운 인상을 주는 눈썹 결',
    positiveTrait: '또렷한 눈썹 각도',
    negativeTrait: '부드러운 눈썹선',
  },
  {
    index: 5,
    key: 'mouthRatio',
    label: '입매 비율',
    unit: 'ratio',
    mu: 0.44,
    sigma: 0.055,
    positivePhrase: '환하고 호감 가는 시원한 입매',
    negativePhrase: '단정하고 세련된 분위기의 오밀조밀한 입매',
    positiveTrait: '시원한 입매',
    negativeTrait: '단정한 입매',
  },
  {
    index: 6,
    key: 'midfaceRatio',
    label: '중안부 비율',
    unit: 'ratio',
    mu: 0.34,
    sigma: 0.032,
    positivePhrase: '성숙하고 우아한 중심 균형의 중안부',
    negativePhrase: '생기 있고 어려 보이는 컴팩트한 중안부',
    positiveTrait: '성숙한 중안부',
    negativeTrait: '동안 중안부',
  },
  {
    index: 7,
    key: 'eyeSpacing',
    label: '미간 여백 비율',
    unit: 'ratio',
    mu: 1.15,
    sigma: 0.14,
    positivePhrase: '여유롭고 신비로운 매력의 눈 사이 밸런스',
    negativePhrase: '집중도 높은 또렷한 인상의 중심 이목구비',
    positiveTrait: '여유로운 눈 간격',
    negativeTrait: '또렷한 중심 집중도',
  },
  {
    index: 8,
    key: 'vibeTemp',
    label: '첫인상 온도감',
    unit: 'slider',
    mu: 0,
    sigma: 1,
    isSlider: true,
    positivePhrase: '도시적이고 세련된 쿨톤 첫인상',
    negativePhrase: '다가가기 편한 포근하고 따뜻한 첫인상',
    positiveTrait: '시크·쿨 무드',
    negativeTrait: '포근·따뜻 무드',
  },
  {
    index: 9,
    key: 'vibeEnergy',
    label: '텐션·에너지',
    unit: 'slider',
    mu: 0,
    sigma: 1,
    isSlider: true,
    positivePhrase: '주변을 환하게 만드는 활발하고 유쾌한 에너지',
    negativePhrase: '깊이 있고 신비로운 차분한 분위기',
    positiveTrait: '활발·장난기',
    negativeTrait: '차분·신비',
  },
] as const;

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function standardizeFeatures(raw10: FeatureVector10): FeatureVector10 {
  const z = new Array<number>(10);
  for (let i = 0; i < 8; i++) {
    const { mu, sigma } = AXIS_CALIBRATION[i];
    const standardized = (raw10[i] - mu) / sigma;
    z[i] = clamp(standardized, -2.5, 2.5);
  }
  // Slider axes (8: vibeTemp, 9: vibeEnergy) are already centered in [-1.5, +1.5]
  z[8] = clamp(raw10[8], -2.5, 2.5);
  z[9] = clamp(raw10[9], -2.5, 2.5);
  return z as FeatureVector10;
}

/**
 * Generates a realistic raw 8D facial geometry vector for optional photo-free demo testing.
 */
export function buildDemoRawFaceFeatures8(seed: number): FeatureVector8 {
  const raw = new Array<number>(8);
  let state = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < 8; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const u = ((state >>> 8) / 16777216) * 2 - 1; // [-1, 1]
    const { mu, sigma } = AXIS_CALIBRATION[i];
    raw[i] = mu + u * 1.15 * sigma;
  }
  return raw as FeatureVector8;
}
