import {
  getBucketSpecies,
  HEIGHT_TIER_META,
  ROSTER,
  SILHOUETTE_META,
  SUBCLUSTER_META,
} from '../data/roster';
import type {
  CompatibleRecommendation,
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

function buildRationale(
  z: FeatureVector10,
  topMatch: ScoredPokemon
): {
  sentences: [string, string];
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

  const phrase1 = first.zValue >= 0 ? first.meta.positivePhrase : first.meta.negativePhrase;
  const phrase2 = second.zValue >= 0 ? second.meta.positivePhrase : second.meta.negativePhrase;
  const clusterLabel = SUBCLUSTER_META[topMatch.species.subCluster].label;

  const sentence1 = `${phrase1}과 ${phrase2}이 조화를 이루며 ${topMatch.species.koName} 특유의 ${clusterLabel} 실루엣과 ${topMatch.syncRate}% 싱크로를 보입니다.`;
  const sentence2 = `${topMatch.species.tagline} — 소개팅 첫 만남에서도 자연스럽게 기억에 남는 매력 포인트가 뚜렷합니다.`;

  return {
    sentences: [sentence1, sentence2],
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

function selectCompatiblePokemon(
  physique: PhysiqueResult,
  topMatch: ScoredPokemon
): CompatibleRecommendation[] {
  const clusterCompatibility: Record<
    SubCluster,
    Array<{ targetCluster: SubCluster; chemistryLabel: string; reason: string }>
  > = {
    cute: [
      {
        targetCluster: 'warm',
        chemistryLabel: '힐링·안정 케미',
        reason: '밝은 멍뭉미를 포근하게 받아주는 든든한 리액션 조합',
      },
      {
        targetCluster: 'sharp',
        chemistryLabel: '설레는 반전 케미',
        reason: '귀여운 에너지와 샤프한 카리스마의 드라마틱한 갭모에',
      },
      {
        targetCluster: 'chic',
        chemistryLabel: '강아지 × 고양이 케미',
        reason: '도도한 매력까지 웃게 만드는 클래식한 설렘 조합',
      },
    ],
    chic: [
      {
        targetCluster: 'warm',
        chemistryLabel: '온도차 설렘 케미',
        reason: '시크한 아우라를 부드럽게 녹여주는 따뜻한 배려 조합',
      },
      {
        targetCluster: 'cute',
        chemistryLabel: '고양이 × 강아지 케미',
        reason: '쿨한 매력을 직진 애정으로 무장해제시키는 인기 조합',
      },
      {
        targetCluster: 'sharp',
        chemistryLabel: '비주얼 시너지 케미',
        reason: '함께 서기만 해도 분위기가 완성되는 세련된 커플 무드',
      },
    ],
    sharp: [
      {
        targetCluster: 'cute',
        chemistryLabel: '반전 힐링 케미',
        reason: '강렬한 카리스마에 밝은 온기를 더해주는 균형 조합',
      },
      {
        targetCluster: 'chic',
        chemistryLabel: '하이텐션 쿨 케미',
        reason: '서로의 취향과 센스를 단번에 알아보는 감각파 조합',
      },
      {
        targetCluster: 'warm',
        chemistryLabel: '신뢰·포근 케미',
        reason: '긴장을 풀어주고 깊은 대화가 이어지는 편안한 조합',
      },
    ],
    warm: [
      {
        targetCluster: 'chic',
        chemistryLabel: '포근 × 시크 케미',
        reason: '도도한 상대의 마음을 가장 빨리 여는 다정한 매력 조합',
      },
      {
        targetCluster: 'cute',
        chemistryLabel: '웃음 만발 케미',
        reason: '첫 만남부터 어색함 없이 티키타카가 터지는 유쾌한 조합',
      },
      {
        targetCluster: 'sharp',
        chemistryLabel: '든든·샤프 밸런스',
        reason: '포근한 안정감과 또렷한 추진력이 서로를 채워주는 조합',
      },
    ],
  };

  const complementaryHeights: Record<HeightTier, HeightTier[]> = {
    0: [2, 1, 1],
    1: [2, 0, 1],
    2: [0, 1, 2],
  };

  const complementarySilhouettes: Record<SilhouetteType, SilhouetteType[]> = {
    0: [3, 2, 1],
    1: [2, 0, 4],
    2: [0, 1, 4],
    3: [0, 1, 2],
    4: [1, 0, 2],
  };

  const plans = clusterCompatibility[topMatch.species.subCluster];
  const targetHeights = complementaryHeights[physique.heightTier];
  const targetSilhouettes = complementarySilhouettes[physique.silhouette];

  const usedIds = new Set<number>([topMatch.species.id]);
  const recommendations: CompatibleRecommendation[] = [];

  for (let i = 0; i < 3; i++) {
    const h = targetHeights[i];
    const s = targetSilhouettes[i];
    const bucketKey: PhysiqueBucketKey = `h${h}_s${s}`;
    const pool = getBucketSpecies(bucketKey).filter(
      (sp) => sp.subCluster === plans[i].targetCluster && !usedIds.has(sp.id)
    );

    const fallbackPool = getBucketSpecies(bucketKey).filter((sp) => !usedIds.has(sp.id));
    const candidates = pool.length > 0 ? pool : fallbackPool;

    const pickIdx = (topMatch.species.id * (i + 7) + physique.heightTier * 3) % candidates.length;
    const chosen = candidates[pickIdx];
    if (chosen) {
      usedIds.add(chosen.id);
      const targetPhysiqueText = `${HEIGHT_TIER_META[h].label} × ${SILHOUETTE_META[s].shortLabel}`;
      recommendations.push({
        species: chosen,
        chemistryLabel: plans[i].chemistryLabel,
        reason: `${targetPhysiqueText} · ${plans[i].reason}`,
      });
    }
  }

  return recommendations;
}

/**
 * Fast top-1 scoring inside a specific physique bucket (used by both main matcher
 * and ?debug=1 batch calibration distribution simulator).
 */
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
  isDemoVector?: boolean;
  overrideCalibrationAxes?: Record<CalibrationAxisKey, CalibrationAxisStat>;
}): MatchAnalysisResult {
  const {
    physique,
    rawFeatures,
    photoCount,
    qualityReports,
    isDemoVector = false,
    overrideCalibrationAxes,
  } = params;

  const z = standardizeFeatures(rawFeatures, overrideCalibrationAxes);
  const scored = scoreBucketForZ(physique.bucketKey, z);

  const topMatch = scored[0];
  const subCharms = scored.slice(1, 3);
  const compatiblePokemon = selectCompatiblePokemon(physique, topMatch);
  const radarAxes = buildRadarAxes(z);
  const impressionSummary = classifyFaceImpression(z);
  const { sentences, topReasonAxes } = buildRationale(z, topMatch);

  return {
    physique,
    rawFeatures,
    zVector: z,
    impressionSummary,
    topMatch,
    subCharms,
    compatiblePokemon,
    allRanked64: scored,
    radarAxes,
    rationaleSentences: sentences,
    topReasonAxes,
    photoCount,
    qualityReports,
    isDemoVector,
  };
}
