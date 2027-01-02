import { audienceById, eligible } from '../data/audience';
import {
  getBucketSpecies,
  ROSTER,
} from '../data/roster';
import type {
  Gender,
  PokemonSpecies,
  EyeType,
  FaceImpressionSummary,
  FacePhotoQuality,
  FaceShape,
  FeatureVector10,
  HeightTier,
  MatchAnalysisResult,
  MouthVibe,
  PhysiqueBucketKey,
  PhysiqueResult,
  RadarAxis,
  ScoredPokemon,
  SilhouetteType,
  SubCluster,
} from '../types/poketing';
import {
  AXIS_CALIBRATION,
  type CalibrationAxisKey,
  type CalibrationAxisStat,
  clamp,
  standardizeFeatures,
} from './calibration';

export const FEATURE_WEIGHTS: readonly number[] = [
  1.2, 1.1, 1.2, 1.4, 0.9, 0.8, 1.0, 0.8, 1.1, 1.0,
];
const RBF_SIGMA = 3.6;
const RBF_DENOM = 2 * RBF_SIGMA * RBF_SIGMA;
export const RBF_WEIGHT = 0.45;
export const COS_WEIGHT = 0.55;

const FACE_SHAPE_LABELS: Record<FaceShape, string> = {
  round: '둥근 동안형',
  oval: '밸런스 계란형',
  vline: '샤프 V라인형',
  angular: '각진 카리스마형',
  long: '성숙 모델형',
};

const EYE_TYPE_LABELS: Record<EyeType, string> = {
  puppy: '순한 강아지 눈매',
  cat: '도도한 고양이 눈매',
  sharp: '강렬한 샤프 눈매',
  gentle: '포근한 반달 눈매',
};

const MOUTH_VIBE_LABELS: Record<MouthVibe, string> = {
  cute: '오밀조밀 입매',
  neutral: '균형 잡힌 입매',
  wide: '시원한 호감 입매',
};

// Semantic reference vectors mirroring scripts/buildRoster.mjs
const FACE_SHAPE_REFS: Record<FaceShape, [number, number, number, number]> = {
  // [faceAspect(0), jawTaper(1), midfaceRatio(6), eyeSpacing(7)]
  round: [-1.1, -0.6, -0.9, 0.4],
  oval: [0.0, 0.2, 0.0, 0.0],
  vline: [0.3, 1.3, 0.1, -0.2],
  angular: [0.4, -1.1, 0.3, 0.0],
  long: [1.2, 0.4, 1.1, -0.3],
};

const EYE_TYPE_REFS: Record<EyeType, [number, number, number, number]> = {
  // [eyeOpenness(2), canthalTilt(3), browSlope(4), eyeSpacing(7)]
  puppy: [1.1, -0.9, -0.7, 0.5],
  cat: [0.1, 1.3, 0.6, -0.2],
  sharp: [-0.6, 0.7, 1.1, -0.6],
  gentle: [-0.7, -0.6, -0.6, 0.3],
};

/**
 * Classifies the user's measured 10D z-vector into an intuitive Korean
 * face-shape + eye-type + mouth-vibe summary badge for transparent result explanation.
 */
export function classifyFaceImpression(z: FeatureVector10): FaceImpressionSummary {
  const shapeWeights = [1.2, 1.1, 1.0, 0.6];
  const userShape = [z[0], z[1], z[6], z[7]];
  let bestShape: FaceShape = 'oval';
  let bestShapeDist = Infinity;
  for (const [shape, ref] of Object.entries(FACE_SHAPE_REFS) as Array<
    [FaceShape, [number, number, number, number]]
  >) {
    let dSq = 0;
    for (let i = 0; i < 4; i++) {
      dSq += shapeWeights[i] * (userShape[i] - ref[i]) ** 2;
    }
    if (dSq < bestShapeDist) {
      bestShapeDist = dSq;
      bestShape = shape;
    }
  }

  const eyeWeights = [1.2, 1.4, 0.9, 0.6];
  const userEye = [z[2], z[3], z[4], z[7]];
  let bestEye: EyeType = 'puppy';
  let bestEyeDist = Infinity;
  for (const [eye, ref] of Object.entries(EYE_TYPE_REFS) as Array<
    [EyeType, [number, number, number, number]]
  >) {
    let dSq = 0;
    for (let i = 0; i < 4; i++) {
      dSq += eyeWeights[i] * (userEye[i] - ref[i]) ** 2;
    }
    if (dSq < bestEyeDist) {
      bestEyeDist = dSq;
      bestEye = eye;
    }
  }

  const mouthVibe: MouthVibe = z[5] <= -0.45 ? 'cute' : z[5] >= 0.45 ? 'wide' : 'neutral';

  const faceShapeLabel = FACE_SHAPE_LABELS[bestShape];
  const eyeTypeLabel = EYE_TYPE_LABELS[bestEye];
  const mouthVibeLabel = MOUTH_VIBE_LABELS[mouthVibe];

  return {
    faceShape: bestShape,
    faceShapeLabel,
    eyeType: bestEye,
    eyeTypeLabel,
    mouthVibe,
    mouthVibeLabel,
    summaryBadge: `${faceShapeLabel} · ${eyeTypeLabel}`,
  };
}

