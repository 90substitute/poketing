import { resolvePhysiqueGate } from '../engine/physiqueGate';
import { validHeight, HEIGHT_ERROR } from '../utils/height';
import { ROSTER } from '../data/roster';
import type {
  ContactType,
  DatingProfile,
  Gender,
  HeightTier,
  MatchAnalysisResult,
  MutualMatch,
  PhysiqueBucketKey,
  PrivateContact,
  ProfileRegistrationInput,
  RecommendedMatch,
  SilhouetteType,
  SubCluster,
} from '../types/poketing';
import { isSupabaseConfigured, supabase } from './supabase';

// =============================================================================
// Asymmetric Geometric Mean Matching Formula (mirrors supabase/schema.sql)
// =============================================================================
export function computeDirectionalScore(
  prefHeights: HeightTier[],
  prefSilhouettes: SilhouetteType[],
  prefSubclusters: SubCluster[],
  myRegion: string,
  targetHeight: HeightTier,
  targetSilhouette: SilhouetteType,
  targetSubcluster: SubCluster,
  targetRegion: string
): number {
  const hMatch = prefHeights.includes(targetHeight) ? 1 : 0;
  const sMatch = prefSilhouettes.includes(targetSilhouette) ? 1 : 0;
  const cMatch = prefSubclusters.includes(targetSubcluster) ? 1 : 0;
  const matchRatio = (hMatch + sMatch + cMatch) / 3;
  const regionBonus = myRegion === targetRegion ? 0.12 : 0;
  return Math.min(1.0, Math.max(0.2, 0.2 + matchRatio * 0.72 + regionBonus));
}

export function computeMutualMatchScore(a: DatingProfile, b: DatingProfile): {
  sAToB: number;
  sBToA: number;
  matchScore: number;
} {
  const sAToB = computeDirectionalScore(
    a.preferred_height_tiers,
    a.preferred_silhouettes,
    a.preferred_subclusters,
    a.region,
    b.height_tier,
    b.silhouette_type,
    b.sub_cluster,
    b.region
  );
  const sBToA = computeDirectionalScore(
    b.preferred_height_tiers,
    b.preferred_silhouettes,
    b.preferred_subclusters,
    b.region,
    a.height_tier,
    a.silhouette_type,
    a.sub_cluster,
    a.region
  );
  const matchScore = Math.round(Math.sqrt(sAToB * sBToA) * 100);
  return {
    sAToB: Math.round(sAToB * 1000) / 1000,
    sBToA: Math.round(sBToA * 1000) / 1000,
    matchScore,
  };
}

// =============================================================================
// Local Demo Mode Store (NEVER stores any photos; only mock dating metadata)
// =============================================================================
const DEMO_STORAGE_KEY = 'poketing_demo_state_v1';

interface DemoMockSeed {
  id: string;
  nickname: string;
  gender: Gender;
  seeking_gender: 'male' | 'female' | 'all';
  age: number;
  region: string;
  bio: string;
  height_cm: number;
  height_tier: HeightTier;
  silhouette_type: SilhouetteType;
  pokemonSlug: string;
  pokemon_sync_rate: number;
  preferred_height_tiers: HeightTier[];
  preferred_silhouettes: SilhouetteType[];
  preferred_subclusters: SubCluster[];
  contact_type: ContactType;
  contact_value: string;
  preLikedUser: boolean;
}

