import { clampHeight } from '../utils/height';
import { HEIGHT_TIER_META, ROSTER, SILHOUETTE_META } from '../data/roster';
import type {
  Gender,
  HeightTier,
  PhysiqueBucketKey,
  PhysiqueInput,
  PhysiqueResult,
} from '../types/poketing';

export function computeHeightZ(gender: Gender, heightCm: number): number {
  const safeHeight = clampHeight(heightCm);
  if (gender === 'male') {
    return (safeHeight - 174) / 6;
  }
  if (gender === 'female') {
    return (safeHeight - 161) / 5.5;
  }
  return (safeHeight - 168) / 8;
}

export function classifyHeightTier(heightZ: number): HeightTier {
  if (heightZ < -0.55) return 0;
  if (heightZ <= 0.55) return 1;
  return 2;
}

export function resolvePhysiqueGate(input: PhysiqueInput): PhysiqueResult {
  const heightZ = computeHeightZ(input.gender, input.heightCm);
  const heightTier = classifyHeightTier(heightZ);
  const bucketKey: PhysiqueBucketKey = `h${heightTier}_s${input.silhouette}`;
  const heightLabel = HEIGHT_TIER_META[heightTier].label;
  const silhouetteLabel = SILHOUETTE_META[input.silhouette].label;
  const candidateCount = ROSTER.buckets[bucketKey]?.length ?? 64;

  return {
    gender: input.gender,
    heightCm: input.heightCm,
    heightZ: Math.round(heightZ * 1000) / 1000,
    heightTier,
    heightLabel,
    silhouette: input.silhouette,
    silhouetteLabel,
    bucketKey,
    typeLabel: `${heightLabel} × ${silhouetteLabel}형 (후보 ${candidateCount}종)`,
    shortLabel: `${heightLabel} × ${silhouetteLabel}형`,
    candidateCount,
  };
}

export function formatBucketShortLabel(bucketKey: PhysiqueBucketKey): string {
  const h = Number(bucketKey.slice(1, 2)) as HeightTier;
  const s = Number(bucketKey.slice(4, 5)) as 0 | 1 | 2 | 3 | 4;
  return `${HEIGHT_TIER_META[h].label} × ${SILHOUETTE_META[s].label}형`;
}
