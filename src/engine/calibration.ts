import type { FeatureVector10, FeatureVector8 } from '../types/poketing';
import calibrationData from './calibration.generated.json';

export type CalibrationAxisKey =
  | 'faceAspect'
  | 'jawTaper'
  | 'eyeOpenness'
  | 'canthalTilt'
  | 'browSlope'
  | 'mouthRatio'
  | 'midfaceRatio'
  | 'eyeSpacing';

export interface CalibrationAxisStat {
  mu: number;
  sigma: number;
}

export interface CalibrationGeneratedData {
  version: number;
  source: string;
  generatedAt: string;
  sampleCount: number;
  trimFraction: number;
  axes: Record<CalibrationAxisKey, CalibrationAxisStat>;
}

export const CALIBRATION_DATA = calibrationData as CalibrationGeneratedData;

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

const AXES = CALIBRATION_DATA.axes;

/**
 * Calibration parameters backed by src/engine/calibration.generated.json.
 * Updating calibration.generated.json via scripts/calibrate_faces.py or the
 * in-browser batch calibrator immediately updates runtime Z-score normalization.
 */
export const AXIS_CALIBRATION: readonly AxisCalibrationMeta[] = [
  {
    index: 0,
    key: 'faceAspect',
    label: '얼굴 세로 비율',
    unit: 'ratio',
    mu: AXES.faceAspect.mu,
    sigma: AXES.faceAspect.sigma,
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
    mu: AXES.jawTaper.mu,
    sigma: AXES.jawTaper.sigma,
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
    mu: AXES.eyeOpenness.mu,
    sigma: AXES.eyeOpenness.sigma,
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
    mu: AXES.canthalTilt.mu,
    sigma: AXES.canthalTilt.sigma,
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
    mu: AXES.browSlope.mu,
    sigma: AXES.browSlope.sigma,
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
    mu: AXES.mouthRatio.mu,
    sigma: AXES.mouthRatio.sigma,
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
    mu: AXES.midfaceRatio.mu,
    sigma: AXES.midfaceRatio.sigma,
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
    mu: AXES.eyeSpacing.mu,
    sigma: AXES.eyeSpacing.sigma,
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

export const FACIAL_AXIS_KEYS: readonly CalibrationAxisKey[] = [
  'faceAspect',
  'jawTaper',
  'eyeOpenness',
  'canthalTilt',
  'browSlope',
  'mouthRatio',
  'midfaceRatio',
  'eyeSpacing',
];

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function standardizeFeatures(
  raw10: FeatureVector10,
  overrideAxes?: Record<CalibrationAxisKey, CalibrationAxisStat>
): FeatureVector10 {
  const z = new Array<number>(10);
  for (let i = 0; i < 8; i++) {
    const key = FACIAL_AXIS_KEYS[i];
    const stat = overrideAxes ? overrideAxes[key] : AXIS_CALIBRATION[i];
    const safeSigma = Math.max(1e-4, stat.sigma);
    const standardized = (raw10[i] - stat.mu) / safeSigma;
    z[i] = clamp(standardized, -2.5, 2.5);
  }
  // Slider axes (8: vibeTemp, 9: vibeEnergy) are centered in [-1.5, +1.5]
  z[8] = clamp(raw10[8], -2.5, 2.5);
  z[9] = clamp(raw10[9], -2.5, 2.5);
  return z as FeatureVector10;
}

/**
 * Computes 5% trimmed mean (mu) and sample std (sigma) per axis across a batch of 8D vectors.
 */
export function computeTrimmedCalibrationStats(
  samples: FeatureVector8[],
  trimFraction = 0.05
): {
  axes: Record<CalibrationAxisKey, CalibrationAxisStat>;
  summaries: Record<
    CalibrationAxisKey,
    { mu: number; sigma: number; min: number; p10: number; p50: number; p90: number; max: number }
  >;
} {
  if (samples.length === 0) {
    throw new Error('캘리브레이션할 유효 샘플이 없습니다.');
  }

  const percentile = (sorted: number[], p: number) => {
    const idx = clamp((sorted.length - 1) * p, 0, sorted.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  };

  const axes = {} as Record<CalibrationAxisKey, CalibrationAxisStat>;
  const summaries = {} as Record<
    CalibrationAxisKey,
    { mu: number; sigma: number; min: number; p10: number; p50: number; p90: number; max: number }
  >;

  for (let i = 0; i < 8; i++) {
    const key = FACIAL_AXIS_KEYS[i];
    const sorted = samples.map((s) => s[i]).sort((a, b) => a - b);
    const trimCount = sorted.length >= 10 ? Math.floor(sorted.length * trimFraction) : 0;
    const trimmed =
      trimCount > 0 ? sorted.slice(trimCount, sorted.length - trimCount) : sorted;

    const mean = trimmed.reduce((acc, v) => acc + v, 0) / trimmed.length;
    const variance =
      trimmed.length > 1
        ? trimmed.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (trimmed.length - 1)
        : 0;
    const std = Math.max(1e-4, Math.sqrt(variance));

    const round4 = (n: number) => Math.round(n * 10000) / 10000;
    axes[key] = { mu: round4(mean), sigma: round4(std) };
    summaries[key] = {
      mu: round4(mean),
      sigma: round4(std),
      min: round4(sorted[0]),
      p10: round4(percentile(sorted, 0.1)),
      p50: round4(percentile(sorted, 0.5)),
      p90: round4(percentile(sorted, 0.9)),
      max: round4(sorted[sorted.length - 1]),
    };
  }

  return { axes, summaries };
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
    raw[i] = mu + u * 1.25 * sigma;
  }
  return raw as FeatureVector8;
}
