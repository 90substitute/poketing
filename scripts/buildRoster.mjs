import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURATED_SEED } from './curatedSeed.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(ROOT_DIR, '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'pokeapi.json');
const OUTPUT_FILE = path.join(ROOT_DIR, 'src', 'data', 'roster.generated.json');

const CONCURRENCY = 8;
const HEIGHT_TIERS = [0, 1, 2];
const SILHOUETTES = [0, 1, 2, 3, 4];
const SUB_CLUSTERS = ['cute', 'chic', 'sharp', 'warm'];
const VALID_FACE_SHAPES = new Set(['round', 'oval', 'vline', 'angular', 'long']);
const VALID_EYE_TYPES = new Set(['puppy', 'cat', 'sharp', 'gentle']);
const VALID_MOUTH_VIBES = new Set(['cute', 'neutral', 'wide']);
const TARGET_PER_SUBCLUSTER = 16;
const TARGET_PER_BUCKET = 64;

// Exact 10D weight vector & hybrid similarity weights shared with src/engine/matcher.ts
const WEIGHTS = [1.2, 1.1, 1.2, 1.4, 0.9, 0.8, 1.0, 0.8, 1.1, 1.0];
const RBF_SIGMA = 3.6;
const RBF_DENOM = 2 * RBF_SIGMA * RBF_SIGMA;
const RBF_WEIGHT = 0.45;
const COS_WEIGHT = 0.55;

// Strict bias bounds to prevent artificial distance-discount black holes
const BIAS_MIN = -1.0;
const BIAS_MAX = 1.0;

// Semantic base coordinate maps for the 8 facial geometry dimensions:
// [0: faceAspect, 1: jawTaper, 2: eyeOpenness, 3: canthalTilt,
//  4: browSlope, 5: mouthRatio, 6: midfaceRatio, 7: eyeSpacing]
const FACE_SHAPE_VECTORS = {
  round: [-1.1, -0.6, 0.0, 0.0, 0.0, 0.0, -0.9, 0.4],
  oval: [0.0, 0.2, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  vline: [0.3, 1.3, 0.0, 0.0, 0.0, 0.0, 0.1, -0.2],
  angular: [0.4, -1.1, 0.0, 0.0, 0.5, 0.0, 0.3, 0.0],
  long: [1.2, 0.4, 0.0, 0.0, 0.0, 0.0, 1.1, -0.3],
};

const EYE_TYPE_VECTORS = {
  puppy: [0.0, 0.0, 1.1, -0.9, -0.7, 0.0, 0.0, 0.5],
  cat: [0.0, 0.0, 0.1, 1.3, 0.6, 0.0, 0.0, -0.2],
  sharp: [0.0, 0.0, -0.6, 0.7, 1.1, 0.0, 0.0, -0.6],
  gentle: [0.0, 0.0, -0.7, -0.6, -0.6, 0.0, 0.0, 0.3],
};

const MOUTH_VIBE_RATIO = {
  cute: -0.9,
  neutral: 0.0,
  wide: 1.0,
};

// Remaining 2 vibe axes [8: vibeTemp, 9: vibeEnergy] derived from subCluster
const SUBCLUSTER_VIBE = {
  cute: [-0.75, 0.75],
  chic: [0.85, -0.55],
  sharp: [0.55, 0.20],
  warm: [-0.85, -0.15],
};

const TIE_BREAK_MAX = 0.25;

// Deterministic PRNG (Mulberry32)
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function deterministicTieBreak(id, r, c) {
  const h = hashString(`${id}:${r}:${c}`);
  return (h % 10000) / 50000; // [0, 0.2) -> never overrides real grid distance (>= 1.0)
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function boxMullerSample(rng) {
  let u1 = 0;
  let u2 = 0;
  while (u1 <= 1e-12) u1 = rng();
  u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// =========================================================================
// 1. PokeAPI Fetch with Concurrency=8 & Local Cache (.cache/pokeapi.json)
// =========================================================================
async function loadCache() {
  try {
    const raw = await readFile(CACHE_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function saveCache(cache) {
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf-8');
}

async function fetchJsonWithRetry(url, retries = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Poketing-Roster-Builder/2.0' },
      });
      if (res.status === 404) {
        const err = new Error(`HTTP 404 Not Found: ${url}`);
        err.status = 404;
        throw err;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (err?.status === 404) throw err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 300 * attempt));
      }
    }
  }
  throw lastErr;
}