function weightedNorm(vec: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += FEATURE_WEIGHTS[i] * vec[i] * vec[i];
  }
  return Math.sqrt(sum);
}

function weightedCosine(z: readonly number[], p: readonly number[]): number {
  const normZ = weightedNorm(z);
  const normP = weightedNorm(p);
  if (normZ < 1e-8 || normP < 1e-8) {
    return 0; // zero-vector guard -> (0 + 1)/2 = 0.5
  }
  let dot = 0;
  for (let i = 0; i < 10; i++) {
    dot += FEATURE_WEIGHTS[i] * z[i] * p[i];
  }
  return clamp(dot / (normZ * normP), -1, 1);
}

function buildRadarAxes(z: FeatureVector10): RadarAxis[] {
  const toPct = (v: number) => Math.round(clamp(50 + v * 22, 16, 97));

  const sharpEye = 0.5 * z[3] + 0.35 * z[4] - 0.3 * z[2];
  const youthCute = 0.45 * z[2] - 0.4 * z[6] - 0.25 * z[0];
  const chicCool = 0.5 * z[8] + 0.3 * z[1] + 0.25 * z[3];
  const energyPlay = 0.55 * z[9] + 0.35 * z[5] + 0.2 * z[2];
  const contourBalance = 0.45 * (1.2 - Math.abs(z[0])) + 0.35 * z[1] + 0.2 * z[7];

  return [
    { key: 'sharpEye', label: '눈매 샤프', score: toPct(sharpEye) },
    { key: 'youthCute', label: '동안·귀염', score: toPct(youthCute) },
    { key: 'chicCool', label: '시크·쿨', score: toPct(chicCool) },
    { key: 'energyPlay', label: '활발·텐션', score: toPct(energyPlay) },
    { key: 'contourBalance', label: '윤곽·밸런스', score: toPct(contourBalance) },
  ];
}

function pickReasonAxes(
  z: FeatureVector10,
  topMatch: ScoredPokemon
): {
  topReasonAxes: MatchAnalysisResult['topReasonAxes'];
} {
  const p = topMatch.species.prototype;

  const axisErrors = AXIS_CALIBRATION.map((meta) => {
    const diff = z[meta.index] - p[meta.index];
    const weightedError = FEATURE_WEIGHTS[meta.index] * diff * diff;
    return {
      axisIndex: meta.index,
      key: meta.key,
      label: meta.label,
      zValue: Math.round(z[meta.index] * 100) / 100,
      weightedError: Math.round(weightedError * 1000) / 1000,
      meta,
    };
  });

  const distinctive = axisErrors
    .filter((a) => Math.abs(a.zValue) >= 0.35)
    .sort((a, b) => a.weightedError - b.weightedError);

  const fallback = [...axisErrors].sort((a, b) => a.weightedError - b.weightedError);

  const picked = [...distinctive];
  for (const item of fallback) {
    if (picked.length >= 2) break;
    if (!picked.some((pItem) => pItem.axisIndex === item.axisIndex)) {
      picked.push(item);
    }
  }

  const first = picked[0];
  const second = picked[1];

  return {
    topReasonAxes: [
      {
        axisIndex: first.axisIndex,
        key: first.key,
        label: first.label,
        zValue: first.zValue,
        weightedError: first.weightedError,
      },
      {
        axisIndex: second.axisIndex,
        key: second.key,
        label: second.label,
        zValue: second.zValue,
        weightedError: second.weightedError,
      },
    ],
  };
}

// Preserve the original pairings for previously shared cards and the open pool.
const clusters: Record<SubCluster, SubCluster[]> = {
  cute: ['warm','sharp','chic','warm','sharp'],
  chic: ['warm','cute','sharp','cute','warm'],
  sharp: ['cute','chic','warm','cute','chic'],
  warm: ['chic','cute','sharp','chic','cute'],
};
const heights: Record<HeightTier, HeightTier[]> = {
  0: [2,1,1,0,2], 1: [2,0,1,2,0], 2: [0,1,2,1,0],
};
const silhouettes: Record<SilhouetteType, SilhouetteType[]> = {
  0: [3,2,1,4,0], 1: [2,0,4,3,1], 2: [0,1,4,3,2],
  3: [0,1,2,4,3], 4: [1,0,2,3,4],
};

