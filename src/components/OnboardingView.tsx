import { ChevronLeft, Loader2, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import {
  getSpeciesById,
  HEIGHT_TIER_META,
  KOREAN_REGIONS,
  SILHOUETTE_META,
  SUBCLUSTER_META,
} from '../data/roster';
import { formatBucketShortLabel } from '../engine/physiqueGate';
import type {
  ContactType,
  DatingProfile,
  HeightTier,
  MatchAnalysisResult,
  PrivateContact,
  ProfileRegistrationInput,
  SeekingGender,
  SilhouetteType,
  SubCluster,
} from '../types/poketing';

interface OnboardingViewProps {
  analysis: MatchAnalysisResult | null;
  existingProfile: DatingProfile | null;
  existingContact: PrivateContact | null;
  onBack: () => void;
  onSubmit: (form: ProfileRegistrationInput) => Promise<void>;
}

const ALL_HEIGHTS: HeightTier[] = [0, 1, 2];
const ALL_SILHOUETTES: SilhouetteType[] = [0, 1, 2, 3, 4];
const ALL_CLUSTERS: SubCluster[] = ['cute', 'chic', 'sharp', 'warm'];

export function OnboardingView({
  analysis,
  existingProfile,
  existingContact,
  onBack,
  onSubmit,
}: OnboardingViewProps) {
  const effectiveGender = analysis?.physique.gender ?? existingProfile?.gender ?? 'other';
  const defaultSeeking: SeekingGender =
    existingProfile?.seeking_gender ??
    (effectiveGender === 'male'
      ? 'female'
      : effectiveGender === 'female'
        ? 'male'
        : 'all');

  const [nickname, setNickname] = useState(existingProfile?.nickname ?? '');
  const [age, setAge] = useState<number>(existingProfile?.age ?? 26);
  const [seekingGender, setSeekingGender] = useState<SeekingGender>(defaultSeeking);
  const [region, setRegion] = useState<string>(existingProfile?.region ?? '서울');
  const [bio, setBio] = useState<string>(existingProfile?.bio ?? '');

  const [prefHeights, setPrefHeights] = useState<HeightTier[]>(
    existingProfile?.preferred_height_tiers ?? [0, 1, 2]
  );
  const [prefSilhouettes, setPrefSilhouettes] = useState<SilhouetteType[]>(
    existingProfile?.preferred_silhouettes ?? [0, 1, 2, 3, 4]
  );
  const [prefClusters, setPrefClusters] = useState<SubCluster[]>(
    existingProfile?.preferred_subclusters ?? ['cute', 'chic', 'sharp', 'warm']
  );

  const [contactType, setContactType] = useState<ContactType>(
    existingContact?.contact_type ?? 'openkakao'
  );
  const [contactValue, setContactValue] = useState<string>(
    existingContact?.contact_value ?? ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pokemonName = analysis?.topMatch.species.koName ?? existingProfile?.pokemon_name ?? '포켓몬';
  const pokemonId = analysis?.topMatch.species.id ?? existingProfile?.pokemon_id ?? 25;
  const pokemonSyncRate = analysis?.topMatch.syncRate ?? existingProfile?.pokemon_sync_rate ?? 90;
  const subCluster = analysis?.topMatch.species.subCluster ?? existingProfile?.sub_cluster ?? 'cute';
  const physiqueShortLabel = analysis
    ? analysis.physique.shortLabel
    : existingProfile
      ? formatBucketShortLabel(existingProfile.physique_bucket)
      : '표준 × 표준·밸런스형';
  const artworkUrl =
    analysis?.topMatch.species.artworkUrl ?? getSpeciesById(pokemonId)?.artworkUrl ?? '';

  const toggleItem = <T,>(list: T[], item: T, setter: (next: T[]) => void) => {
    if (list.includes(item)) {
      if (list.length === 1) return; // Require at least 1 selected
      setter(list.filter((v) => v !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setErrorMsg('닉네임을 입력해주세요.');
      return;
    }
    if (!contactValue.trim()) {
      setErrorMsg('상호 매칭 시 공개될 오픈카톡 링크 또는 인스타 ID를 입력해주세요.');
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    try {
      await onSubmit({
        nickname: nickname.trim(),
        gender: effectiveGender,
        seeking_gender: seekingGender,
        age,
        region,
        bio: bio.trim() || `${pokemonName} 닮은꼴로 포켓팅 참여했어요!`,
        preferred_height_tiers: prefHeights,
        preferred_silhouettes: prefSilhouettes,
        preferred_subclusters: prefClusters,
        contact_type: contactType,
        contact_value: contactValue.trim(),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '프로필 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fade-up flex flex-col gap-5 px-5 pb-12 pt-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex cursor-pointer items-center gap-1 rounded-xl px-2 py-1.5 text-[13.5px] font-semibold text-[#58606E] hover:bg-[#EFECE4]"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
          {analysis ? '결과 카드' : '매칭 목록'}
        </button>
        <span className="font-mono-num text-[11px] font-semibold text-[#8A919E]">
          PROFILE &amp; IDEAL TYPE
        </span>
      </div>

      {/* Selected Pokemon Summary */}
      <div className="surface-card flex items-center gap-3.5 p-4">
        {artworkUrl && (
          <img
            src={artworkUrl}
            alt={pokemonName}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-2xl border border-[#EDE7DC] bg-[#FAF8F4] p-1.5 object-contain"
          />
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[16px] font-extrabold text-[#1A1D24]">{pokemonName}</span>
            <span className="font-mono-num rounded-full bg-[#FDF0EE] px-2 py-0.5 text-[11px] font-bold text-[#E5483F]">
              {pokemonSyncRate}%
            </span>
          </div>
          <p className="mt-0.5 text-[12px] font-semibold text-[#58606E]">
            {physiqueShortLabel} · {SUBCLUSTER_META[subCluster].label}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8A919E]">
            소개팅 카드에는 얼굴 사진 대신 이 포켓몬이 표시됩니다.
          </p>
        </div>
      </div>

      {/* Basic Profile */}
      <section className="surface-card space-y-4 p-4">
        <h2 className="text-[14.5px] font-bold text-[#1A1D24]">기본 프로필</h2>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="col-span-2">
            <label htmlFor="input-nickname" className="text-[12px] font-bold text-[#58606E]">
              닉네임
            </label>
            <input
              id="input-nickname"
              type="text"
              maxLength={16}
              required
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="예: 해맑은이브이"
              className="mt-1.5 w-full rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] px-3 py-2.5 text-[14px] text-[#1A1D24] focus:border-[#E5483F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="input-age" className="text-[12px] font-bold text-[#58606E]">
              나이
            </label>
            <input
              id="input-age"
              type="number"
              min={19}
              max={65}
              required
              value={age}
              onChange={(e) => setAge(Math.max(19, Math.min(65, Number(e.target.value) || 25)))}
              className="font-mono-num mt-1.5 w-full rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] px-3 py-2.5 text-[14px] font-bold text-[#1A1D24] focus:border-[#E5483F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Seeking Gender */}
        <div>
          <label className="text-[12px] font-bold text-[#58606E]">만나고 싶은 성별</label>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {(
              [
                { value: 'female', label: '여성' },
                { value: 'male', label: '남성' },
                { value: 'all', label: '모두' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSeekingGender(opt.value)}
                className={`cursor-pointer rounded-xl border py-2.5 text-[13px] font-bold transition-all ${
                  seekingGender === opt.value
                    ? 'border-[#1A1D24] bg-[#1A1D24] text-white'
                    : 'border-[#E6E0D4] bg-[#FAF8F4] text-[#58606E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Region */}
        <div>
          <label htmlFor="select-region" className="text-[12px] font-bold text-[#58606E]">
            활동 지역 (같은 지역 매칭 가산점)
          </label>
          <select
            id="select-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] px-3 py-2.5 text-[14px] font-semibold text-[#1A1D24] focus:border-[#E5483F] focus:bg-white focus:outline-none"
          >
            {KOREAN_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Bio */}
        <div>
          <label htmlFor="input-bio" className="text-[12px] font-bold text-[#58606E]">
            한 줄 소개
          </label>
          <textarea
            id="input-bio"
            rows={2}
            maxLength={110}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="주말 취미나 좋아하는 데이트 스타일을 가볍게 적어주세요."
            className="mt-1.5 w-full resize-none rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] px-3 py-2.5 text-[13.5px] leading-relaxed text-[#1A1D24] focus:border-[#E5483F] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* Ideal Type Preferences (Multi-select) */}
      <section className="surface-card space-y-4 p-4">
        <div>
          <h2 className="text-[14.5px] font-bold text-[#1A1D24]">이상형 조건 (다중 선택)</h2>
          <p className="mt-0.5 text-[12px] text-[#58606E]">
            서로의 이상형 조건을 비대칭 기하평균으로 계산해 상호 일치율을 산출합니다.
          </p>
        </div>

        {/* Preferred Height Tiers */}
        <div>
          <label className="text-[12px] font-bold text-[#58606E]">선호 키 3단계</label>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {ALL_HEIGHTS.map((tier) => {
              const active = prefHeights.includes(tier);
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => toggleItem(prefHeights, tier, setPrefHeights)}
                  className={`cursor-pointer rounded-xl border py-2 text-[13px] font-bold transition-all ${
                    active
                      ? 'border-[#E5483F] bg-[#FDF0EE] text-[#C5332B]'
                      : 'border-[#E6E0D4] bg-[#FAF8F4] text-[#58606E]'
                  }`}
                >
                  {HEIGHT_TIER_META[tier].shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preferred Silhouettes */}
        <div>
          <label className="text-[12px] font-bold text-[#58606E]">선호 실루엣 5단계</label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ALL_SILHOUETTES.map((sil) => {
              const active = prefSilhouettes.includes(sil);
              return (
                <button
                  key={sil}
                  type="button"
                  onClick={() => toggleItem(prefSilhouettes, sil, setPrefSilhouettes)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-[12.5px] font-bold transition-all ${
                    active
                      ? 'border-[#E5483F] bg-[#FDF0EE] text-[#C5332B]'
                      : 'border-[#E6E0D4] bg-[#FAF8F4] text-[#58606E]'
                  }`}
                >
                  {SILHOUETTE_META[sil].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Preferred SubClusters */}
        <div>
          <label className="text-[12px] font-bold text-[#58606E]">선호 첫인상 4종</label>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {ALL_CLUSTERS.map((sc) => {
              const active = prefClusters.includes(sc);
              return (
                <button
                  key={sc}
                  type="button"
                  onClick={() => toggleItem(prefClusters, sc, setPrefClusters)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition-all ${
                    active
                      ? 'border-[#E5483F] bg-[#FDF0EE] text-[#C5332B]'
                      : 'border-[#E6E0D4] bg-[#FAF8F4] text-[#58606E]'
                  }`}
                >
                  <p className="text-[12.5px] font-bold">{SUBCLUSTER_META[sc].label}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Private Contact (Protected by RLS) */}
      <section className="surface-card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[14.5px] font-bold text-[#1A1D24]">매칭 성사 시 연락처</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF6F0] px-2.5 py-0.5 text-[11px] font-bold text-[#1E8759]">
            <Lock className="h-3 w-3" />
            RLS 상호 잠금
          </span>
        </div>

        <p className="text-[12px] leading-relaxed text-[#58606E]">
          연락처는 추천 목록에 절대 노출되지 않으며, <strong>서로 하트를 보낸 상대에게만</strong>{' '}
          DB 보안 정책(RLS)을 통해 해제됩니다.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setContactType('openkakao')}
            className={`cursor-pointer rounded-xl border py-2 text-[13px] font-bold ${
              contactType === 'openkakao'
                ? 'border-[#1A1D24] bg-[#1A1D24] text-white'
                : 'border-[#E6E0D4] bg-[#FAF8F4] text-[#58606E]'
            }`}
          >
            오픈카카오톡
          </button>
          <button
            type="button"
            onClick={() => setContactType('instagram')}
            className={`cursor-pointer rounded-xl border py-2 text-[13px] font-bold ${
              contactType === 'instagram'
                ? 'border-[#1A1D24] bg-[#1A1D24] text-white'
                : 'border-[#E6E0D4] bg-[#FAF8F4] text-[#58606E]'
            }`}
          >
            인스타그램 ID
          </button>
        </div>

        <input
          id="input-contact-value"
          type="text"
          required
          value={contactValue}
          onChange={(e) => setContactValue(e.target.value)}
          placeholder={
            contactType === 'openkakao'
              ? 'https://open.kakao.com/o/...'
              : '@instagram_id'
          }
          className="w-full rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] px-3.5 py-3 text-[13.5px] text-[#1A1D24] focus:border-[#E5483F] focus:bg-white focus:outline-none"
        />
      </section>

      {errorMsg && (
        <p className="rounded-xl bg-[#FDF0EE] px-3.5 py-2.5 text-[12.5px] font-medium text-[#B82D25]">
          {errorMsg}
        </p>
      )}

      <button
        id="btn-save-dating-profile"
        type="submit"
        disabled={isSaving}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E5483F] px-5 py-4 text-[15.5px] font-bold text-white shadow-sm transition-colors hover:bg-[#CE3B32] disabled:opacity-65"
      >
        {isSaving ? (
          <>
            <Loader2 className="h-4.5 w-4.5 animate-spin" />
            프로필 등록 중...
          </>
        ) : (
          <>
            <Sparkles className="h-4.5 w-4.5" />
            포켓팅 프로필 등록 &amp; 매칭 보기
          </>
        )}
      </button>
    </form>
  );
}
