import rawRoster from './roster.generated.json';
import type {
  HeightTier,
  PhysiqueBucketKey,
  PokemonSpecies,
  RosterData,
  SilhouetteType,
  SubCluster,
} from '../types/poketing';

export const ROSTER = rawRoster as unknown as RosterData;

export function getSpeciesById(id: number): PokemonSpecies | undefined {
  return ROSTER.species[String(id)];
}

export function getBucketSpecies(bucketKey: PhysiqueBucketKey): PokemonSpecies[] {
  const ids = ROSTER.buckets[bucketKey] || [];
  return ids
    .map((id) => ROSTER.species[String(id)])
    .filter((sp): sp is PokemonSpecies => Boolean(sp));
}

export const HEIGHT_TIER_META: Record<
  HeightTier,
  { label: string; shortLabel: string; description: string }
> = {
  0: { label: '아담', shortLabel: '아담형', description: '아담하고 친근한 비율' },
  1: { label: '표준', shortLabel: '표준형', description: '조화로운 스탠다드 비율' },
  2: { label: '장신', shortLabel: '장신형', description: '시원하고 존재감 있는 비율' },
};

export const SILHOUETTE_META: Record<
  SilhouetteType,
  { label: string; shortLabel: string; subtitle: string }
> = {
  0: {
    label: '슬림·여리',
    shortLabel: '슬림·여리',
    subtitle: '가볍고 선이 고운 감성 실루엣',
  },
  1: {
    label: '표준·밸런스',
    shortLabel: '표준·밸런스',
    subtitle: '자연스럽고 균형 잡힌 클래식 체형',
  },
  2: {
    label: '슬림탄탄·민첩',
    shortLabel: '슬림탄탄·민첩',
    subtitle: '날렵하고 생기 넘치는 스포티 라인',
  },
  3: {
    label: '떡대·단단·머슬',
    shortLabel: '떡대·단단·머슬',
    subtitle: '어깨가 넓고 단단한 신뢰감 실루엣',
  },
  4: {
    label: '포근·볼륨·듬직',
    shortLabel: '포근·볼륨·듬직',
    subtitle: '기대고 싶은 넉넉하고 따뜻한 분위기',
  },
};

export const SUBCLUSTER_META: Record<
  SubCluster,
  { label: string; shortLabel: string; description: string; badgeBg: string; badgeText: string }
> = {
  cute: {
    label: '귀염·강아지상',
    shortLabel: '귀염·강아지',
    description: '선하고 밝은 눈망울, 친근한 멍뭉미',
    badgeBg: '#FFF1E6',
    badgeText: '#C2591A',
  },
  chic: {
    label: '도도·고양이·여우상',
    shortLabel: '도도·고양이',
    description: '세련된 눈꼬리와 우아한 쿨톤 무드',
    badgeBg: '#F1EFFB',
    badgeText: '#5647A6',
  },
  sharp: {
    label: '샤프·카리스마상',
    shortLabel: '샤프·카리스마',
    description: '또렷한 이목구비와 강한 첫인상',
    badgeBg: '#EAF2F8',
    badgeText: '#1F5C8B',
  },
  warm: {
    label: '듬직·포근·장난기상',
    shortLabel: '듬직·포근',
    description: '편안한 미소와 유쾌한 힐링 에너지',
    badgeBg: '#EAF6F0',
    badgeText: '#1F7A52',
  },
};

export const POKEMON_TYPE_META: Record<string, { ko: string; bg: string; text: string }> = {
  normal: { ko: '노말', bg: '#F0EFEA', text: '#5E5B52' },
  fire: { ko: '불꽃', bg: '#FCECE4', text: '#C84B1D' },
  water: { ko: '물', bg: '#E6F2FA', text: '#1C6DA6' },
  electric: { ko: '전기', bg: '#FDF5DB', text: '#9A6D00' },
  grass: { ko: '풀', bg: '#E8F5E9', text: '#2E7D32' },
  ice: { ko: '얼음', bg: '#E5F6F8', text: '#147A87' },
  fighting: { ko: '격투', bg: '#FAE8E6', text: '#A83226' },
  poison: { ko: '독', bg: '#F4EAF7', text: '#7B3494' },
  ground: { ko: '땅', bg: '#F6EFE1', text: '#966524' },
  flying: { ko: '비행', bg: '#ECEFFC', text: '#4255A4' },
  psychic: { ko: '에스퍼', bg: '#FCEAF1', text: '#B82E66' },
  bug: { ko: '벌레', bg: '#EFF5DF', text: '#5C7A17' },
  rock: { ko: '바위', bg: '#F2EEE2', text: '#7C6834' },
  ghost: { ko: '고스트', bg: '#EEEBF7', text: '#524087' },
  dragon: { ko: '드래곤', bg: '#E8ECFC', text: '#3548A8' },
  dark: { ko: '악', bg: '#ECEBE9', text: '#453F3A' },
  steel: { ko: '강철', bg: '#EDF1F4', text: '#4D6173' },
  fairy: { ko: '페어리', bg: '#FDECF2', text: '#B5406B' },
};

export const KOREAN_REGIONS = [
  '서울',
  '경기·인천',
  '부산·경남',
  '대구·경북',
  '대전·세종·충청',
  '광주·전라',
  '강원',
  '제주',
] as const;

export const ALL_BUCKET_KEYS: PhysiqueBucketKey[] = [
  'h0_s0',
  'h0_s1',
  'h0_s2',
  'h0_s3',
  'h0_s4',
  'h1_s0',
  'h1_s1',
  'h1_s2',
  'h1_s3',
  'h1_s4',
  'h2_s0',
  'h2_s1',
  'h2_s2',
  'h2_s3',
  'h2_s4',
];
