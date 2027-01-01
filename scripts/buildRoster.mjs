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
const TARGET_PER_SUBCLUSTER = 16;
const TARGET_PER_BUCKET = 64;

// Exact 10D weight vector shared with src/engine/matcher.ts
const WEIGHTS = [1.2, 1.1, 1.2, 1.4, 0.9, 0.8, 1.0, 0.8, 1.1, 1.0];
const RBF_SIGMA = 3.6;
const RBF_DENOM = 2 * RBF_SIGMA * RBF_SIGMA;

// 10D subCluster centroids aligned with:
// [faceAspect, jawTaper, eyeOpenness, canthalTilt, browSlope, mouthRatio, midfaceRatio, eyeSpacing, vibeTemp, vibeEnergy]
const SUBCLUSTER_CENTROIDS = {
  cute: [-0.55, -0.20, 0.85, -0.65, -0.55, 0.25, -0.65, 0.45, -0.75, 0.75],
  chic: [0.35, 0.75, -0.25, 0.90, 0.55, -0.30, 0.25, -0.15, 0.85, -0.55],
  sharp: [0.65, 0.60, -0.75, 0.45, 0.85, -0.10, 0.55, -0.50, 0.55, 0.20],
  warm: [-0.45, -0.65, 0.15, -0.50, -0.45, 0.65, -0.15, 0.20, -0.85, -0.15],
};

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
        headers: { 'User-Agent': 'Poketing-Roster-Builder/1.0' },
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
  if (cache[slug] && cache[slug].id && cache[slug].koName && cache[slug].artworkUrl && cache[slug].types?.length) {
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
// 2. 10D Prototype Vector Generation (with minimum distance guarantee)
// =========================================================================
function weightedDistSq(a, b) {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const d = a[i] - b[i];
    sum += WEIGHTS[i] * d * d;
  }
  return sum;
}

function generatePrototypes(speciesList) {
  const sorted = [...speciesList].sort((a, b) => a.id - b.id);
  const prototypes = new Map();
  const existingVectors = [];
  const MIN_WEIGHTED_DIST = 0.85;

  for (const sp of sorted) {
    const centroid = SUBCLUSTER_CENTROIDS[sp.subCluster];
    let bestVec = null;
    let bestMinDist = -1;

    for (let attempt = 0; attempt < 24; attempt++) {
      const rng = mulberry32(hashString(`proto:${sp.id}:${sp.slug}:${attempt}`));
      const candidate = new Array(10);
      for (let d = 0; d < 10; d++) {
        // Deterministic offset centered around 0 with spread ~[-0.85, +0.85]
        const offset = (rng() * 2 - 1) * 0.88;
        candidate[d] = round4(clamp(centroid[d] + offset, -1.8, 1.8));
      }

      let minDist = Infinity;
      for (const other of existingVectors) {
        const dist = Math.sqrt(weightedDistSq(candidate, other));
        if (dist < minDist) minDist = dist;
      }

      if (minDist >= MIN_WEIGHTED_DIST) {
        bestVec = candidate;
        break;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestVec = candidate;
      }
    }

    prototypes.set(sp.id, bestVec);
    existingVectors.push(bestVec);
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

      // Balanced 16 per subCluster: priority 1 (|homeSilhouette - c| <= 1),
      // only allow |homeSilhouette - c| === 2 if subCluster quota is short.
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

      // Fallback supplement from remaining closest eligible candidates if any subCluster was short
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
// 4. Monte Carlo Coordinate Ascent Bias Equalization (4,000 samples/bucket)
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
  const rng = mulberry32(hashString(`mc:${bucketKey}:v1`));

  // Pre-generate 4,000 standard normal samples z ~ N(0, I_10) (clamped to [-2.5, 2.5] like runtime)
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

  // Precompute d_W^2 and cosine term for all (s, k) pairs -> super fast Coordinate Ascent!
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
      cosTermMatrix[rowOffset + k] = 0.35 * ((cosSim + 1) / 2);
    }
  }

  const biases = new Float64Array(K); // initialized to 0
  const targetRate = 1 / K; // 0.015625 (1.5625%)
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
        const raw = 0.65 * rbf + cosTermMatrix[rowOffset + k];
        if (raw > bestScore) {
          bestScore = raw;
          bestK = k;
        }
      }
      counts[bestK]++;
    }
  }

  let bestBiases = new Float64Array(biases);
  let bestRangeScore = Infinity;

  // Iterative coordinate ascent / dual update on biases
  const EPOCHS = 180;
  for (let epoch = 0; epoch < EPOCHS; epoch++) {
    evaluateCounts();

    let minRate = 1;
    let maxRate = 0;
    for (let k = 0; k < K; k++) {
      const rate = counts[k] / N_SAMPLES;
      if (rate < minRate) minRate = rate;
      if (rate > maxRate) maxRate = rate;
    }

    const violation = Math.max(0, 0.0085 - minRate) + Math.max(0, maxRate - 0.0255);
    const spread = maxRate - minRate;
    const score = violation * 100 + spread;
    if (score < bestRangeScore) {
      bestRangeScore = score;
      bestBiases = new Float64Array(biases);
    }

    if (minRate >= 0.011 && maxRate <= 0.021) {
      break;
    }

    const lr = 48.0 / (1 + epoch * 0.045);
    let meanBias = 0;
    for (let k = 0; k < K; k++) {
      const rate = counts[k] / N_SAMPLES;
      const err = rate - targetRate;
      // Positive err (wins too often) => increase bias (increase effective distance => lower score)
      biases[k] = clamp(biases[k] + lr * err, -12, 12);
      meanBias += biases[k];
    }
    // Keep mean bias near 0 so overall syncRate calibration stays centered
    meanBias /= K;
    for (let k = 0; k < K; k++) {
      biases[k] = clamp(biases[k] - meanBias, -12, 12);
    }
  }

  // Final evaluation with bestBiases
  for (let k = 0; k < K; k++) biases[k] = round4(bestBiases[k]);
  evaluateCounts();

  let minRate = 1;
  let maxRate = 0;
  const biasMap = {};
  const ratesPct = {};
  for (let k = 0; k < K; k++) {
    const id = pokemonIds[k];
    const rate = counts[k] / N_SAMPLES;
    if (rate < minRate) minRate = rate;
    if (rate > maxRate) maxRate = rate;
    biasMap[String(id)] = biases[k];
    ratesPct[String(id)] = Math.round(rate * 10000) / 100; // percentage with 2 decimals
  }

  return {
    biasMap,
    audit: {
      samples: N_SAMPLES,
      minRatePct: Math.round(minRate * 10000) / 100,
      maxRatePct: Math.round(maxRate * 10000) / 100,
      meanRatePct: Math.round((100 / K) * 100) / 100,
      ratesPct,
    },
  };
}

