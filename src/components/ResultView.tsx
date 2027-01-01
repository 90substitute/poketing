import {
  Check,
  Download,
  Heart,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { POKEMON_TYPE_META, SUBCLUSTER_META } from '../data/roster';
import type { MatchAnalysisResult } from '../types/poketing';
import { downloadResultCardPng } from '../utils/shareCard';
import { RadarChart } from './RadarChart';

interface ResultViewProps {
  result: MatchAnalysisResult;
  onRetest: () => void;
  onJoinPoketing: () => void;
}

export function ResultView({ result, onRetest, onJoinPoketing }: ResultViewProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const {
    topMatch,
    physique,
    impressionSummary,
    radarAxes,
    rationaleSentences,
    subCharms,
    compatiblePokemon,
  } = result;
  const sp = topMatch.species;
  const subMeta = SUBCLUSTER_META[sp.subCluster];

  const handleSavePng = async () => {
    setIsExporting(true);
    setExportError(null);
    setExportSuccess(false);
    try {
      await downloadResultCardPng(result);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2600);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'PNG 저장 중 문제가 발생했습니다.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5 px-5 pb-12 pt-4">
      {/* Privacy confirmation mini bar */}
      <div className="flex items-center justify-between text-[12px] text-[#58606E]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E8759]">
          <ShieldCheck className="h-4 w-4" />
          {result.isDemoVector
            ? '샘플 얼굴 벡터 체험 결과'
            : `사진 ${result.photoCount}장 분석 완료 · 메모리 즉시 해제됨`}
        </span>
        <button
          type="button"
          onClick={onRetest}
          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#58606E] hover:text-[#1A1D24]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          다시 분석
        </button>
      </div>

      {/* Main SNS Shareable Pokedex Result Card */}
      <article id="result-pokedex-card" className="surface-card overflow-hidden">
        {/* Pokedex Vermilion Top Band */}
        <div className="flex items-center justify-between bg-[#E5483F] px-5 py-3 text-white">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-white/95" />
            <span className="font-display text-[13px] font-extrabold tracking-wide">
              POKETING DEX RESULT
            </span>
          </div>
          <span className="font-mono-num text-[12.5px] font-bold text-white/95">
            No.{String(sp.id).padStart(4, '0')}
          </span>
        </div>

        <div className="p-5">
          {/* Physique Badge + Intuitive Facial Impression Summary Badge + Sync Rate */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col items-start gap-1.5">
              <span className="inline-flex items-center rounded-full border border-[#E5DFD2] bg-[#FAF8F4] px-3 py-1 text-[12px] font-bold text-[#333842]">
                {physique.shortLabel}
              </span>
              <span
                id="result-impression-badge"
                className="inline-flex items-center gap-1 rounded-full bg-[#FDF0EE] px-3 py-1 text-[12px] font-bold text-[#C5332B]"
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                {impressionSummary.summaryBadge}
              </span>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[11px] font-semibold text-[#8A919E]">닮은꼴 싱크로율</p>
              <p className="font-display font-mono-num text-[32px] font-extrabold leading-none text-[#E5483F]">
                {topMatch.syncRate}%
              </p>
            </div>
          </div>

          {/* Official Artwork Stage */}
          <div className="relative mt-3 flex flex-col items-center justify-center rounded-2xl border border-[#EFE9DE] bg-[#FAF8F4] px-4 py-6">
            <img
              src={sp.artworkUrl}
              alt={sp.koName}
              width={216}
              height={216}
              className="animate-gentle-float h-52 w-52 object-contain drop-shadow-md"
            />
          </div>

          {/* Name & Type Badges */}
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-[#1A1D24]">
                {sp.koName}
              </h1>
              <span className="font-display text-[14px] font-semibold text-[#8A919E]">
                {sp.enName}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {sp.types.map((t) => {
                const meta = POKEMON_TYPE_META[t] || {
                  ko: t,
                  bg: '#F0EFEA',
                  text: '#58606E',
                };
                return (
                  <span
                    key={t}
                    style={{ backgroundColor: meta.bg, color: meta.text }}
                    className="rounded-full px-2.5 py-0.5 text-[11.5px] font-bold"
                  >
                    {meta.ko}
                  </span>
                );
              })}
              <span
                style={{ backgroundColor: subMeta.badgeBg, color: subMeta.badgeText }}
                className="rounded-full px-2.5 py-0.5 text-[11.5px] font-bold"
              >
                {subMeta.label}
              </span>
            </div>
          </div>

          {/* 5-Axis SVG Radar Chart */}
          <div className="mt-5 rounded-2xl border border-[#EFE9DE] bg-[#FAF8F4] px-3 py-4">
            <p className="text-center text-[11.5px] font-bold text-[#58606E]">
              5축 얼굴·분위기 밸런스
            </p>
            <div className="mt-1">
              <RadarChart axes={radarAxes} size={236} />
            </div>
          </div>

          {/* Auto-generated 2-Sentence Korean Analysis */}
          <div className="mt-4 rounded-2xl border border-[#EFE9DE] bg-[#FAF8F4] p-4">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#E5483F]">
              <Sparkles className="h-3.5 w-3.5" />
              10차원 수학적 인상 리포트
            </div>
            <p className="mt-2 text-[13.5px] leading-[1.65] text-[#1A1D24]">
              {rationaleSentences[0]}
            </p>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-[#58606E]">
              {rationaleSentences[1]}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {result.topReasonAxes.map((ax) => (
                <span
                  key={ax.key}
                  className="rounded-lg bg-white px-2 py-1 text-[11px] font-semibold text-[#58606E] ring-1 ring-[#E8E2D6]"
                >
                  핵심 일치축 · {ax.label} (z={ax.zValue >= 0 ? `+${ax.zValue}` : ax.zValue})
                </span>
              ))}
            </div>
          </div>

          {/* Save PNG Share Card Button */}
          <div className="mt-4">
            <button
              id="btn-save-png-card"
              type="button"
              disabled={isExporting}
              onClick={handleSavePng}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#1A1D24] bg-[#1A1D24] px-4 py-3.5 text-[14px] font-bold text-white transition-all hover:bg-[#2E3340] disabled:opacity-65"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  SNS 공유용 PNG 카드 생성 중...
                </>
              ) : exportSuccess ? (
                <>
                  <Check className="h-4.5 w-4.5 text-[#58D69B]" />
                  PNG 결과 카드가 저장되었어요!
                </>
              ) : (
                <>
                  <Download className="h-4.5 w-4.5" />
                  결과 카드 PNG 저장하기
                </>
              )}
            </button>
            {exportError && (
              <p className="mt-1.5 text-center text-[12px] text-[#C5332B]">{exportError}</p>
            )}
          </div>
        </div>
      </article>

      {/* Sub-Charms (Rank 2 & 3 inside the same 64-species bucket) */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[14.5px] font-bold text-[#1A1D24]">
            같은 체격 64종 내 서브 매력
          </h2>
          <span className="font-mono-num text-[11px] font-semibold text-[#8A919E]">
            RANK #2 · #3
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {subCharms.map((item) => (
            <div
              key={item.species.id}
              className="flex items-center gap-2.5 rounded-2xl border border-[#EDE7DC] bg-[#FAF8F4] p-3"
            >
              <img
                src={item.species.artworkUrl}
                alt={item.species.koName}
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <span className="font-mono-num text-[10.5px] font-bold text-[#8A919E]">
                  #{item.rank} · {item.syncRate}%
                </span>
                <p className="truncate text-[14px] font-bold text-[#1A1D24]">
                  {item.species.koName}
                </p>
                <p className="truncate text-[11px] text-[#58606E]">
                  {SUBCLUSTER_META[item.species.subCluster].shortLabel}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Poketing Recommended Compatible Pokemon (3 species) */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[14.5px] font-bold text-[#1A1D24]">
            포켓팅 추천 상성 3종
          </h2>
          <span className="text-[11.5px] font-semibold text-[#E5483F]">이상형 케미</span>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          {compatiblePokemon.map((rec) => (
            <div
              key={rec.species.id}
              className="flex items-center gap-3 rounded-2xl border border-[#EDE7DC] bg-[#FAF8F4] p-3"
            >
              <img
                src={rec.species.artworkUrl}
                alt={rec.species.koName}
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 object-contain"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-bold text-[#1A1D24]">{rec.species.koName}</p>
                  <span className="rounded-full bg-[#FDF0EE] px-2 py-0.5 text-[10.5px] font-bold text-[#C5332B]">
                    {rec.chemistryLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] leading-snug text-[#58606E]">{rec.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Primary Dating CTA */}
      <button
        id="btn-join-poketing"
        type="button"
        onClick={onJoinPoketing}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E5483F] px-5 py-4 text-[15.5px] font-bold text-white shadow-md transition-all hover:bg-[#CE3B32] active:scale-[0.99]"
      >
        <Heart className="h-5 w-5 fill-white" />
        이 포켓몬으로 포켓팅 참여하기
      </button>
    </div>
  );
}