async function fetchSpeciesMeta(slug, cache) {
  if (
    cache[slug] &&
    cache[slug].id &&
    cache[slug].koName &&
    cache[slug].artworkUrl &&
    cache[slug].types?.length
  ) {
    return cache[slug];
  }

  const speciesUrl = `https://pokeapi.co/api/v2/pokemon-species/${slug}`;
  const speciesData = await fetchJsonWithRetry(speciesUrl);
  const id = speciesData.id;
  const koEntry = speciesData.names.find((n) => n.language?.name === 'ko');
  const enEntry = speciesData.names.find((n) => n.language?.name === 'en');
  if (!koEntry?.name) {
    throw new Error(`Missing Korean name for slug "${slug}" (id=${id})`);
  }

  const defaultVariety = speciesData.varieties.find((v) => v.is_default);
  if (!defaultVariety?.pokemon?.url) {
    throw new Error(`Missing default variety for slug "${slug}" (id=${id})`);
  }

  const pokemonData = await fetchJsonWithRetry(defaultVariety.pokemon.url);
  const types = [...pokemonData.types]
    .sort((a, b) => a.slot - b.slot)
    .map((t) => t.type.name);

  const fallbackArtwork = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  const artworkUrl =
    pokemonData.sprites?.other?.['official-artwork']?.front_default || fallbackArtwork;

  const meta = {
    id,
    slug,
    koName: koEntry.name,
    enName: enEntry?.name || slug,
    types,
    artworkUrl,
  };
  cache[slug] = meta;
  return meta;
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  const errors = [];
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      try {
        results[idx] = await worker(items[idx], idx);
      } catch (err) {
        errors.push({ item: items[idx], error: err });
      }
    }
  }

  const runners = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(runners);
  return { results, errors };
}

// =========================================================================
// 2. Semantic 10D Prototype Vector Assembly (max ±0.25 tie-break offset)
// =========================================================================
function weightedDistSq(a, b) {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const d = a[i] - b[i];
    sum += WEIGHTS[i] * d * d;
  }
  return sum;
}

function buildSemanticBaseVector(sp) {
  const fsVec = FACE_SHAPE_VECTORS[sp.faceShape];
  const eyeVec = EYE_TYPE_VECTORS[sp.eyeType];
  const mouthRatio = MOUTH_VIBE_RATIO[sp.mouthVibe];
  const vibe = SUBCLUSTER_VIBE[sp.subCluster];

  const base = new Array(10).fill(0);
  for (let d = 0; d < 8; d++) {
    base[d] = fsVec[d] + eyeVec[d];
  }
  base[5] += mouthRatio;
  base[8] = vibe[0];
  base[9] = vibe[1];
  return base;
}

function generateSemanticPrototypes(speciesList) {
  const sorted = [...speciesList].sort((a, b) => a.id - b.id);
  const prototypes = new Map();
  const groupVectors = new Map(); // separate peers sharing identical semantic tags cleanly

  for (const sp of sorted) {
    const semanticBase = buildSemanticBaseVector(sp);
    const groupKey = `${sp.faceShape}|${sp.eyeType}|${sp.mouthVibe}|${sp.subCluster}`;
    const peers = groupVectors.get(groupKey) || [];

    let bestVec = null;
    let bestMinDist = -1;

    // Try 32 deterministic candidates strictly inside [-0.25, +0.25] per axis
    // to maximize separation among peers sharing the exact same semantic tags
    for (let attempt = 0; attempt < 32; attempt++) {
      const rng = mulberry32(hashString(`sem-proto:${sp.id}:${sp.slug}:${attempt}`));
      const candidate = new Array(10);
      for (let d = 0; d < 10; d++) {
        const tieBreak = (rng() * 2 - 1) * TIE_BREAK_MAX; // strictly in [-0.25, +0.25]
        candidate[d] = round4(clamp(semanticBase[d] + tieBreak, -1.8, 1.8));
      }

      if (peers.length === 0) {
        bestVec = candidate;
        break;
      }

      let minDist = Infinity;
      for (const other of peers) {
        const dist = Math.sqrt(weightedDistSq(candidate, other));
        if (dist < minDist) minDist = dist;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestVec = candidate;
      }
    }

    prototypes.set(sp.id, bestVec);
    peers.push(bestVec);
    groupVectors.set(groupKey, peers);
  }

  return prototypes;
}