const DEMO_MOCK_SEEDS: DemoMockSeed[] = [
  {
    id: 'demo-user-01',
    nickname: '민지',
    gender: 'female',
    seeking_gender: 'male',
    age: 26,
    region: '서울',
    bio: '주말 성수동 카페 투어랑 한강 러닝 좋아해요. 대화 티키타카 잘 맞는 분 찾아요!',
    height_cm: 165,
    height_tier: 1,
    silhouette_type: 0,
    pokemonSlug: 'sylveon',
    pokemon_sync_rate: 93,
    preferred_height_tiers: [1, 2],
    preferred_silhouettes: [1, 2, 3],
    preferred_subclusters: ['sharp', 'warm', 'cute'],
    contact_type: 'instagram',
    contact_value: '@minji.sylveon.demo',
    preLikedUser: true,
  },
  {
    id: 'demo-user-02',
    nickname: '서연',
    gender: 'female',
    seeking_gender: 'all',
    age: 28,
    region: '서울',
    bio: '전시회 보고 분위기 좋은 와인바 가는 걸 좋아합니다. 차분하고 유머 있는 분 환영해요.',
    height_cm: 170,
    height_tier: 2,
    silhouette_type: 0,
    pokemonSlug: 'gardevoir',
    pokemon_sync_rate: 91,
    preferred_height_tiers: [1, 2],
    preferred_silhouettes: [1, 2, 3, 4],
    preferred_subclusters: ['sharp', 'chic', 'warm'],
    contact_type: 'instagram',
    contact_value: '@demo_gardevoir',
    preLikedUser: true,
  },
  {
    id: 'demo-user-03',
    nickname: '하은',
    gender: 'female',
    seeking_gender: 'male',
    age: 24,
    region: '경기·인천',
    bio: '강아지 산책이랑 디저트 맛집 탐방이 취미예요. 잘 웃어주시는 분이랑 친해지고 싶어요.',
    height_cm: 157,
    height_tier: 0,
    silhouette_type: 1,
    pokemonSlug: 'eevee',
    pokemon_sync_rate: 95,
    preferred_height_tiers: [1, 2],
    preferred_silhouettes: [1, 2, 4],
    preferred_subclusters: ['warm', 'cute', 'sharp'],
    contact_type: 'instagram',
    contact_value: '@haeun.eevee.demo',
    preLikedUser: false,
  },
  {
    id: 'demo-user-04',
    nickname: '지우',
    gender: 'female',
    seeking_gender: 'all',
    age: 27,
    region: '서울',
    bio: '필라테스랑 클라이밍에 빠져 있어요. 같이 액티브한 데이트 즐길 파트너 찾습니다!',
    height_cm: 163,
    height_tier: 1,
    silhouette_type: 2,
    pokemonSlug: 'meowscarada',
    pokemon_sync_rate: 89,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [2, 3, 1],
    preferred_subclusters: ['sharp', 'warm', 'chic'],
    contact_type: 'instagram',
    contact_value: '@demo_meowscarada',
    preLikedUser: true,
  },
  {
    id: 'demo-user-05',
    nickname: '수빈',
    gender: 'female',
    seeking_gender: 'male',
    age: 25,
    region: '부산·경남',
    bio: '바다 보면서 드라이브하고 맛있는 거 먹으러 다니는 걸 좋아해요. 느긋한 편이에요.',
    height_cm: 160,
    height_tier: 1,
    silhouette_type: 4,
    pokemonSlug: 'clodsire',
    pokemon_sync_rate: 90,
    preferred_height_tiers: [1, 2],
    preferred_silhouettes: [1, 3, 4],
    preferred_subclusters: ['warm', 'cute'],
    contact_type: 'instagram',
    contact_value: '@subin.clod.demo',
    preLikedUser: true,
  },
  {
    id: 'demo-user-06',
    nickname: '채원',
    gender: 'female',
    seeking_gender: 'male',
    age: 29,
    region: '서울',
    bio: '도도해 보인다는 말을 자주 듣지만 친해지면 말 많고 장난기 많아요.',
    height_cm: 168,
    height_tier: 2,
    silhouette_type: 0,
    pokemonSlug: 'milotic',
    pokemon_sync_rate: 94,
    preferred_height_tiers: [2, 1],
    preferred_silhouettes: [2, 3, 1],
    preferred_subclusters: ['warm', 'sharp', 'cute'],
    contact_type: 'instagram',
    contact_value: '@demo_milotic',
    preLikedUser: false,
  },
  {
    id: 'demo-user-07',
    nickname: '유나',
    gender: 'female',
    seeking_gender: 'all',
    age: 23,
    region: '경기·인천',
    bio: '밴드 음악이랑 페스티벌 좋아해요! 겉은 아담하지만 텐션은 누구보다 넘칩니다.',
    height_cm: 156,
    height_tier: 0,
    silhouette_type: 3,
    pokemonSlug: 'tinkaton',
    pokemon_sync_rate: 88,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2, 4],
    preferred_subclusters: ['cute', 'warm', 'chic'],
    contact_type: 'instagram',
    contact_value: '@yuna.tink.demo',
    preLikedUser: true,
  },
  {
    id: 'demo-user-08',
    nickname: '도현',
    gender: 'male',
    seeking_gender: 'female',
    age: 28,
    region: '서울',
    bio: 'IT 제품 디자이너로 일하고 있어요. 운동 꾸준히 하고, 조용한 카페에서 책 읽는 걸 좋아합니다.',
    height_cm: 179,
    height_tier: 2,
    silhouette_type: 2,
    pokemonSlug: 'lucario',
    pokemon_sync_rate: 94,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2],
    preferred_subclusters: ['cute', 'chic', 'warm'],
    contact_type: 'instagram',
    contact_value: '@demo_lucario',
    preLikedUser: true,
  },
  {
    id: 'demo-user-09',
    nickname: '준서',
    gender: 'male',
    seeking_gender: 'all',
    age: 27,
    region: '서울',
    bio: '야경 보면서 산책하고 맛집 기록하는 게 취미예요. 첫인상은 쿨하지만 다정한 편입니다.',
    height_cm: 183,
    height_tier: 2,
    silhouette_type: 2,
    pokemonSlug: 'ceruledge',
    pokemon_sync_rate: 92,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2, 4],
    preferred_subclusters: ['cute', 'warm', 'chic'],
    contact_type: 'instagram',
    contact_value: '@junseo.ceru.demo',
    preLikedUser: true,
  },
  {
    id: 'demo-user-10',
    nickname: '현우',
    gender: 'male',
    seeking_gender: 'female',
    age: 30,
    region: '경기·인천',
    bio: '주말엔 요리해서 홈파티 여는 걸 좋아해요. 듬직하고 편한 사람 만나고 싶습니다.',
    height_cm: 181,
    height_tier: 2,
    silhouette_type: 4,
    pokemonSlug: 'dragonite',
    pokemon_sync_rate: 95,
    preferred_height_tiers: [0, 1],
    preferred_silhouettes: [0, 1, 2, 4],
    preferred_subclusters: ['cute', 'chic', 'warm'],
    contact_type: 'instagram',
    contact_value: '@demo_dragonite',
    preLikedUser: true,
  },
  {
    id: 'demo-user-11',
    nickname: '태민',
    gender: 'male',
    seeking_gender: 'female',
    age: 26,
    region: '서울',
    bio: '영화 보고 감상 나누는 걸 좋아해요. 센스 있는 장난으로 웃게 해드릴 자신 있습니다!',
    height_cm: 174,
    height_tier: 1,
    silhouette_type: 4,
    pokemonSlug: 'gengar',
    pokemon_sync_rate: 90,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2, 3, 4],
    preferred_subclusters: ['cute', 'chic', 'sharp', 'warm'],
    contact_type: 'instagram',
    contact_value: '@taemin.gengar.demo',
    preLikedUser: true,
  },
  {
    id: 'demo-user-12',
    nickname: '시우',
    gender: 'male',
    seeking_gender: 'all',
    age: 25,
    region: '서울',
    bio: '필름 카메라 들고 골목 출사 다니는 걸 좋아해요. 감성 코드 잘 맞는 분 기다려요.',
    height_cm: 175,
    height_tier: 1,
    silhouette_type: 0,
    pokemonSlug: 'umbreon',
    pokemon_sync_rate: 91,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2],
    preferred_subclusters: ['cute', 'warm', 'chic'],
    contact_type: 'instagram',
    contact_value: '@siwoo.umbreon.demo',
    preLikedUser: false,
  },
  {
    id: 'demo-user-13',
    nickname: '건우',
    gender: 'male',
    seeking_gender: 'female',
    age: 29,
    region: '부산·경남',
    bio: '크로스핏이랑 서핑 즐기는 편이에요. 말수는 적지만 진심으로 잘 챙겨드립니다.',
    height_cm: 184,
    height_tier: 2,
    silhouette_type: 3,
    pokemonSlug: 'arcanine',
    pokemon_sync_rate: 93,
    preferred_height_tiers: [0, 1],
    preferred_silhouettes: [0, 1, 2, 4],
    preferred_subclusters: ['cute', 'chic', 'warm'],
    contact_type: 'instagram',
    contact_value: '@demo_arcanine',
    preLikedUser: true,
  },
  {
    id: 'demo-user-14',
    nickname: '재윤',
    gender: 'male',
    seeking_gender: 'all',
    age: 24,
    region: '대전·세종·충청',
    bio: '보드게임이랑 방탈출 좋아해요! 처음 만나도 어색하지 않게 분위기 잘 풀어요.',
    height_cm: 169,
    height_tier: 0,
    silhouette_type: 1,
    pokemonSlug: 'pikachu',
    pokemon_sync_rate: 92,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2, 3, 4],
    preferred_subclusters: ['cute', 'chic', 'sharp', 'warm'],
    contact_type: 'instagram',
    contact_value: '@jaeyoon.pika.demo',
    preLikedUser: true,
  },
  {
    id: 'demo-user-15',
    nickname: '예린',
    gender: 'female',
    seeking_gender: 'all',
    age: 26,
    region: '대구·경북',
    bio: '조용한 서점이나 독립영화관 가는 걸 좋아해요. 은은하게 오래 가는 인연을 원해요.',
    height_cm: 158,
    height_tier: 0,
    silhouette_type: 0,
    pokemonSlug: 'mimikyu',
    pokemon_sync_rate: 89,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2, 4],
    preferred_subclusters: ['warm', 'cute', 'sharp'],
    contact_type: 'instagram',
    contact_value: '@demo_mimikyu',
    preLikedUser: true,
  },
  {
    id: 'demo-user-16',
    nickname: '성민',
    gender: 'male',
    seeking_gender: 'female',
    age: 31,
    region: '서울',
    bio: '커피 핸드드립과 LP 음악 수집이 취미입니다. 편안하게 기대어 쉴 수 있는 분이 이상형이에요.',
    height_cm: 180,
    height_tier: 2,
    silhouette_type: 4,
    pokemonSlug: 'snorlax',
    pokemon_sync_rate: 90,
    preferred_height_tiers: [0, 1, 2],
    preferred_silhouettes: [0, 1, 2, 4],
    preferred_subclusters: ['cute', 'chic', 'warm'],
    contact_type: 'instagram',
    contact_value: '@demo_snorlax',
    preLikedUser: false,
  },
];

