import { ALL_BUCKET_KEYS, getBucketSpecies } from '../data/roster';
import { scoreBucketForZ } from './matcher';
import { AXES, isMbti, mbtiToVibeAxes } from './mbti';
import type { FeatureVector10 } from '../types/poketing';

// Compare identical geometry inputs under each MBTI. These are roster
// prototypes, not a population sample or a prediction of live match rates.
export function auditMbti(mode: 'spec' | 'uniform') {
  const types = AXES.reduce<string[]>((values, axis) =>
    values.flatMap(prefix => Array.from(axis, c => prefix+c)), ['']).filter(isMbti);
  return ALL_BUCKET_KEYS.map(bucket => {
    const pool = getBucketSpecies(bucket);
    const winners = new Set<number>();
    const counts = types.map(type => {
      const {vibeTemp,vibeEnergy} = mbtiToVibeAxes(type, mode);
      const ids = new Set<number>();
      for (const sp of pool) {
        const z: FeatureVector10 = [...sp.prototype];
        z[8] = vibeTemp;
        z[9] = vibeEnergy;
        const id = scoreBucketForZ(bucket,z)[0].species.id;
        winners.add(id);
        ids.add(id);
      }
      return {type, distinct: ids.size};
    });
    return {bucket, active: winners.size, counts};
  });
}
