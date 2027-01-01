import { ALL_BUCKET_KEYS, ROSTER } from '../data/roster';
import { selectCompatiblePokemon } from '../engine/matcher';
import type { MatchAnalysisResult } from '../types/poketing';

export function shareUrl(result: MatchAnalysisResult) {
  const {species, syncRate} = result.topMatch;
  const url = new URL(location.pathname, location.origin);
  url.hash = '/?' + new URLSearchParams({
    share: String(species.id), sync: String(syncRate), bucket: result.physique.bucketKey,
  });
  return url.href;
}

export function parsePreview(hash: string) {
  if (!hash.startsWith('#/?')) return null;
  const q = new URLSearchParams(hash.slice(3));
  const id = q.get('share') ?? '';
  const sync = q.get('sync') ?? '';
  const bucket = ALL_BUCKET_KEYS.find(key => key === q.get('bucket'));
  if (!bucket || !/^[1-9]\d{0,5}$/.test(id) || !/^-?\d+(?:\.\d+)?$/.test(sync)) return null;
  const species = ROSTER.species[id];
  if (!species || !ROSTER.buckets[bucket].includes(species.id)) return null;
  const syncRate = Math.min(100, Math.max(0, Math.round(Number(sync))));
  return { species, syncRate, compatible: selectCompatiblePokemon(species, bucket) };
}
