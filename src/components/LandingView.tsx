import { ArrowRight, Heart, Lock, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { ROSTER } from '../data/roster';

interface LandingViewProps {
  isDemoMode: boolean;
  isSignedIn: boolean;
  hasProfile: boolean;
  onStartTest: () => void;
  onOpenDating: () => void;
}

const SHOWCASE_SLUGS = ['pikachu', 'lucario', 'gardevoir', 'sylveon'] as const;

export function LandingView({
  isDemoMode,
  isSignedIn,
  hasProfile,
  onStartTest,
  onOpenDating,
}: LandingViewProps) {
  const allSpecies = Object.values(ROSTER.species);
  const showcasePokemon = SHOWCASE_SLUGS.map(
    (slug) => allSpecies.find((sp) => sp.slug === slug) ?? allSpecies[0]
  );

  return (
    <div className="animate-fade-up flex flex-col gap-5 px-5 pb-10 pt-5">
      {/* Privacy Guarantee Strip */}
      <div
        id="privacy-guarantee-badge"
        className="flex items-center gap-2.5 rounded-2xl border border-[#CBE7D8] bg-[#EAF6F0] px-3.5 py-2.5 text-[#176944]"
      >
        <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-[#1E8759]" />
        <p className="text-[12.5px] font-semibold leading-snug">
          얼굴 사진 100% 브라우저 메모리 전용 분석 · 서버/DB 전송 및 저장 0건
        </p>
      </div>

      {/* Main Hero */}
      <section className="surface-card overflow-hidden p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono-num text-[11px] font-semibold tracking-wider text-[#8A919E]">
            POKETING · 15 PHYSIQUE × 64 DEX
          </span>
          <span className="rounded-full bg-[#F4F1EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#58606E]">
            {ROSTER.totalSpecies}종 공식 도감
          </span>
        </div>

        <h1 className="mt-3 text-[26px] font-extrabold leading-[1.28] tracking-[-0.03em] text-[#1A1D24]">
          내 체격과 얼굴선으로 찾는
          <br />
          닮은 포켓몬 &amp; 블라인드 소개팅
        </h1>

        <p className="mt-2.5 text-[14px] leading-relaxed text-[#58606E]">
          15개 체격 타입별 64종 고정 도감에서 478개 랜드마크 기반 10차원 유사도로
          나만의 포켓몬을 찾고, 사진 공개 없이 이상형과 매칭해 보세요.
        </p>

        {/* Collectible Pokemon Fan Showcase */}
        <div className="mt-5 grid grid-cols-4 gap-2">
          {showcasePokemon.map((sp, idx) => (
            <div
              key={sp.id}
              className="flex flex-col items-center rounded-2xl border border-[#EDE7DC] bg-[#FAF8F4] px-1.5 py-2.5"
            >
              <img
                src={sp.artworkUrl}
                alt={sp.koName}
                width={68}
                height={68}
                loading="eager"
                className={`h-16 w-16 object-contain drop-shadow-sm ${
                  idx % 2 === 0 ? 'animate-gentle-float' : ''
                }`}
              />
              <span className="mt-1.5 text-[11.5px] font-bold text-[#1A1D24]">
                {sp.koName}
              </span>
              <span className="font-mono-num text-[10px] font-medium text-[#8A919E]">
                #{String(sp.id).padStart(3, '0')}
              </span>
            </div>
          ))}
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            id="btn-start-analysis"
            type="button"
            onClick={onStartTest}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E5483F] px-5 py-4 text-[15.5px] font-bold text-white shadow-sm transition-all hover:bg-[#CE3B32] active:scale-[0.99]"
          >
            <Sparkles className="h-4.5 w-4.5" />
            내 닮은 포켓몬 찾기
            <ArrowRight className="h-4.5 w-4.5" />
          </button>

          <button
            id="btn-open-dating"
            type="button"
            onClick={onOpenDating}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#DDD6C8] bg-white px-5 py-3.5 text-[14.5px] font-bold text-[#1A1D24] transition-colors hover:bg-[#F7F4EE] active:scale-[0.99]"
          >
            {isSignedIn && hasProfile ? (
              <>
                <Heart className="h-4.5 w-4.5 text-[#E5483F]" />
                내 포켓팅 매칭 보기
              </>
            ) : (
              <>
                <UserCheck className="h-4.5 w-4.5 text-[#58606E]" />
                로그인 / 내 매칭 보기
              </>
            )}
          </button>
        </div>
      </section>

      {/* How Poketing Works */}
      <section className="surface-card p-5">
        <h2 className="text-[14px] font-bold text-[#1A1D24]">포켓팅은 이렇게 달라요</h2>
        <div className="mt-3.5 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FDF0EE] text-[12px] font-bold text-[#E5483F]">
              01
            </span>
            <div>
              <p className="text-[13.5px] font-bold text-[#1A1D24]">
                15체격 × 64종 몬테카를로 균등 도감
              </p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#58606E]">
                키·실루엣 체격 게이트로 64종 후보를 확정한 뒤, 특정 포켓몬 쏠림 없이
                균등 보정된 10차원 거리·코사인 유사도로 정밀 매핑합니다.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EAF6F0] text-[12px] font-bold text-[#1E8759]">
              02
            </span>
            <div>
              <p className="text-[13.5px] font-bold text-[#1A1D24]">
                100% 온디바이스 추론 &amp; 즉시 메모리 해제
              </p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#58606E]">
                외부 유료 AI API 없이 브라우저 내 MediaPipe 478 랜드마크로 분석하며,
                완료 즉시 <code className="font-mono-num text-[11.5px]">URL.revokeObjectURL()</code>로
                사진 메모리를 즉시 삭제합니다.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FEF6E8] text-[12px] font-bold text-[#C97A12]">
              03
            </span>
            <div>
              <p className="text-[13.5px] font-bold text-[#1A1D24]">
                상호 하트 성사 시에만 열리는 연락처
              </p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#58606E]">
                얼굴 사진 없이 포켓몬 카드와 체격·인상 일치율로 매칭하며, 서로 하트를
                보냈을 때만 오픈카톡/인스타 ID가 안전하게 해제됩니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {isDemoMode && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#EAE4D9] bg-white/80 px-4 py-3 text-[12px] leading-relaxed text-[#58606E]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#8A919E]" />
          <p>
            현재 <strong className="text-[#1A1D24]">데모 모드</strong>로 실행 중입니다.
            Supabase 환경변수가 없어도 1단계 포켓몬 분석·PNG 카드 저장과 2단계 로컬 목업
            소개팅 매칭의 모든 기능을 바로 체험할 수 있습니다.
          </p>
        </div>
      )}
    </div>
  );
}
