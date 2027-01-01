export type Gender = 'male' | 'female' | 'other';
export type SeekingGender = 'male' | 'female' | 'all';
export type HeightTier = 0 | 1 | 2;
export type SilhouetteType = 0 | 1 | 2 | 3 | 4;
export type SubCluster = 'cute' | 'chic' | 'sharp' | 'warm';
export type FaceShape = 'round' | 'oval' | 'vline' | 'angular' | 'long';
export type EyeType = 'puppy' | 'cat' | 'sharp' | 'gentle';
export type MouthVibe = 'cute' | 'neutral' | 'wide';
export type PhysiqueBucketKey = `h${HeightTier}_s${SilhouetteType}`;
export type ContactType = 'instagram';

export type FeatureVector8 = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export type FeatureVector10 = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface PokemonSpecies {
  id: number;
  slug: string;
  koName: string;
  enName: string;
  types: string[];
  artworkUrl: string;
  homeHeight: HeightTier;
  homeSilhouette: SilhouetteType;
  subCluster: SubCluster;
  faceShape: FaceShape;
  eyeType: EyeType;
  mouthVibe: MouthVibe;
  tagline: string;
  prototype: FeatureVector10;
}

export interface BucketAudit {
  count: number;
  subClusterCounts: Record<SubCluster, number>;
  samples: number;
  activeSpecies?: number;
  minRatePct: number;
  maxRatePct: number;
  meanRatePct: number;
}

export interface RosterData {
  generatedAt: string;
  totalSpecies: number;
  bucketCount: number;
  speciesPerBucket: number;
  weights: FeatureVector10;
  rbfSigma: number;
  rbfWeight?: number;
  cosWeight?: number;
  biasRange?: [number, number];
  species: Record<string, PokemonSpecies>;
  buckets: Record<PhysiqueBucketKey, number[]>;
  bias: Record<PhysiqueBucketKey, Record<string, number>>;
  audit: Record<PhysiqueBucketKey, BucketAudit>;
}

export interface PhysiqueInput {
  gender: Gender;
  heightCm: number;
  silhouette: SilhouetteType;
}

export interface PhysiqueResult {
  gender: Gender;
  heightCm: number;
  heightZ: number;
  heightTier: HeightTier;
  heightLabel: string;
  silhouette: SilhouetteType;
  silhouetteLabel: string;
  bucketKey: PhysiqueBucketKey;
  typeLabel: string;
  shortLabel: string;
  candidateCount: number;
}

export interface FacePhotoQuality {
  photoIndex: number;
  fileName: string;
  faceCount: number;
  faceWidthPx: number;
  faceHeightPx: number;
}

export interface ScoredPokemon {
  species: PokemonSpecies;
  rank: number;
  dW: number;
  bias: number;
  effectiveDist: number;
  rbf: number;
  cos: number;
  raw: number;
  syncRate: number;
}

export interface CompatibleRecommendation {
  species: PokemonSpecies;
  reason: string;
  chemistryLabel: string;
}

export interface RadarAxis {
  key: string;
  label: string;
  score: number; // 0..100
}

export interface FaceImpressionSummary {
  faceShape: FaceShape;
  faceShapeLabel: string;
  eyeType: EyeType;
  eyeTypeLabel: string;
  mouthVibe: MouthVibe;
  mouthVibeLabel: string;
  summaryBadge: string;
}

export interface MatchAnalysisResult {
  physique: PhysiqueResult;
  rawFeatures: FeatureVector10;
  zVector: FeatureVector10;
  impressionSummary: FaceImpressionSummary;
  topMatch: ScoredPokemon;
  subCharms: ScoredPokemon[];
  compatiblePokemon: CompatibleRecommendation[];
  allRanked64: ScoredPokemon[];
  radarAxes: RadarAxis[];
  rationaleSentences: [string, string];
  topReasonAxes: Array<{
    axisIndex: number;
    key: string;
    label: string;
    zValue: number;
    weightedError: number;
  }>;
  photoCount: number;
  qualityReports: FacePhotoQuality[];
  isDemoVector: boolean;
}

export interface DatingProfile {
  is_active?: boolean;
  id: string;
  nickname: string;
  gender: Gender;
  seeking_gender: SeekingGender;
  age: number;
  region: string;
  bio: string;
  height_cm: number;
  height_tier: HeightTier;
  silhouette_type: SilhouetteType;
  physique_bucket: PhysiqueBucketKey;
  pokemon_id: number;
  pokemon_name: string;
  pokemon_sync_rate: number;
  sub_cluster: SubCluster;
  feature_vector: number[] | null;
  preferred_height_tiers: HeightTier[];
  preferred_silhouettes: SilhouetteType[];
  preferred_subclusters: SubCluster[];
  created_at?: string;
  updated_at?: string;
}

export interface PrivateContact {
  contact_type: ContactType;
  contact_value: string;
}

export interface RecommendedMatch {
  profile: Pick<DatingProfile,'id'|'nickname'|'age'|'region'|'bio'|'physique_bucket'|'pokemon_id'|'pokemon_name'>;
  match_score: number;
}

export interface MutualMatch {
  profile: Pick<DatingProfile,'id'|'nickname'|'age'|'region'|'bio'|'physique_bucket'|'pokemon_id'|'pokemon_name'>;
  contact_type: ContactType;
  contact_value: string;
  match_score: number;
  matched_at: string;
}

export interface ProfileRegistrationInput {
  height_cm: number;
  nickname: string;
  gender: Gender;
  seeking_gender: SeekingGender;
  age: number;
  region: string;
  bio: string;
  preferred_height_tiers: HeightTier[];
  preferred_silhouettes: SilhouetteType[];
  preferred_subclusters: SubCluster[];
  contact_type: ContactType;
  contact_value: string;
}