export function selectCompatiblePokemon(species: PokemonSpecies, bucket: PhysiqueBucketKey, gender: Gender = 'other') {
  const height = Number(bucket[1]) as HeightTier;
  const shape = Number(bucket[4]) as SilhouetteType;
  const used = new Set([species.id]);
  return clusters[species.subCluster].map((cluster, i) => {
    const target: PhysiqueBucketKey = `h${heights[height][i]}_s${silhouettes[shape][i]}`;
    const opposite = gender === 'male' ? 'female' : 'male';
    const group = i < 3 ? opposite : gender;
    const accepts = (p: PokemonSpecies) => !used.has(p.id) &&
      (gender === 'other' || audienceById[p.id] === group);
    const local = getBucketSpecies(target).filter(accepts);
    // Never break the 3+2 split or repeat a species when a target bucket runs short.
    const available = local.length ? local : Object.values(ROSTER.species).filter(accepts);
    if (!available.length) throw new Error('상성 후보가 부족합니다.');
    const matches = available.filter(p => p.subCluster === cluster);
    const pool = matches.length ? matches : available;
    const chosen = pool[(species.id * (i+7) + height*3) % pool.length];
    used.add(chosen.id);
    return chosen;
  });
}

export function scoreBucketForZ(
  bucketKey: PhysiqueBucketKey,
  z: FeatureVector10
): ScoredPokemon[] {
  const bucketSpecies = getBucketSpecies(bucketKey);
  const bucketBiases = ROSTER.bias[bucketKey] || {};

  const scored: ScoredPokemon[] = bucketSpecies.map((sp) => {
    const p = sp.prototype;
    let dSq = 0;
    for (let i = 0; i < 10; i++) {
      const diff = z[i] - p[i];
      dSq += FEATURE_WEIGHTS[i] * diff * diff;
    }
    const dW = Math.sqrt(dSq);
    const pokemonBias = bucketBiases[String(sp.id)] ?? 0;
    const effSq = Math.max(0, dSq + pokemonBias);
    const effectiveDist = Math.sqrt(effSq);
    const rbf = Math.exp(-effSq / RBF_DENOM);
    const cos = (weightedCosine(z, p) + 1) / 2;
    const raw = RBF_WEIGHT * rbf + COS_WEIGHT * cos;
    const syncRate = clamp(Math.round(64 + raw * 34), 64, 98);

    return {
      species: sp,
      rank: 0,
      dW,
      bias: pokemonBias,
      effectiveDist,
      rbf,
      cos,
      raw,
      syncRate,
    };
  });

  scored.sort((a, b) => {
    if (Math.abs(b.raw - a.raw) > 1e-12) return b.raw - a.raw;
    return a.species.id - b.species.id;
  });

  scored.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  return scored;
}

/**
 * Stage 2: Evaluates 10D weighted RBF (0.45) + Cosine (0.55) similarity
 * strictly inside the user's fixed 64-species physique bucket.
 */
export function matchPokemonInBucket(params: {
  physique: PhysiqueResult;
  rawFeatures: FeatureVector10;
  photoCount: number;
  qualityReports: FacePhotoQuality[];
  overrideCalibrationAxes?: Record<CalibrationAxisKey, CalibrationAxisStat>;
}): MatchAnalysisResult {
  const {
    physique,
    rawFeatures,
    photoCount,
    qualityReports,
    overrideCalibrationAxes,
  } = params;

  const z = standardizeFeatures(rawFeatures, overrideCalibrationAxes);
  const scored = scoreBucketForZ(physique.bucketKey, z);

  const topMatch = scored.find(item => eligible(item.species.id, physique.gender));
  if (!topMatch) throw new Error('이 체격에 맞는 후보가 없습니다.');
  const compatiblePokemon = selectCompatiblePokemon(topMatch.species, physique.bucketKey, physique.gender);
  const radarAxes = buildRadarAxes(z);
  const impressionSummary = classifyFaceImpression(z);
  const { topReasonAxes } = pickReasonAxes(z, topMatch);

  return {
    physique,
    rawFeatures,
    zVector: z,
    impressionSummary,
    topMatch,
    compatiblePokemon,
    allRanked64: scored,
    radarAxes,
    topReasonAxes,
    photoCount,
    qualityReports,
  };
}