// =========================================================================
// 3. Fixed 15-Bucket × 64-Species Allocation
// =========================================================================
function allocateBuckets(speciesList) {
  const buckets = {};

  for (const r of HEIGHT_TIERS) {
    for (const c of SILHOUETTES) {
      const bucketKey = `h${r}_s${c}`;

      // Hard constraint: |homeHeight - r| <= 1
      const eligible = speciesList
        .filter((sp) => Math.abs(sp.homeHeight - r) <= 1)
        .map((sp) => ({
          sp,
          silDist: Math.abs(sp.homeSilhouette - c),
          gridDist:
            1.25 * Math.abs(sp.homeHeight - r) +
            1.0 * Math.abs(sp.homeSilhouette - c) +
            deterministicTieBreak(sp.id, r, c),
        }))
        .sort((a, b) => a.gridDist - b.gridDist);

      const selectedIds = new Set();
      const selected = [];

      for (const sc of SUB_CLUSTERS) {
        const prio1 = eligible.filter(
          (item) => item.sp.subCluster === sc && item.silDist <= 1 && !selectedIds.has(item.sp.id)
        );
        const prio2 = eligible.filter(
          (item) => item.sp.subCluster === sc && item.silDist === 2 && !selectedIds.has(item.sp.id)
        );

        let picked = 0;
        for (const item of [...prio1, ...prio2]) {
          if (picked >= TARGET_PER_SUBCLUSTER) break;
          selectedIds.add(item.sp.id);
          selected.push(item.sp.id);
          picked++;
        }
      }

      if (selected.length < TARGET_PER_BUCKET) {
        const remaining = eligible.filter(
          (item) => item.silDist <= 2 && !selectedIds.has(item.sp.id)
        );
        for (const item of remaining) {
          if (selected.length >= TARGET_PER_BUCKET) break;
          selectedIds.add(item.sp.id);
          selected.push(item.sp.id);
        }
      }

      buckets[bucketKey] = selected;
    }
  }

  return buckets;
}

// =========================================================================
// 4. Monte Carlo Coordinate Ascent Bias Equalization (bias strictly in [-1.0, +1.0])
// =========================================================================
function weightedNorm(v) {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += WEIGHTS[i] * v[i] * v[i];
  }
  return Math.sqrt(sum);
}

