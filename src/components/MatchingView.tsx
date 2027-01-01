import {
  Check,
  Copy,
  Heart,
  Loader2,
  MapPin,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { getSpeciesById, SUBCLUSTER_META } from '../data/roster';
import { formatBucketShortLabel } from '../engine/physiqueGate';
import {
  fetchMutualMatches,
  fetchRecommendedMatches,
  resetDemoMatching,
  sendLike,
} from '../services/dating';
import { isSupabaseConfigured } from '../services/supabase';
import type { DatingProfile, MutualMatch, RecommendedMatch } from '../types/poketing';

interface MatchingViewProps {
  myProfile: DatingProfile;
  userId: string;
  onEditProfile: () => void;
  onRetestPokemon: () => void;
}

export function MatchingView({
  myProfile,
  userId,
  onEditProfile,
  onRetestPokemon,
}: MatchingViewProps) {
  const [subTab, setSubTab] = useState<'recommended' | 'mutual'>('recommended');
  const [recommended, setRecommended] = useState<RecommendedMatch[]>([]);
  const [mutuals, setMutuals] = useState<MutualMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [likingId, setLikingId] = useState<string | null>(null);
  const [celebrationTarget, setCelebrationTarget] = useState<DatingProfile | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const refreshMatches = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [recList, mutList] = await Promise.all([
        fetchRecommendedMatches(30),
        fetchMutualMatches(),
      ]);
      setRecommended(recList);
      setMutuals(mutList);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '매칭 목록을 불러오지 못했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchRecommendedMatches(30), fetchMutualMatches()])
      .then(([recList, mutList]) => {
        if (cancelled) return;
        setRecommended(recList);
        setMutuals(mutList);
        setErrorMsg(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(err instanceof Error ? err.message : '매칭 목록을 불러오지 못했습니다.');
        setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [myProfile]);

  const handleLike = async (target: DatingProfile) => {
    setLikingId(target.id);
    setErrorMsg(null);
    try {
      const { isMutual } = await sendLike(userId, target.id);
      setRecommended((prev) => prev.filter((item) => item.profile.id !== target.id));
      if (isMutual) {
        setCelebrationTarget(target);
        const updatedMutuals = await fetchMutualMatches();
        setMutuals(updatedMutuals);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '하트 전송 중 오류가 발생했습니다.');
    } finally {
      setLikingId(null);
    }
  };

  const handleCopyContact = async (matchId: string, contactValue: string) => {
    try {
      await navigator.clipboard.writeText(contactValue);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = contactValue;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(matchId);
    setTimeout(() => setCopiedId((prev) => (prev === matchId ? null : prev)), 2000);
  };

  const handleResetDemo = async () => {
    resetDemoMatching();
    setCelebrationTarget(null);
    await refreshMatches();
  };

  const mySpecies = getSpeciesById(myProfile.pokemon_id);

  return (
    <div className="animate-fade-up flex flex-col gap-4 px-5 pb-12 pt-4">
      {/* My Compact Profile Bar */}
      <div className="surface-card flex items-center justify-between gap-3 p-3.5">
        <div className="flex min-w-0 items-center gap-3">
          {mySpecies && (
            <img
              src={mySpecies.artworkUrl}
              alt={myProfile.pokemon_name}
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-xl border border-[#EDE7DC] bg-[#FAF8F4] p-1 object-contain"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-[14.5px] font-extrabold text-[#1A1D24]">
                {myProfile.nickname}
              </p>
              <span className="rounded-full bg-[#FDF0EE] px-2 py-0.5 text-[10.5px] font-bold text-[#E5483F]">
                {myProfile.pokemon_name} {myProfile.pokemon_sync_rate}%
              </span>
            </div>
            <p className="truncate text-[11.5px] text-[#58606E]">
              {formatBucketShortLabel(myProfile.physique_bucket)} · {myProfile.region}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onEditProfile}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#E5DFD2] bg-[#FAF8F4] px-2.5 py-1.5 text-[11.5px] font-bold text-[#58606E] hover:bg-[#EFECE4]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          이상형
        </button>
      </div>

      {/* Mutual Celebration Banner */}
      {celebrationTarget && (
        <div
          id="mutual-celebration-banner"
          className="animate-fade-up rounded-2xl border border-[#F5C2BF] bg-[#FDF0EE] p-4"
        >
          <div className="flex items-center gap-2 text-[#C5332B]">
            <Sparkles className="h-4.5 w-4.5 shrink-0" />
            <p className="text-[14px] font-extrabold">
              포켓팅 성사! {celebrationTarget.nickname}님과 서로 통했어요
            </p>
          </div>
          <p className="mt-1 text-[12.5px] text-[#7A2722]">
            성사함 탭에서 {celebrationTarget.nickname}({celebrationTarget.pokemon_name})님의
            연락처를 바로 복사할 수 있어요.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSubTab('mutual');
                setCelebrationTarget(null);
              }}
              className="flex-1 cursor-pointer rounded-xl bg-[#E5483F] py-2 text-[12.5px] font-bold text-white hover:bg-[#CE3B32]"
            >
              성사함에서 연락처 보기
            </button>
            <button
              type="button"
              onClick={() => setCelebrationTarget(null)}
              className="cursor-pointer rounded-xl border border-[#E7BDBB] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#7A2722]"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* Segmented Sub-tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E8E2D6] bg-[#F2EEE6] p-1">
        <button
          id="tab-recommended-matches"
          type="button"
          onClick={() => setSubTab('recommended')}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-bold transition-all ${
            subTab === 'recommended'
              ? 'bg-white text-[#1A1D24] shadow-xs'
              : 'text-[#58606E] hover:text-[#1A1D24]'
          }`}
        >
          <Sparkles className="h-4 w-4 text-[#E5483F]" />
          추천 매칭
          <span className="font-mono-num text-[11.5px] text-[#8A919E]">{recommended.length}</span>
        </button>

        <button
          id="tab-mutual-matches"
          type="button"
          onClick={() => setSubTab('mutual')}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-bold transition-all ${
            subTab === 'mutual'
              ? 'bg-white text-[#1A1D24] shadow-xs'
              : 'text-[#58606E] hover:text-[#1A1D24]'
          }`}
        >
          <Heart className="h-4 w-4 text-[#E5483F]" />
          성사함
          <span className="font-mono-num rounded-full bg-[#FDF0EE] px-2 py-0.2 text-[11.5px] text-[#E5483F]">
            {mutuals.length}
          </span>
        </button>
      </div>

      {errorMsg && (
        <p className="rounded-xl bg-[#FDF0EE] px-3.5 py-2.5 text-[12.5px] font-medium text-[#B82D25]">
          {errorMsg}
        </p>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-2 py-14 text-[#58606E]">
          <Loader2 className="h-6 w-6 animate-spin text-[#E5483F]" />
          <p className="text-[13px] font-semibold">상호 일치율 계산 중...</p>
        </div>
      ) : subTab === 'recommended' ? (
        recommended.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-5 py-10 text-center">
            <UserCircle2 className="h-10 w-10 text-[#B7B0A2]" />
            <p className="mt-3 text-[15px] font-bold text-[#1A1D24]">
              현재 추천할 새로운 프로필이 없어요
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#58606E]">
              선호 성별·이상형 범위를 넓히거나, 잠시 뒤 새 참여자를 확인해 보세요.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={onEditProfile}
                className="cursor-pointer rounded-xl border border-[#DDD6C8] bg-white px-4 py-2 text-[12.5px] font-bold text-[#1A1D24]"
              >
                이상형 조건 수정
              </button>
              {!isSupabaseConfigured && (
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1A1D24] px-4 py-2 text-[12.5px] font-bold text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  데모 추천 초기화
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {recommended.map((item) => {
              const { profile, match_score } = item;
              const sp = getSpeciesById(profile.pokemon_id);
              const subMeta = SUBCLUSTER_META[profile.sub_cluster];
              const isSending = likingId === profile.id;

              return (
                <article key={profile.id} className="surface-card overflow-hidden p-4">
                  <div className="flex items-start gap-3.5">
                    {/* Official Pokemon Artwork ONLY (Zero user face photos) */}
                    <div className="flex h-22 w-22 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#EDE7DC] bg-[#FAF8F4] p-2">
                      {sp && (
                        <img
                          src={sp.artworkUrl}
                          alt={profile.pokemon_name}
                          width={74}
                          height={74}
                          className="h-18 w-18 object-contain"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <h3 className="text-[16.5px] font-extrabold text-[#1A1D24]">
                              {profile.nickname}
                            </h3>
                            <span className="font-mono-num text-[12.5px] font-semibold text-[#58606E]">
                              {profile.age}세
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12.5px] font-bold text-[#E5483F]">
                            {profile.pokemon_name} 닮은꼴 ({profile.pokemon_sync_rate}%)
                          </p>
                        </div>

                        <div className="shrink-0 rounded-xl bg-[#EAF6F0] px-2.5 py-1 text-right">
                          <p className="text-[9.5px] font-bold text-[#176944]">상호 일치율</p>
                          <p className="font-mono-num text-[15px] font-extrabold leading-tight text-[#1E8759]">
                            {match_score}%
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F4F1EA] px-2 py-0.5 text-[11px] font-semibold text-[#58606E]">
                          <MapPin className="h-3 w-3" />
                          {profile.region}
                        </span>
                        <span className="rounded-full bg-[#F4F1EA] px-2 py-0.5 text-[11px] font-semibold text-[#58606E]">
                          {formatBucketShortLabel(profile.physique_bucket)}
                        </span>
                        <span
                          style={{ backgroundColor: subMeta.badgeBg, color: subMeta.badgeText }}
                          className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                        >
                          {subMeta.shortLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {profile.bio && (
                    <p className="mt-3 rounded-xl bg-[#FAF8F4] px-3 py-2.5 text-[13px] leading-relaxed text-[#333842]">
                      “{profile.bio}”
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => handleLike(profile)}
                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E5483F] py-3 text-[13.5px] font-bold text-white transition-all hover:bg-[#CE3B32] active:scale-[0.99] disabled:opacity-65"
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Heart className="h-4 w-4 fill-white" />
                    )}
                    하트 보내기
                  </button>
                </article>
              );
            })}
          </div>
        )
      ) : mutuals.length === 0 ? (
        <div className="surface-card flex flex-col items-center px-5 py-10 text-center">
          <Heart className="h-10 w-10 text-[#DFC4BE]" />
          <p className="mt-3 text-[15px] font-bold text-[#1A1D24]">
            아직 성사된 포켓팅이 없어요
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#58606E]">
            추천 매칭에서 마음에 드는 포켓몬 카드에 하트를 보내보세요.
            <br />
            서로 하트가 이어지면 이곳에서 연락처가 안전하게 열립니다.
          </p>
          <button
            type="button"
            onClick={() => setSubTab('recommended')}
            className="mt-4 cursor-pointer rounded-xl bg-[#E5483F] px-4 py-2.5 text-[13px] font-bold text-white"
          >
            추천 매칭 보러가기
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {mutuals.map((m) => {
            const sp = getSpeciesById(m.profile.pokemon_id);
            const isCopied = copiedId === m.profile.id;
            const contactLabel =
              m.contact_type === 'openkakao' ? '오픈카카오톡' : '인스타그램';

            return (
              <article
                key={m.profile.id}
                className="surface-card overflow-hidden border-[#E5C9C7] p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl border border-[#EDE7DC] bg-[#FAF8F4] p-1.5">
                    {sp && (
                      <img
                        src={sp.artworkUrl}
                        alt={m.profile.pokemon_name}
                        width={62}
                        height={62}
                        className="h-15 w-15 object-contain"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-[16px] font-extrabold text-[#1A1D24]">
                        {m.profile.nickname} · {m.profile.age}세
                      </h3>
                      <span className="font-mono-num shrink-0 rounded-full bg-[#EAF6F0] px-2.5 py-0.5 text-[11.5px] font-bold text-[#1E8759]">
                        {m.match_score}% 성사
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] font-bold text-[#E5483F]">
                      {m.profile.pokemon_name} · {formatBucketShortLabel(m.profile.physique_bucket)}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#58606E]">{m.profile.region}</p>
                  </div>
                </div>

                {m.profile.bio && (
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#58606E]">
                    “{m.profile.bio}”
                  </p>
                )}

                {/* Unlocked Private Contact with One-Click Copy */}
                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#CBE7D8] bg-[#EAF6F0] px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-bold text-[#176944]">
                      해제된 {contactLabel}
                    </p>
                    <p className="font-mono-num mt-0.5 truncate text-[13px] font-bold text-[#1A1D24]">
                      {m.contact_value}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyContact(m.profile.id, m.contact_value)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#1A1D24] px-3 py-2 text-[12px] font-bold text-white hover:bg-[#313643]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#58D69B]" />
                        복사됨
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        복사
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Footer quick action */}
      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={onRetestPokemon}
          className="cursor-pointer text-[12px] font-semibold text-[#8A919E] underline-offset-4 hover:text-[#1A1D24] hover:underline"
        >
          닮은 포켓몬 다시 분석하기
        </button>
      </div>
    </div>
  );
}