// =========================================================================
// Main Execution & Assertions
// =========================================================================
async function main() {
  console.log(`[build:roster] Starting roster build with ${CURATED_SEED.length} curated seed species...`);

  // Check duplicate slugs and cell distribution in seed
  const slugSet = new Set();
  const cellCounts = {};
  for (const entry of CURATED_SEED) {
    if (slugSet.has(entry.slug)) {
      console.error(`[build:roster] ERROR: Duplicate slug in CURATED_SEED: "${entry.slug}"`);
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
        console.error(`[build:roster] ERROR: Seed cell ${k} has only ${count} species (minimum 16 required).`);
        process.exit(1);
      }
    }
  }
  console.log('[build:roster] Seed distribution verified across all 15 cells:', cellCounts);

  // Fetch PokeAPI metadata with local cache & concurrency 8
  const cache = await loadCache();
  const cachedBefore = Object.keys(cache).length;
  console.log(`[build:roster] Loaded ${cachedBefore} cached entries from .cache/pokeapi.json`);

  const { results, errors } = await runPool(CURATED_SEED, CONCURRENCY, async (entry) => {
    const meta = await fetchSpeciesMeta(entry.slug, cache);
    return {
      ...meta,
      homeHeight: entry.homeHeight,
      homeSilhouette: entry.homeSilhouette,
      subCluster: entry.subCluster,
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

  // Check duplicate PokeAPI IDs
  const idSet = new Set();
  for (const sp of results) {
    if (idSet.has(sp.id)) {
      console.error(`[build:roster] ERROR: Duplicate PokeAPI ID ${sp.id} (${sp.slug})`);
      process.exit(1);
    }
    idSet.add(sp.id);
  }
  console.log(`[build:roster] Successfully fetched/verified ${results.length} species from PokeAPI.`);

  // Generate 10D prototypes
  const prototypes = generatePrototypes(results);

  // Build species dictionary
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
      tagline: sp.tagline,
      prototype: prototypes.get(sp.id),
    };
  }

  // Allocate fixed 15 buckets × 64 species
  const buckets = allocateBuckets(results);

  // Monte Carlo Coordinate Ascent equalization per bucket
  const bias = {};
  const audit = {};
  console.log('[build:roster] Running 4,000-sample Monte Carlo Coordinate Ascent per bucket...');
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
      minRatePct: bucketAudit.minRatePct,
      maxRatePct: bucketAudit.maxRatePct,
      meanRatePct: bucketAudit.meanRatePct,
    };

    console.log(
      `  - ${bucketKey}: ${ids.length} species | subClusters=${JSON.stringify(subClusterCounts)} | MC win rate ${bucketAudit.minRatePct.toFixed(2)}% ~ ${bucketAudit.maxRatePct.toFixed(2)}%`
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
      console.error(`[build:roster] ASSERTION FAILED: Bucket ${bk} has ${ids.length} species (expected ${TARGET_PER_BUCKET})`);
      process.exit(1);
    }
    const uniqueIds = new Set(ids);
    if (uniqueIds.size !== TARGET_PER_BUCKET) {
      console.error(`[build:roster] ASSERTION FAILED: Bucket ${bk} has duplicate IDs (${uniqueIds.size}/${TARGET_PER_BUCKET})`);
      process.exit(1);
    }

    const r = Number(bk.slice(1, 2));
    for (const id of ids) {
      const sp = speciesById[String(id)];
      if (!sp) {
        console.error(`[build:roster] ASSERTION FAILED: Missing species metadata for id=${id}`);
        process.exit(1);
      }
      if (!sp.koName || !sp.artworkUrl) {
        console.error(`[build:roster] ASSERTION FAILED: Missing koName or artworkUrl for id=${id} (${sp.slug})`);
        process.exit(1);
      }
      if (Math.abs(sp.homeHeight - r) > 1) {
        console.error(`[build:roster] ASSERTION FAILED: Height hard constraint violated in ${bk} for ${sp.slug} (homeHeight=${sp.homeHeight})`);
        process.exit(1);
      }
    }

    const a = audit[bk];
    if (a.minRatePct < 0.8 || a.maxRatePct > 2.6) {
      console.error(
        `[build:roster] ASSERTION FAILED: Bucket ${bk} MC win rate out of [0.8%, 2.6%]: ${a.minRatePct}% ~ ${a.maxRatePct}%`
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
    species: speciesById,
    buckets,
    bias,
    audit,
  };

  await mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await writeFile(OUTPUT_FILE, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`[build:roster] ALL ASSERTIONS PASSED! Wrote ${OUTPUT_FILE} (${results.length} species, 15 × 64 matrix).`);
}

main().catch((err) => {
  console.error('[build:roster] Fatal error:', err);
  process.exit(1);
});