function calibrateBucketBiases(bucketKey, pokemonIds, prototypes) {
  const N_SAMPLES = 4000;
  const K = pokemonIds.length;
  const rng = mulberry32(hashString(`mc:${bucketKey}:v2-semantic`));

  const samples = new Array(N_SAMPLES);
  const sampleNorms = new Float64Array(N_SAMPLES);
  for (let s = 0; s < N_SAMPLES; s++) {
    const z = new Float64Array(10);
    for (let d = 0; d < 10; d++) {
      z[d] = clamp(boxMullerSample(rng), -2.5, 2.5);
    }
    samples[s] = z;
    sampleNorms[s] = weightedNorm(z);
  }

  const pVecs = pokemonIds.map((id) => prototypes.get(id));
  const pNorms = pVecs.map((p) => weightedNorm(p));

  const dSqMatrix = new Float64Array(N_SAMPLES * K);
  const cosTermMatrix = new Float64Array(N_SAMPLES * K);

  for (let s = 0; s < N_SAMPLES; s++) {
    const z = samples[s];
    const zNorm = sampleNorms[s];
    const rowOffset = s * K;
    for (let k = 0; k < K; k++) {
      const p = pVecs[k];
      let dSq = 0;
      let dot = 0;
      for (let d = 0; d < 10; d++) {
        const diff = z[d] - p[d];
        dSq += WEIGHTS[d] * diff * diff;
        dot += WEIGHTS[d] * z[d] * p[d];
      }
      dSqMatrix[rowOffset + k] = dSq;
      const denom = zNorm * pNorms[k];
      const cosSim = denom > 1e-9 ? dot / denom : 0;
      cosTermMatrix[rowOffset + k] = COS_WEIGHT * ((cosSim + 1) / 2);
    }
  }

  const biases = new Float64Array(K);
  const targetRate = 1 / K; // 1.5625%
  const counts = new Int32Array(K);

  function evaluateCounts() {
    counts.fill(0);
    for (let s = 0; s < N_SAMPLES; s++) {
      const rowOffset = s * K;
      let bestK = 0;
      let bestScore = -1;
      for (let k = 0; k < K; k++) {
        const effSq = Math.max(0, dSqMatrix[rowOffset + k] + biases[k]);
        const rbf = Math.exp(-effSq / RBF_DENOM);
        const raw = RBF_WEIGHT * rbf + cosTermMatrix[rowOffset + k];
        if (raw > bestScore) {
          bestScore = raw;
          bestK = k;
        }
      }
      counts[bestK]++;
    }
  }

  let bestBiases = new Float64Array(biases);
  let bestObj = Infinity;

  const EPOCHS = 140;
  for (let epoch = 0; epoch < EPOCHS; epoch++) {
    evaluateCounts();

    let minRate = 1;
    let maxRate = 0;
    let l2Err = 0;
    let zeroCount = 0;
    for (let k = 0; k < K; k++) {
      const rate = counts[k] / N_SAMPLES;
      if (rate < minRate) minRate = rate;
      if (rate > maxRate) maxRate = rate;
      if (counts[k] === 0) zeroCount++;
      l2Err += (rate - targetRate) ** 2;
    }

    const obj = zeroCount * 10 + maxRate * 12 + Math.sqrt(l2Err / K) * 20 - minRate * 2;
    if (obj < bestObj) {
      bestObj = obj;
      bestBiases = new Float64Array(biases);
    }

    // Gentle decaying step size calibrated for bias ∈ [-1.0, +1.0]
    const lr = 6.0 / (1 + epoch * 0.05);
    let meanBias = 0;
    for (let k = 0; k < K; k++) {
      const rate = counts[k] / N_SAMPLES;
      const err = rate - targetRate;
      biases[k] = clamp(biases[k] + lr * err, BIAS_MIN, BIAS_MAX);
      meanBias += biases[k];
    }
    meanBias /= K;
    for (let k = 0; k < K; k++) {
      biases[k] = clamp(biases[k] - meanBias, BIAS_MIN, BIAS_MAX);
    }
  }

  for (let k = 0; k < K; k++) biases[k] = round4(clamp(bestBiases[k], BIAS_MIN, BIAS_MAX));
  evaluateCounts();

  let minRate = 1;
  let maxRate = 0;
  let activeSpecies = 0;
  const biasMap = {};
  for (let k = 0; k < K; k++) {
    const id = pokemonIds[k];
    const rate = counts[k] / N_SAMPLES;
    if (rate < minRate) minRate = rate;
    if (rate > maxRate) maxRate = rate;
    if (counts[k] > 0) activeSpecies++;
    biasMap[String(id)] = biases[k];
  }

  return {
    biasMap,
    audit: {
      samples: N_SAMPLES,
      activeSpecies,
      minRatePct: Math.round(minRate * 10000) / 100,
      maxRatePct: Math.round(maxRate * 10000) / 100,
      meanRatePct: Math.round((100 / K) * 100) / 100,
    },
  };
}