function findSpeciesBySlug(slug: string) {
  const all = Object.values(ROSTER.species);
  return all.find((sp) => sp.slug === slug) ?? all[0];
}

function buildDemoMockProfiles(): Array<{
  profile: DatingProfile;
  contact: PrivateContact;
  preLikedUser: boolean;
}> {
  return DEMO_MOCK_SEEDS.map((seed) => {
    const sp = findSpeciesBySlug(seed.pokemonSlug);
    const bucketKey: PhysiqueBucketKey = `h${seed.height_tier}_s${seed.silhouette_type}`;
    return {
      profile: {
        id: seed.id,
        nickname: seed.nickname,
        gender: seed.gender,
        seeking_gender: seed.seeking_gender,
        age: seed.age,
        region: seed.region,
        bio: seed.bio,
        height_cm: seed.height_cm,
        height_tier: seed.height_tier,
        silhouette_type: seed.silhouette_type,
        physique_bucket: bucketKey,
        pokemon_id: sp.id,
        pokemon_name: sp.koName,
        pokemon_sync_rate: seed.pokemon_sync_rate,
        sub_cluster: sp.subCluster,
        feature_vector: [...sp.prototype],
        preferred_height_tiers: seed.preferred_height_tiers,
        preferred_silhouettes: seed.preferred_silhouettes,
        preferred_subclusters: seed.preferred_subclusters,
        created_at: new Date().toISOString(),
      },
      contact: {
        contact_type: seed.contact_type,
        contact_value: seed.contact_value,
      },
      preLikedUser: seed.preLikedUser,
    };
  });
}