// =========================================================================
// Main Execution & Assertions
// =========================================================================
async function main() {
  console.log(
    `[build:roster] Starting semantic roster build with ${CURATED_SEED.length} curated seed species...`
  );

  const slugSet = new Set();
  const cellCounts = {};
  for (const entry of CURATED_SEED) {
    if (slugSet.has(entry.slug)) {
      console.error(`[build:roster] ERROR: Duplicate slug in CURATED_SEED: "${entry.slug}"`);
      process.exit(1);
    }
    if (!VALID_FACE_SHAPES.has(entry.faceShape)) {
      console.error(`[build:roster] ERROR: Invalid faceShape "${entry.faceShape}" on ${entry.slug}`);
      process.exit(1);
    }
    if (!VALID_EYE_TYPES.has(entry.eyeType)) {
      console.error(`[build:roster] ERROR: Invalid eyeType "${entry.eyeType}" on ${entry.slug}`);
      process.exit(1);
    }
    if (!VALID_MOUTH_VIBES.has(entry.mouthVibe)) {
      console.error(`[build:roster] ERROR: Invalid mouthVibe "${entry.mouthVibe}" on ${entry.slug}`);
      process.exit(1);
    }
    slugSet.add(entry.slug);
    const cellKey = `h${entry.homeHeight}_s${entry.homeSilhouette}`;
    cellCounts[cellKey] = (cellCounts[cellKey] || 0) + 1;
  }

  for (const r of HEIGHT_TIERS) {
    for (const c of SILHOUETTES) {
      const k = `h${r}_s${c}`;
      const count = cellCounts[k] || 0;
      if (count < 16) {
        console.error(`[build:roster] ERROR: Seed cell ${k} has only ${count} species (min 16).`);
        process.exit(1);
      }
    }
  }

  const cache = await loadCache();
  console.log(`[build:roster] Loaded ${Object.keys(cache).length} cached entries from .cache/pokeapi.json`);

  const { results, errors } = await runPool(CURATED_SEED, CONCURRENCY, async (entry) => {
    const meta = await fetchSpeciesMeta(entry.slug, cache);
    return {
      ...meta,
      homeHeight: entry.homeHeight,
      homeSilhouette: entry.homeSilhouette,
      subCluster: entry.subCluster,
      faceShape: entry.faceShape,
      eyeType: entry.eyeType,
      mouthVibe: entry.mouthVibe,
      tagline: entry.tagline,
    };
  });

  await saveCache(cache);

  if (errors.length > 0) {
    console.error(`[build:roster] ERROR: ${errors.length} PokeAPI fetch(es) failed:`);
    for (const e of errors) {
      console.error(`  - slug="${e.item.slug}": ${e.error?.message || e.error}`);
    }
    process.exit(1);
  }

  const idSet = new Set();
  for (const sp of results) {
    if (idSet.has(sp.id)) {
      console.error(`[build:roster] ERROR: Duplicate PokeAPI ID ${sp.id} (${sp.slug})`);
      process.exit(1);
    }
    idSet.add(sp.id);
  }

  const prototypes = generateSemanticPrototypes(results);

  const speciesById = {};
  for (const sp of results) {
    speciesById[String(sp.id)] = {
      id: sp.id,
      slug: sp.slug,
      koName: sp.koName,
      enName: sp.enName,
      types: sp.types,
      artworkUrl: sp.artworkUrl,
      homeHeight: sp.homeHeight,
      homeSilhouette: sp.homeSilhouette,
      subCluster: sp.subCluster,
      faceShape: sp.faceShape,
      eyeType: sp.eyeType,
      mouthVibe: sp.mouthVibe,
      tagline: sp.tagline,
      prototype: prototypes.get(sp.id),
    };
  }

  const buckets = allocateBuckets(results);

  const bias = {};
  const audit = {};
  console.log(
    `[build:roster] Running 4,000-sample Monte Carlo equalization (raw=${RBF_WEIGHT}*rbf+${COS_WEIGHT}*cos, bias∈[${BIAS_MIN},+${BIAS_MAX}])...`
  );
  for (const bucketKey of Object.keys(buckets)) {
    const ids = buckets[bucketKey];
    const { biasMap, audit: bucketAudit } = calibrateBucketBiases(bucketKey, ids, prototypes);
    bias[bucketKey] = biasMap;

    const subClusterCounts = { cute: 0, chic: 0, sharp: 0, warm: 0 };
    for (const id of ids) {
      subClusterCounts[speciesById[String(id)].subCluster]++;
    }

    audit[bucketKey] = {
      count: ids.length,
      subClusterCounts,
      samples: bucketAudit.samples,
      activeSpecies: bucketAudit.activeSpecies,
      minRatePct: bucketAudit.minRatePct,
      maxRatePct: bucketAudit.maxRatePct,
      meanRatePct: bucketAudit.meanRatePct,
    };

    console.log(
      `  - ${bucketKey}: ${ids.length} species (active ${bucketAudit.activeSpecies}/64) | subClusters=${JSON.stringify(subClusterCounts)} | MC ${bucketAudit.minRatePct.toFixed(2)}% ~ ${bucketAudit.maxRatePct.toFixed(2)}%`
    );
  }

  // =========================================================================
  // Build Verification Assertions (exit 1 on any failure)
  // =========================================================================
  const bucketKeys = Object.keys(buckets);
  if (bucketKeys.length !== 15) {
    console.error(`[build:roster] ASSERTION FAILED: Expected 15 buckets, got ${bucketKeys.length}`);
    process.exit(1);
  }

  for (const bk of bucketKeys) {
    const ids = buckets[bk];
    if (ids.length !== TARGET_PER_BUCKET) {
      console.error(`[build:roster] ASSERTION FAILED: Bucket ${bk} has ${ids.length} species`);
      process.exit(1);
    }
    const uniqueIds = new Set(ids);
    if (uniqueIds.size !== TARGET_PER_BUCKET) {
      console.error(`[build:roster] ASSERTION FAILED: Bucket ${bk} has duplicate IDs`);
      process.exit(1);
    }

    const r = Number(bk.slice(1, 2));
    for (const id of ids) {
      const sp = speciesById[String(id)];
      if (!sp || !sp.koName || !sp.artworkUrl) {
        console.error(`[build:roster] ASSERTION FAILED: Invalid metadata for id=${id}`);
        process.exit(1);
      }
      if (Math.abs(sp.homeHeight - r) > 1) {
        console.error(`[build:roster] ASSERTION FAILED: Height hard constraint violated in ${bk} for ${sp.slug}`);
        process.exit(1);
      }
      const bVal = bias[bk][String(id)];
      if (bVal < BIAS_MIN - 1e-6 || bVal > BIAS_MAX + 1e-6) {
        console.error(`[build:roster] ASSERTION FAILED: Bias out of [${BIAS_MIN}, ${BIAS_MAX}] in ${bk} for ${sp.slug}: ${bVal}`);
        process.exit(1);
      }
    }

    // Ensure no black hole dominance (max win rate <= 6.5% even with strict bias∈[-1, +1] and semantic clustering)
    const a = audit[bk];
    if (a.maxRatePct > 6.5) {
      console.error(
        `[build:roster] ASSERTION FAILED: Black-hole risk in ${bk}: maxRatePct=${a.maxRatePct}% (> 6.5%)`
      );
      process.exit(1);
    }
  }

  const output = {
    generatedAt: new Date().toISOString(),
    totalSpecies: results.length,
    bucketCount: bucketKeys.length,
    speciesPerBucket: TARGET_PER_BUCKET,
    weights: WEIGHTS,
    rbfSigma: RBF_SIGMA,
    rbfWeight: RBF_WEIGHT,
    cosWeight: COS_WEIGHT,
    biasRange: [BIAS_MIN, BIAS_MAX],
    species: speciesById,
    buckets,
    bias,
    audit,
  };

  await mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await writeFile(OUTPUT_FILE, JSON.stringify(output, null, 2), 'utf-8');
  console.log(
    `[build:roster] ALL ASSERTIONS PASSED! Wrote ${OUTPUT_FILE} (${results.length} species, 15 × 64 semantic matrix).`
  );
}

main().catch((err) => {
  console.error('[build:roster] Fatal error:', err);
  process.exit(1);
});