interface DemoPersistedState {
  blocked?: string[];
  reports?: {target:string; reason:string}[];
  signedIn: boolean;
  myProfile: DatingProfile | null;
  myContact: PrivateContact | null;
  likedIds: string[];
  mutualTimestamps: Record<string, string>;
}

function readDemoState(): DemoPersistedState {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return {
        signedIn: false,
        myProfile: null,
        myContact: null,
        likedIds: [],
        mutualTimestamps: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<DemoPersistedState>;
    return {
      signedIn: Boolean(parsed.signedIn),
      blocked:parsed.blocked, reports:parsed.reports,
      myProfile: parsed.myProfile ?? null,
      myContact: parsed.myContact ?? null,
      likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : [],
      mutualTimestamps: parsed.mutualTimestamps ?? {},
    };
  } catch {
    return {
      signedIn: false,
      myProfile: null,
      myContact: null,
      likedIds: [],
      mutualTimestamps: {},
    };
  }
}

function writeDemoState(state: DemoPersistedState): void {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

// =============================================================================
// Public Unified Dating Service API (Supabase + Demo Mode Fallback)
// =============================================================================

export function getDemoSignedIn(): boolean {
  return readDemoState().signedIn;
}

export function demoSignIn(): { userId: string; email: string; isDemo: boolean } {
  const st = readDemoState();
  st.signedIn = true;
  writeDemoState(st);
  return { userId: 'demo-me', email: 'demo@poketing.app', isDemo: true };
}

export function demoSignOut(): void {
  const st = readDemoState();
  st.signedIn = false;
  writeDemoState(st);
}

export function resetDemoMatching(): void {
  writeDemoState({
    signedIn: true,
    myProfile: readDemoState().myProfile,
    myContact: readDemoState().myContact,
    likedIds: [],
    mutualTimestamps: {},
  });
}

export async function fetchMyProfile(userId: string): Promise<{
  profile: DatingProfile | null;
  contact: PrivateContact | null;
}> {
  if (!isSupabaseConfigured || !supabase) {
    const st = readDemoState();
    return { profile: st.myProfile, contact: st.myContact };
  }

  const [{ data: profileData, error: profileErr }, { data: contactData }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase
      .from('private_contacts')
      .select('contact_type, contact_value')
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (profileErr) throw profileErr;
  return {
    profile: (profileData as DatingProfile | null) ?? null,
    contact: (contactData as PrivateContact | null) ?? null,
  };
}

export async function upsertMyProfile(params: {
  userId: string;
  analysis: MatchAnalysisResult | null;
  existingProfile?: DatingProfile | null;
  form: ProfileRegistrationInput;
}): Promise<{ profile: DatingProfile; contact: PrivateContact }> {
  const { userId, analysis, existingProfile, form } = params;

  if (!analysis && !existingProfile) {
    throw new Error('포켓몬 분석 결과가 필요합니다. 먼저 닮은 포켓몬 테스트를 진행해주세요.');
  }

  if (!validHeight(String(form.height_cm))) throw new Error(HEIGHT_ERROR);
  const gate = resolvePhysiqueGate({
    gender: form.gender, heightCm: form.height_cm,
    silhouette: analysis?.physique.silhouette ?? existingProfile!.silhouette_type,
  });
  const profilePayload: DatingProfile = {
    is_active: existingProfile?.is_active ?? true,
    id: userId,
    nickname: form.nickname.trim(),
    gender: form.gender,
    seeking_gender: form.seeking_gender,
    age: form.age,
    region: form.region,
    bio: form.bio.trim(),
    height_cm: gate.heightCm,
    height_tier: gate.heightTier,
    silhouette_type: gate.silhouette,
    physique_bucket: gate.bucketKey,
    pokemon_id: analysis ? analysis.topMatch.species.id : existingProfile!.pokemon_id,
    pokemon_name: analysis ? analysis.topMatch.species.koName : existingProfile!.pokemon_name,
    pokemon_sync_rate: analysis
      ? analysis.topMatch.syncRate
      : existingProfile!.pokemon_sync_rate,
    sub_cluster: analysis ? analysis.topMatch.species.subCluster : existingProfile!.sub_cluster,
    // Matching uses preferences and bucket metadata only. Keep face vectors in memory.
    feature_vector: null,
    preferred_height_tiers:
      form.preferred_height_tiers.length > 0 ? form.preferred_height_tiers : [0, 1, 2],
    preferred_silhouettes:
      form.preferred_silhouettes.length > 0 ? form.preferred_silhouettes : [0, 1, 2, 3, 4],
    preferred_subclusters:
      form.preferred_subclusters.length > 0
        ? form.preferred_subclusters
        : ['cute', 'chic', 'sharp', 'warm'],
  };

  const contactPayload: PrivateContact = {
    contact_type: form.contact_type,
    contact_value: instagram(form.contact_value),
  };

  if (!isSupabaseConfigured || !supabase) {
    const st = readDemoState();
    st.signedIn = true;
    st.myProfile = profilePayload;
    st.myContact = contactPayload;
    writeDemoState(st);
    return { profile: profilePayload, contact: contactPayload };
  }

  const { error: pErr } = await supabase
    .from('profiles')
    .upsert(profilePayload, { onConflict: 'id' });
  if (pErr) throw pErr;

  const { error: cErr } = await supabase.from('private_contacts').upsert(
    {
      user_id: userId,
      contact_type: contactPayload.contact_type,
      contact_value: contactPayload.contact_value,
    },
    { onConflict: 'user_id' }
  );
  if (cErr) throw cErr;

  return { profile: profilePayload, contact: contactPayload };
}

export async function fetchRecommendedMatches(limit = 30): Promise<RecommendedMatch[]> {
  if (!isSupabaseConfigured || !supabase) {
    const st = readDemoState();
    const me = st.myProfile;
    if (!me || me.is_active===false) return [];

    const likedSet = new Set(st.likedIds);
    const mocks = buildDemoMockProfiles().filter(m=>!st.blocked?.includes(m.profile.id));

    const filtered = mocks
      .filter(({ profile: b }) => {
        if (likedSet.has(b.id)) return false;
        const aLikesB = me.seeking_gender === 'all' || me.seeking_gender === b.gender;
        const bLikesA = b.seeking_gender === 'all' || b.seeking_gender === me.gender;
        return aLikesB && bLikesA;
      })
      .map(({ profile: b }) => {
        const { sAToB, sBToA, matchScore } = computeMutualMatchScore(me, b);
        return {
          profile: b,
          s_a_to_b: sAToB,
          s_b_to_a: sBToA,
          match_score: matchScore,
        };
      })
      .sort((x, y) => y.match_score - x.match_score)
      .slice(0, limit);

    return filtered;
  }

  const { data, error } = await supabase.rpc('get_recommended_matches', { p_limit: limit });
  if (error) throw error;

  return ((data as Array<Record<string, unknown>>) || []).map((row) => ({
    profile: {
      id: String(row.id),
      nickname: String(row.nickname),
      age: Number(row.age),
      region: String(row.region),
      bio: String(row.bio ?? ''),
      physique_bucket: String(row.physique_bucket) as PhysiqueBucketKey,
      pokemon_id: Number(row.pokemon_id),
      pokemon_name: String(row.pokemon_name),

    },
    match_score: Number(row.match_score ?? 0),
  }));
}

export async function fetchMutualMatches(): Promise<MutualMatch[]> {
  if (!isSupabaseConfigured || !supabase) {
    const st = readDemoState();
    const me = st.myProfile;
    if (!me || me.is_active===false) return [];

    const likedSet = new Set(st.likedIds);
    const mocks = buildDemoMockProfiles().filter(m=>!st.blocked?.includes(m.profile.id));

    return mocks
      .filter(({ profile, preLikedUser }) => likedSet.has(profile.id) && preLikedUser)
      .map(({ profile, contact }) => {
        const { matchScore } = computeMutualMatchScore(me, profile);
        return {
          profile,
          contact_type: contact.contact_type,
          contact_value: contact.contact_value,
          match_score: matchScore,
          matched_at: st.mutualTimestamps[profile.id] || new Date().toISOString(),
        };
      })
      .sort((a, b) => b.matched_at.localeCompare(a.matched_at));
  }

  const { data, error } = await supabase.rpc('get_mutual_matches');
  if (error) throw error;

  return ((data as Array<Record<string, unknown>>) || []).map((row) => ({
    profile: {
      id: String(row.id),
      nickname: String(row.nickname),
      age: Number(row.age),
      region: String(row.region),
      bio: String(row.bio ?? ''),
      physique_bucket: String(row.physique_bucket) as PhysiqueBucketKey,
      pokemon_id: Number(row.pokemon_id),
      pokemon_name: String(row.pokemon_name),

    },
    contact_type: row.contact_type as ContactType,
    contact_value: String(row.contact_value),
    match_score: Number(row.match_score ?? 0),
    matched_at: String(row.matched_at ?? new Date().toISOString()),
  }));
}

export async function sendLike(
  fromUserId: string,
  toUserId: string
): Promise<{ isMutual: boolean }> {
  if (!isSupabaseConfigured || !supabase) {
    const st = readDemoState();
    if(st.blocked?.includes(toUserId)||st.myProfile?.is_active===false) throw Error("매칭할 수 없어요.");
    if (!st.likedIds.includes(toUserId)) {
      st.likedIds.push(toUserId);
    }
    const targetMock = DEMO_MOCK_SEEDS.find((m) => m.id === toUserId);
    const isMutual = Boolean(targetMock?.preLikedUser);
    if (isMutual) {
      st.mutualTimestamps[toUserId] = new Date().toISOString();
    }
    writeDemoState(st);
    return { isMutual };
  }

  const { error } = await supabase
    .from('likes')
    .insert({ from_user_id: fromUserId, to_user_id: toUserId });
  if (error) throw error;

  // Check if mutual by checking incoming like (allowed by RLS)
  const { data: reverseLike } = await supabase
    .from('likes')
    .select('from_user_id')
    .eq('from_user_id', toUserId)
    .eq('to_user_id', fromUserId)
    .maybeSingle();

  return { isMutual: Boolean(reverseLike) };
}

export function instagram(value:string){
  const id=value.trim().replace(/^@/,'').toLowerCase();
  if(!/^[a-z0-9._]{1,30}$/.test(id)) throw Error('인스타 ID는 영문, 숫자, 점, 밑줄로 1~30자만 입력해 주세요.');
  return '@'+id;
}

export async function moderate(actor:string,target:string,reason?:string){
  if(!isSupabaseConfigured || !supabase){
    const st=readDemoState();
    if(reason) st.reports=[...(st.reports??[]),{target,reason}];
    else st.blocked=[...(st.blocked??[]),target];
    writeDemoState(st);
    return;
  }
  const {error}=reason ? await supabase.from('reports').insert({actor,target,reason})
    : await supabase.from('blocks').insert({actor,target});
  if(error) throw error;
}

export async function visibility(id:string,is_active:boolean){
  if(!isSupabaseConfigured || !supabase){
    const st=readDemoState();
    if(st.myProfile) st.myProfile.is_active=is_active;
    writeDemoState(st);
    return;
  }
  const {error}=await supabase.from('profiles').update({is_active}).eq('id',id).select('id').single();
  if(error) throw error;
}

export async function withdraw(){
  if(!isSupabaseConfigured || !supabase){
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    return;
  }
  const {error}=await supabase.rpc('delete_my_account');
  if(error) throw error;
  await supabase.auth.signOut({scope:'local'});
}
