import { useEffect, useMemo, useState } from 'react';
import { POKEMON_TYPE_META, ROSTER } from '../data/roster';
import type { PokemonSpecies } from '../types/poketing';

type MockupTheme = 'paper' | 'y2k' | 'night';
type MockupScreen = 'landing' | 'result' | 'matching';
type ImageMode = 'pixel' | 'framed';

interface SampleSpecimen {
  slug: string;
  species: PokemonSpecies;
  physiqueLabel: string;
  syncRate: number;
  stats: Array<{ label: string; value: number }>;
  drySummary: string;
  matchPersona: {
    nickname: string;
    age: number;
    region: string;
    mutualRate: number;
    bio: string;
  };
}

const SAMPLE_CONFIGS = [
  {
    slug: 'lucario',
    physiqueLabel: '표준 × 슬림탄탄',
    syncRate: 91,
    stats: [
      { label: '눈매', value: 88 },
      { label: '윤곽', value: 82 },
      { label: '무드', value: 91 },
    ],
    drySummary: '각진 카리스마형 · 샤프 눈매. 말수는 적어도 인상은 확실한 편.',
    matchPersona: {
      nickname: '도현',
      age: 28,
      region: '서울',
      mutualRate: 94,
      bio: '성수동 조용한 카페랑 한강 러닝 좋아함. 첫인상은 차가워도 말 걸면 잘 웃음.',
    },
  },
  {
    slug: 'pikachu',
    physiqueLabel: '아담 × 표준밸런스',
    syncRate: 93,
    stats: [
      { label: '눈매', value: 92 },
      { label: '윤곽', value: 78 },
      { label: '무드', value: 95 },
    ],
    drySummary: '둥근 동안형 · 강아지 눈매. 어색한 첫 자리도 금방 푸는 타입.',
    matchPersona: {
      nickname: '재윤',
      age: 25,
      region: '대전',
      mutualRate: 89,
      bio: '보드게임이랑 방탈출 좋아함. 맛집 지도 저장해 둔 곳만 120개 넘음.',
    },
  },
  {
    slug: 'meowscarada',
    physiqueLabel: '표준 × 슬림탄탄',
    syncRate: 90,
    stats: [
      { label: '눈매', value: 94 },
      { label: '윤곽', value: 86 },
      { label: '무드', value: 88 },
    ],
    drySummary: '샤프 V라인 · 고양이 눈매. 도도해 보여도 친해지면 장난기 많음.',
    matchPersona: {
      nickname: '지우',
      age: 27,
      region: '서울',
      mutualRate: 92,
      bio: '필라테스 끝나고 아아 마시는 루틴. 전시회나 LP바 같이 갈 사람 찾는 중.',
    },
  },
  {
    slug: 'snorlax',
    physiqueLabel: '장신 × 포근듬직',
    syncRate: 89,
    stats: [
      { label: '눈매', value: 76 },
      { label: '윤곽', value: 84 },
      { label: '무드', value: 94 },
    ],
    drySummary: '둥근 포근형 · 반달 눈매. 같이 있으면 이유 없이 마음이 편해짐.',
    matchPersona: {
      nickname: '성민',
      age: 30,
      region: '서울',
      mutualRate: 91,
      bio: '주말 핸드드립 커피랑 낮잠이 행복. 느긋하게 오래 볼 사람 선호.',
    },
  },
] as const;

// =============================================================================
// Custom 12x12 / 16x16 Crisp Pixel SVG Icons (ZERO lucide-react, ZERO emojis)
// =============================================================================
function PixelPokeballIcon({
  size = 16,
  topColor = '#D9383A',
  inkColor = '#1A1A1A',
  bodyColor = '#FAF9F4',
}: {
  size?: number;
  topColor?: string;
  inkColor?: string;
  bodyColor?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Outer border */}
      <rect x="5" y="1" width="6" height="1" fill={inkColor} />
      <rect x="3" y="2" width="2" height="1" fill={inkColor} />
      <rect x="11" y="2" width="2" height="1" fill={inkColor} />
      <rect x="2" y="3" width="1" height="2" fill={inkColor} />
      <rect x="13" y="3" width="1" height="2" fill={inkColor} />
      <rect x="1" y="5" width="1" height="6" fill={inkColor} />
      <rect x="14" y="5" width="1" height="6" fill={inkColor} />
      <rect x="2" y="11" width="1" height="2" fill={inkColor} />
      <rect x="13" y="11" width="1" height="2" fill={inkColor} />
      <rect x="3" y="13" width="2" height="1" fill={inkColor} />
      <rect x="11" y="13" width="2" height="1" fill={inkColor} />
      <rect x="5" y="14" width="6" height="1" fill={inkColor} />

      {/* Top red half */}
      <rect x="5" y="2" width="6" height="1" fill={topColor} />
      <rect x="3" y="3" width="10" height="2" fill={topColor} />
      <rect x="2" y="5" width="12" height="2" fill={topColor} />

      {/* Bottom white half */}
      <rect x="2" y="9" width="12" height="2" fill={bodyColor} />
      <rect x="3" y="11" width="10" height="2" fill={bodyColor} />
      <rect x="5" y="13" width="6" height="1" fill={bodyColor} />

      {/* Center band & button */}
      <rect x="2" y="7" width="12" height="2" fill={inkColor} />
      <rect x="6" y="6" width="4" height="4" fill={inkColor} />
      <rect x="7" y="7" width="2" height="2" fill={bodyColor} />
    </svg>
  );
}

function PixelHeartIcon({ size = 12, color = '#D9383A' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="2" width="3" height="1" fill={color} />
      <rect x="7" y="2" width="3" height="1" fill={color} />
      <rect x="1" y="3" width="5" height="2" fill={color} />
      <rect x="6" y="3" width="5" height="2" fill={color} />
      <rect x="1" y="5" width="10" height="2" fill={color} />
      <rect x="2" y="7" width="8" height="1" fill={color} />
      <rect x="3" y="8" width="6" height="1" fill={color} />
      <rect x="4" y="9" width="4" height="1" fill={color} />
      <rect x="5" y="10" width="2" height="1" fill={color} />
    </svg>
  );
}

function PixelSaveIcon({ size = 12, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="1" y="1" width="9" height="1" fill={color} />
      <rect x="1" y="2" width="1" height="9" fill={color} />
      <rect x="10" y="2" width="1" height="9" fill={color} />
      <rect x="1" y="10" width="10" height="1" fill={color} />
      <rect x="3" y="2" width="5" height="3" fill={color} />
      <rect x="3" y="7" width="6" height="3" fill={color} />
      <rect x="4" y="8" width="4" height="1" fill="#FFFFFF" />
    </svg>
  );
}

function PixelLockIcon({ size = 12, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="4" y="1" width="4" height="1" fill={color} />
      <rect x="3" y="2" width="1" height="3" fill={color} />
      <rect x="8" y="2" width="1" height="3" fill={color} />
      <rect x="2" y="5" width="8" height="6" fill={color} />
      <rect x="5" y="7" width="2" height="2" fill="#FFFFFF" />
    </svg>
  );
}

function PixelWindowControl({ kind }: { kind: 'min' | 'max' | 'close' }) {
  return (
    <span className="y2k-btn inline-flex h-[18px] w-[18px] items-center justify-center bg-[#DCE2EA] text-[#1A1A1A]">
      <svg width={10} height={10} viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
        {kind === 'min' && <rect x="2" y="7" width="6" height="1" fill="#1A1A1A" />}
        {kind === 'max' && (
          <>
            <rect x="1" y="1" width="8" height="2" fill="#1A1A1A" />
            <rect x="1" y="3" width="1" height="6" fill="#1A1A1A" />
            <rect x="8" y="3" width="1" height="6" fill="#1A1A1A" />
            <rect x="1" y="8" width="8" height="1" fill="#1A1A1A" />
          </>
        )}
        {kind === 'close' && (
          <>
            <rect x="2" y="2" width="1" height="1" fill="#1A1A1A" />
            <rect x="3" y="3" width="1" height="1" fill="#1A1A1A" />
            <rect x="4" y="4" width="2" height="2" fill="#1A1A1A" />
            <rect x="6" y="6" width="1" height="1" fill="#1A1A1A" />
            <rect x="7" y="7" width="1" height="1" fill="#1A1A1A" />
            <rect x="7" y="2" width="1" height="1" fill="#1A1A1A" />
            <rect x="6" y="3" width="1" height="1" fill="#1A1A1A" />
            <rect x="3" y="6" width="1" height="1" fill="#1A1A1A" />
            <rect x="2" y="7" width="1" height="1" fill="#1A1A1A" />
          </>
        )}
      </svg>
    </span>
  );
}

// =============================================================================
// 64x64 Offscreen Canvas Pixelation Filter (Gen 1 ~ Gen 9 Visual Unification)
// =============================================================================
const pixelSpriteCache = new Map<string, string>();
const pixelSpriteInFlight = new Map<string, Promise<string>>();

async function pixelateArtworkTo64(url: string): Promise<string> {
  const cached = pixelSpriteCache.get(url);
  if (cached) return cached;

  const existingPromise = pixelSpriteInFlight.get(url);
  if (existingPromise) return existingPromise;

  const job = (async () => {
    const res = await fetch(url, { mode: 'cors', cache: 'force-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();

    const SIZE = 64;
    const INNER = 60;
    const PAD = 2;

    let srcWidth = 1;
    let srcHeight = 1;
    let bitmap: ImageBitmap | null = null;
    let imgEl: HTMLImageElement | null = null;
    let objectUrl: string | null = null;

    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(blob);
      srcWidth = bitmap.width;
      srcHeight = bitmap.height;
    } else {
      objectUrl = URL.createObjectURL(blob);
      imgEl = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Image decode failed'));
        img.src = objectUrl!;
      });
      srcWidth = imgEl.naturalWidth || imgEl.width;
      srcHeight = imgEl.naturalHeight || imgEl.height;
    }

    const scale = Math.min(INNER / Math.max(1, srcWidth), INNER / Math.max(1, srcHeight));
    const dw = Math.max(1, Math.round(srcWidth * scale));
    const dh = Math.max(1, Math.round(srcHeight * scale));
    const dx = PAD + Math.floor((INNER - dw) / 2);
    const dy = PAD + Math.floor((INNER - dh) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    try {
      if (!ctx) return url;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';

      if (bitmap) {
        ctx.drawImage(bitmap, dx, dy, dw, dh);
      } else if (imgEl) {
        ctx.drawImage(imgEl, dx, dy, dw, dh);
      }

      // Quantize to crisp 15-bit GBA-like palette & hard alpha silhouette
      const imgData = ctx.getImageData(0, 0, SIZE, SIZE);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 115) {
          d[i + 3] = 0;
        } else {
          d[i] = Math.min(255, Math.round(d[i] / 16) * 16);
          d[i + 1] = Math.min(255, Math.round(d[i + 1] / 16) * 16);
          d[i + 2] = Math.min(255, Math.round(d[i + 2] / 16) * 16);
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);

      const dataUrl = canvas.toDataURL('image/png');
      pixelSpriteCache.set(url, dataUrl);
      return dataUrl;
    } finally {
      bitmap?.close();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      canvas.width = 0;
      canvas.height = 0;
    }
  })();

  pixelSpriteInFlight.set(url, job);
  try {
    return await job;
  } finally {
    pixelSpriteInFlight.delete(url);
  }
}

function PokemonPixelSprite({
  species,
  mode,
  size = 152,
  altPrefix = '',
}: {
  species: PokemonSpecies;
  mode: ImageMode;
  size?: number;
  altPrefix?: string;
}) {
  const [loadedMap, setLoadedMap] = useState<Record<string, string>>({});
  const cachedOrLoaded =
    pixelSpriteCache.get(species.artworkUrl) ?? loadedMap[species.artworkUrl] ?? null;

  useEffect(() => {
    if (mode !== 'pixel') return;
    if (pixelSpriteCache.has(species.artworkUrl)) return;
    let active = true;
    void pixelateArtworkTo64(species.artworkUrl)
      .then((resUrl) => {
        if (active) {
          setLoadedMap((prev) => ({ ...prev, [species.artworkUrl]: resUrl }));
        }
      })
      .catch(() => {
        if (active) {
          setLoadedMap((prev) => ({ ...prev, [species.artworkUrl]: species.artworkUrl }));
        }
      });
    return () => {
      active = false;
    };
  }, [species.artworkUrl, mode]);

  const src = mode === 'pixel' ? (cachedOrLoaded ?? species.artworkUrl) : species.artworkUrl;

  return (
    <img
      src={src}
      alt={`${altPrefix}${species.koName}`}
      width={size}
      height={size}
      className={`block object-contain select-none ${mode === 'pixel' ? 'pixelated-img' : ''}`}
      style={{ width: size, height: size }}
    />
  );
}

function formatDexNo(id: number): string {
  return `NO.${String(id).padStart(3, '0')}`;
}

function getKoreanTypes(species: PokemonSpecies): string {
  return species.types.map((t) => POKEMON_TYPE_META[t]?.ko ?? t).join(' / ');
}

function hasBatchim(word: string): boolean {
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return false;
  return (last - 0xac00) % 28 !== 0;
}

// =============================================================================
// 8-Bit Segmented Stat Bar (Replaces complex radar chart)
// =============================================================================
function PixelStatBar({
  label,
  value,
  fillColor,
  emptyColor,
  borderColor,
  textColor,
  labelColor,
}: {
  label: string;
  value: number;
  fillColor: string;
  emptyColor: string;
  borderColor: string;
  textColor: string;
  labelColor: string;
}) {
  const segments = 10;
  const filled = Math.max(1, Math.min(segments, Math.round(value / 10)));

  return (
    <div className="flex items-center gap-3">
      <span className="font-pixel w-10 shrink-0 text-[12px] font-bold" style={{ color: labelColor }}>
        {label}
      </span>
      <div className="flex flex-1 gap-[3px]" aria-label={`${label} ${value}점`}>
        {Array.from({ length: segments }).map((_, idx) => (
          <span
            key={idx}
            className="h-[10px] flex-1"
            style={{
              backgroundColor: idx < filled ? fillColor : emptyColor,
              border: `1px solid ${borderColor}`,
            }}
          />
        ))}
      </div>
      <span
        className="font-pixel-mono w-7 shrink-0 text-right text-[12px] font-bold"
        style={{ color: textColor }}
      >
        {value}
      </span>
    </div>
  );
}

// =============================================================================
// THEME A: 포켓 페이퍼 (GBA Pocket × Indie Design Studio)
// Palette: BG #F2F1E8 | Card #FAF9F4 | Ink #1A1A1A | Sub #6B6A63 | Accent #D9383A
// =============================================================================
function ThemeAPaper({
  screen,
  imageMode,
  active,
  allSamples,
  liked,
  onSelectSpecimen,
  onNavigate,
  onToggleLike,
  onNextSpecimen,
}: {
  screen: MockupScreen;
  imageMode: ImageMode;
  active: SampleSpecimen;
  allSamples: SampleSpecimen[];
  liked: boolean;
  onSelectSpecimen: (index: number) => void;
  onNavigate: (next: MockupScreen) => void;
  onToggleLike: () => void;
  onNextSpecimen: () => void;
}) {
  return (
    <div
      id="mockup-canvas-paper"
      className="flex min-h-[680px] flex-col justify-between bg-[#F2F1E8] p-5 text-[#1A1A1A]"
    >
      {/* Top Masthead */}
      <header className="flex items-center justify-between border-b-2 border-[#1A1A1A] pb-3">
        <div className="flex items-center gap-2">
          <PixelPokeballIcon size={16} topColor="#D9383A" inkColor="#1A1A1A" bodyColor="#FAF9F4" />
          <span className="font-pixel text-[15px] font-bold tracking-tight">POKETING</span>
        </div>
        <span className="font-pixel-mono text-[11px] text-[#6B6A63]">DEX 15×64</span>
      </header>

      {/* Screen Content */}
      <div className="my-5 flex-1">
        {screen === 'landing' && (
          <div className="flex flex-col gap-5">
            <section className="border-2 border-[#1A1A1A] bg-[#FAF9F4] p-5 shadow-[3px_3px_0_#1A1A1A]">
              {/* Block 1: Headline + dry microcopy */}
              <p className="font-pixel-mono text-[11px] text-[#6B6A63]">EDITION 01 / PAPER</p>
              <h2 className="font-pixel mt-2 text-[22px] font-bold leading-[1.35] tracking-tight">
                얼굴은 숨기고
                <br />
                도감으로 만난다.
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[#6B6A63]">
                사진은 브라우저에서 분석 후 즉시 폐기.
              </p>

              {/* Block 2: 3-up real specimen strip */}
              <div className="mt-5 grid grid-cols-3 gap-2">
                {allSamples.slice(0, 3).map((item, idx) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onSelectSpecimen(idx)}
                    className="flex cursor-pointer flex-col items-center border-2 border-[#1A1A1A] bg-[#F2F1E8] px-1 py-2.5 transition-transform active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <PokemonPixelSprite species={item.species} mode={imageMode} size={64} />
                    <span className="font-pixel mt-1.5 text-[11px] font-bold text-[#1A1A1A]">
                      {item.species.koName}
                    </span>
                    <span className="font-pixel-mono text-[10px] text-[#6B6A63]">
                      {formatDexNo(item.species.id)}
                    </span>
                  </button>
                ))}
              </div>

              {/* Block 3: Two tactile buttons */}
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('result')}
                  className="font-pixel flex w-full cursor-pointer items-center justify-center gap-2 border-2 border-[#1A1A1A] bg-[#D9383A] py-3.5 text-[14px] font-bold text-[#FAF9F4] shadow-[3px_3px_0_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  <span>▶</span>
                  닮은 포켓몬 찾기
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('matching')}
                  className="font-pixel flex w-full cursor-pointer items-center justify-center border-2 border-[#1A1A1A] bg-[#FAF9F4] py-3 text-[13px] font-bold text-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  내 매칭 보기
                </button>
              </div>
            </section>

            <div className="flex items-center justify-between border-2 border-[#1A1A1A] bg-[#FAF9F4] px-4 py-3 text-[12px] text-[#6B6A63]">
              <span className="flex items-center gap-2 font-medium text-[#1A1A1A]">
                <PixelLockIcon size={12} color="#1A1A1A" />
                사진 서버 전송 0건
              </span>
              <span className="font-pixel-mono text-[11px]">ON-DEVICE</span>
            </div>
          </div>
        )}

        {screen === 'result' && (
          <section className="border-2 border-[#1A1A1A] bg-[#FAF9F4] p-5 shadow-[3px_3px_0_#1A1A1A]">
            {/* Block 1: Dex number + Physique meta */}
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-pixel text-[17px] font-bold">
                {formatDexNo(active.species.id)} · {active.species.koName}
              </h2>
              <span className="font-pixel-sm text-[11px] text-[#6B6A63]">
                {active.physiqueLabel}
              </span>
            </div>

            {/* Block 2: Square pixel specimen frame + Big Sync Rate */}
            <div className="mt-4 flex items-end gap-4">
              <div className="flex h-[168px] w-[168px] shrink-0 items-center justify-center border-2 border-[#1A1A1A] bg-[#F2F1E8] p-2">
                <PokemonPixelSprite species={active.species} mode={imageMode} size={144} />
              </div>
              <div className="flex flex-1 flex-col justify-between pb-1">
                <span className="font-pixel-sm text-[11px] text-[#6B6A63]">
                  {getKoreanTypes(active.species)}
                </span>
                <div className="mt-4">
                  <p className="font-pixel-sm text-[11px] text-[#6B6A63]">싱크로율</p>
                  <p className="font-pixel-mono mt-0.5 text-[40px] font-bold leading-none text-[#D9383A]">
                    {active.syncRate}%
                  </p>
                </div>
              </div>
            </div>

            {/* Block 3: 3-Row 8-Bit Stat Bars */}
            <div className="mt-5 space-y-2.5 border-y-2 border-[#1A1A1A] py-4">
              {active.stats.map((st) => (
                <PixelStatBar
                  key={st.label}
                  label={st.label}
                  value={st.value}
                  fillColor="#1A1A1A"
                  emptyColor="#F2F1E8"
                  borderColor="#1A1A1A"
                  textColor="#1A1A1A"
                  labelColor="#6B6A63"
                />
              ))}
            </div>

            {/* Block 4: 1-line summary + 2 action buttons */}
            <p className="mt-4 text-[13px] leading-relaxed text-[#1A1A1A]">{active.drySummary}</p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                className="font-pixel flex cursor-pointer items-center justify-center gap-1.5 border-2 border-[#1A1A1A] bg-[#FAF9F4] py-3 text-[13px] font-bold text-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <PixelSaveIcon size={12} color="#1A1A1A" />
                저장
              </button>
              <button
                type="button"
                onClick={() => onNavigate('matching')}
                className="font-pixel flex cursor-pointer items-center justify-center gap-1.5 border-2 border-[#1A1A1A] bg-[#D9383A] py-3 text-[13px] font-bold text-[#FAF9F4] shadow-[3px_3px_0_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <span>▶</span>
                포켓팅 참여
              </button>
            </div>
          </section>
        )}

        {screen === 'matching' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-pixel font-bold">오늘의 매칭</span>
              <span className="font-pixel-mono text-[#6B6A63]">
                성사함 02 · 상호 하트 시 연락처 공개
              </span>
            </div>

            <section className="border-2 border-[#1A1A1A] bg-[#FAF9F4] p-5 shadow-[3px_3px_0_#1A1A1A]">
              {/* Block 1: Nickname / Region + Mutual Rate */}
              <div className="flex items-baseline justify-between">
                <h2 className="font-pixel text-[18px] font-bold">
                  {active.matchPersona.nickname} · {active.matchPersona.age}
                </h2>
                <span className="font-pixel-mono text-[15px] font-bold text-[#D9383A]">
                  상호 {active.matchPersona.mutualRate}%
                </span>
              </div>

              {/* Block 2: Specimen + Physique */}
              <div className="mt-4 flex items-center gap-4 border-2 border-[#1A1A1A] bg-[#F2F1E8] p-3">
                <PokemonPixelSprite species={active.species} mode={imageMode} size={112} />
                <div className="space-y-1.5">
                  <p className="font-pixel-mono text-[11px] text-[#6B6A63]">
                    {formatDexNo(active.species.id)}
                  </p>
                  <p className="font-pixel text-[16px] font-bold">{active.species.koName}</p>
                  <p className="font-pixel-sm text-[11px] text-[#6B6A63]">
                    {active.physiqueLabel}
                  </p>
                  <p className="font-pixel-sm text-[11px] text-[#6B6A63]">
                    {active.matchPersona.region}
                  </p>
                </div>
              </div>

              {/* Block 3: Dry Bio */}
              <p className="mt-4 text-[13px] leading-relaxed text-[#1A1A1A]">
                “{active.matchPersona.bio}”
              </p>

              {/* Block 4: 2 tactile buttons */}
              <div className="mt-5 grid grid-cols-5 gap-3">
                <button
                  type="button"
                  onClick={onNextSpecimen}
                  className="font-pixel col-span-2 flex cursor-pointer items-center justify-center gap-1 border-2 border-[#1A1A1A] bg-[#FAF9F4] py-3 text-[13px] font-bold text-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  × 패스
                </button>
                <button
                  type="button"
                  onClick={onToggleLike}
                  className="font-pixel col-span-3 flex cursor-pointer items-center justify-center gap-2 border-2 border-[#1A1A1A] py-3 text-[13px] font-bold shadow-[3px_3px_0_#1A1A1A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                  style={{
                    backgroundColor: liked ? '#1A1A1A' : '#D9383A',
                    color: '#FAF9F4',
                  }}
                >
                  <PixelHeartIcon size={12} color={liked ? '#D9383A' : '#FAF9F4'} />
                  {liked ? '하트 전송됨' : '하트 보내기'}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between border-t border-[#1A1A1A]/25 pt-3 font-pixel-mono text-[10px] text-[#6B6A63]">
        <span>시안 A · 포켓 페이퍼</span>
        <span>390PX MOBILE</span>
      </footer>
    </div>
  );
}

// =============================================================================
// THEME B: Y2K 픽셀 OS (Retro Desktop × 2000s Korean Web)
// Palette: Dot BG #DCE2EA | Window #FFFFFF | Title #2447E5 | Bevel #FFF/#4A5568 | Heart #FF4D79
// =============================================================================
function Y2KWindow({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="y2k-bevel-out bg-[#ECEFF4] p-[3px]">
      {/* OS Title Bar */}
      <div className="flex items-center justify-between bg-[#2447E5] px-2 py-1.5 text-white">
        <div className="flex items-center gap-1.5">
          <PixelPokeballIcon size={14} topColor="#FF4D79" inkColor="#1A1A1A" bodyColor="#FFFFFF" />
          <span className="font-pixel-mono text-[11px] font-bold tracking-wide">{title}</span>
        </div>
        <div className="flex items-center gap-[3px]">
          <PixelWindowControl kind="min" />
          <PixelWindowControl kind="max" />
          <PixelWindowControl kind="close" />
        </div>
      </div>

      {/* Window Client Area */}
      <div className="mt-[3px] bg-[#FFFFFF] p-4">{children}</div>
    </section>
  );
}

function ThemeBY2KOS({
  screen,
  imageMode,
  active,
  allSamples,
  liked,
  onSelectSpecimen,
  onNavigate,
  onToggleLike,
  onNextSpecimen,
}: {
  screen: MockupScreen;
  imageMode: ImageMode;
  active: SampleSpecimen;
  allSamples: SampleSpecimen[];
  liked: boolean;
  onSelectSpecimen: (index: number) => void;
  onNavigate: (next: MockupScreen) => void;
  onToggleLike: () => void;
  onNextSpecimen: () => void;
}) {
  return (
    <div
      id="mockup-canvas-y2k"
      className="y2k-desktop-dots flex min-h-[680px] flex-col justify-between text-[#1A1A1A]"
    >
      {/* Desktop Workspace */}
      <div className="flex flex-1 flex-col justify-center p-4">
        {screen === 'landing' && (
          <Y2KWindow title="POKETING.EXE">
            {/* Block 1: Path + Headline */}
            <div className="y2k-bevel-in bg-[#F4F6FA] px-2.5 py-1.5 font-pixel-mono text-[10px] text-[#4A5568]">
              C:\POKETING\START.EXE
            </div>

            <div className="mt-4">
              <h2 className="font-pixel text-[20px] font-bold leading-[1.35] text-[#1A1A1A]">
                닮은 포켓몬 찾고
                <br />
                블라인드 매칭.
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4A5568]">
                사진은 RAM에서만 읽고 바로 닫음. 저장 안 함.
              </p>
            </div>

            {/* Block 2: 2x2 Desktop Icon Tray */}
            <div className="y2k-bevel-in mt-4 grid grid-cols-2 gap-2 bg-[#F7F9FC] p-3">
              {allSamples.map((item, idx) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onSelectSpecimen(idx)}
                  className="flex cursor-pointer items-center gap-2 border border-transparent px-1.5 py-1.5 text-left hover:border-[#2447E5] hover:bg-[#E7EEFF]"
                >
                  <PokemonPixelSprite species={item.species} mode={imageMode} size={44} />
                  <div className="min-w-0">
                    <p className="font-pixel truncate text-[11px] font-bold">
                      {item.species.koName}
                    </p>
                    <p className="font-pixel-mono text-[10px] text-[#4A5568]">
                      {formatDexNo(item.species.id)}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Block 3: Dialog Action Buttons */}
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onNavigate('result')}
                className="y2k-btn font-pixel flex w-full cursor-pointer items-center justify-center gap-2 bg-[#2447E5] py-3 text-[13px] font-bold text-white"
              >
                <span>▶</span>
                분석 시작하기
              </button>
              <button
                type="button"
                onClick={() => onNavigate('matching')}
                className="y2k-btn font-pixel flex w-full cursor-pointer items-center justify-center gap-1.5 bg-[#ECEFF4] py-2.5 text-[12.5px] font-bold text-[#1A1A1A]"
              >
                <PixelHeartIcon size={12} color="#FF4D79" />
                매칭함 열기
              </button>
            </div>
          </Y2KWindow>
        )}

        {screen === 'result' && (
          <Y2KWindow title="DEX_RESULT.EXE — 도감 등록 완료">
            {/* Block 1: Status bar */}
            <div className="flex items-center justify-between border-b-2 border-[#DCE2EA] pb-2.5">
              <div>
                <span className="font-pixel-mono text-[11px] font-bold text-[#2447E5]">
                  {formatDexNo(active.species.id)}
                </span>
                <h2 className="font-pixel text-[18px] font-bold text-[#1A1A1A]">
                  {active.species.koName}
                </h2>
              </div>
              <div className="y2k-bevel-in bg-[#F4F6FA] px-3 py-1 text-right">
                <span className="block font-pixel-sm text-[10px] text-[#4A5568]">싱크로</span>
                <span className="font-pixel-mono text-[22px] font-bold leading-none text-[#FF4D79]">
                  {active.syncRate}%
                </span>
              </div>
            </div>

            {/* Block 2: Sunken Sprite Viewport */}
            <div className="y2k-bevel-in mt-3.5 flex flex-col items-center bg-[#F4F6FA] py-4">
              <PokemonPixelSprite species={active.species} mode={imageMode} size={144} />
              <span className="font-pixel-sm mt-2 text-[11px] text-[#4A5568]">
                {active.physiqueLabel} · {getKoreanTypes(active.species)}
              </span>
            </div>

            {/* Block 3: OS Progress Stat Bars + 1-line summary */}
            <div className="mt-4 space-y-2">
              {active.stats.map((st) => (
                <PixelStatBar
                  key={st.label}
                  label={st.label}
                  value={st.value}
                  fillColor="#2447E5"
                  emptyColor="#ECEFF4"
                  borderColor="#4A5568"
                  textColor="#1A1A1A"
                  labelColor="#4A5568"
                />
              ))}
            </div>

            <p className="y2k-bevel-in mt-3.5 bg-[#FAFBFD] px-3 py-2.5 text-[12.5px] leading-relaxed text-[#1A1A1A]">
              {active.drySummary}
            </p>

            {/* Block 4: Two Dialog Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                className="y2k-btn font-pixel flex cursor-pointer items-center justify-center gap-1.5 bg-[#ECEFF4] py-2.5 text-[12.5px] font-bold text-[#1A1A1A]"
              >
                <PixelSaveIcon size={12} color="#1A1A1A" />
                PNG 저장
              </button>
              <button
                type="button"
                onClick={() => onNavigate('matching')}
                className="y2k-btn font-pixel flex cursor-pointer items-center justify-center gap-1.5 bg-[#FF4D79] py-2.5 text-[12.5px] font-bold text-white"
              >
                <PixelHeartIcon size={12} color="#FFFFFF" />
                포켓팅 참여
              </button>
            </div>
          </Y2KWindow>
        )}

        {screen === 'matching' && (
          <Y2KWindow title={`MATCH.USR — ${active.matchPersona.nickname} (${active.matchPersona.age})`}>
            {/* Block 1: Portrait + Metadata */}
            <div className="flex items-start gap-3">
              <div className="y2k-bevel-in flex h-[116px] w-[116px] shrink-0 items-center justify-center bg-[#F4F6FA] p-2">
                <PokemonPixelSprite species={active.species} mode={imageMode} size={96} />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[15px] font-bold">{active.species.koName}</span>
                  <span className="font-pixel-mono text-[13px] font-bold text-[#FF4D79]">
                    {active.matchPersona.mutualRate}%
                  </span>
                </div>
                <p className="font-pixel-sm text-[11px] text-[#4A5568]">{active.physiqueLabel}</p>
                <p className="font-pixel-sm text-[11px] text-[#4A5568]">
                  지역: {active.matchPersona.region}
                </p>
                <div className="y2k-bevel-in mt-1 bg-[#F4F6FA] px-2 py-1 font-pixel-mono text-[10px] text-[#2447E5]">
                  연락처: 상호 하트 시 해제
                </div>
              </div>
            </div>

            {/* Block 2: Sunken Memo Box */}
            <div className="mt-4">
              <p className="font-pixel-mono text-[10px] text-[#4A5568]">MEMO.TXT</p>
              <p className="y2k-bevel-in mt-1 bg-[#FFFFFF] px-3 py-3 text-[13px] leading-relaxed text-[#1A1A1A]">
                “{active.matchPersona.bio}”
              </p>
            </div>

            {/* Block 3: Beveled Command Buttons */}
            <div className="mt-4 grid grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={onNextSpecimen}
                className="y2k-btn font-pixel col-span-2 cursor-pointer bg-[#ECEFF4] py-2.5 text-[12.5px] font-bold text-[#1A1A1A]"
              >
                × 다음
              </button>
              <button
                type="button"
                onClick={onToggleLike}
                className="y2k-btn font-pixel col-span-3 flex cursor-pointer items-center justify-center gap-1.5 py-2.5 text-[12.5px] font-bold text-white"
                style={{ backgroundColor: liked ? '#2447E5' : '#FF4D79' }}
              >
                <PixelHeartIcon size={12} color="#FFFFFF" />
                {liked ? '하트 전송 완료' : '좋아요 보내기'}
              </button>
            </div>
          </Y2KWindow>
        )}
      </div>

      {/* Classic Y2K Bottom Taskbar */}
      <footer className="y2k-bevel-out flex items-center justify-between bg-[#ECEFF4] px-2 py-1.5">
        <div className="flex items-center gap-2">
          <span className="y2k-btn font-pixel inline-flex items-center gap-1 bg-[#ECEFF4] px-2 py-0.5 text-[11px] font-bold">
            <PixelPokeballIcon size={12} topColor="#2447E5" inkColor="#1A1A1A" bodyColor="#FFFFFF" />
            시작
          </span>
          <span className="font-pixel-mono text-[10px] text-[#4A5568]">시안 B · Y2K OS</span>
        </div>
        <span className="y2k-bevel-in bg-[#F4F6FA] px-2 py-0.5 font-pixel-mono text-[10px] text-[#1A1A1A]">
          11:09 AM
        </span>
      </footer>
    </div>
  );
}

// =============================================================================
// THEME C: 나이트 도감 (GBC Dark Arcade × Minimal RPG)
// Palette: BG #13151C | Card #1C1F2A | Border #3B4154 | Frame #EAE6DC | Text #F2EFE9
// Accents: Mint #6EE7A8 | Gold #F6C945
// =============================================================================
function NightDoubleFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`border-2 border-[#EAE6DC] bg-[#1C1F2A] p-[3px] ${className}`}>
      <div className="border-2 border-[#3B4154] p-4">{children}</div>
    </div>
  );
}

function NightHpGauge({
  label,
  percent,
}: {
  label: string;
  percent: number;
}) {
  const blocks = 12;
  const filled = Math.max(1, Math.min(blocks, Math.round((percent / 100) * blocks)));
  return (
    <div className="flex items-center gap-2.5">
      <span className="font-pixel-mono text-[11px] font-bold text-[#F6C945]">{label}</span>
      <div className="flex flex-1 gap-[2px] border-2 border-[#EAE6DC] bg-[#13151C] p-[2px]">
        {Array.from({ length: blocks }).map((_, idx) => (
          <span
            key={idx}
            className="h-[8px] flex-1"
            style={{
              backgroundColor: idx < filled ? '#6EE7A8' : '#252A38',
            }}
          />
        ))}
      </div>
      <span className="font-pixel-mono w-10 text-right text-[13px] font-bold text-[#6EE7A8]">
        {percent}%
      </span>
    </div>
  );
}

function ThemeCNightDex({
  screen,
  imageMode,
  active,
  liked,
  onNavigate,
  onToggleLike,
  onNextSpecimen,
}: {
  screen: MockupScreen;
  imageMode: ImageMode;
  active: SampleSpecimen;
  liked: boolean;
  onNavigate: (next: MockupScreen) => void;
  onToggleLike: () => void;
  onNextSpecimen: () => void;
}) {
  const particle = hasBatchim(active.species.koName) ? '이' : '가';

  return (
    <div
      id="mockup-canvas-night"
      className="flex min-h-[680px] flex-col justify-between bg-[#13151C] p-5 text-[#F2EFE9]"
    >
      {/* Top Nocturnal HUD */}
      <header className="flex items-center justify-between border-b-2 border-[#3B4154] pb-3">
        <div className="flex items-center gap-2">
          <PixelPokeballIcon size={16} topColor="#6EE7A8" inkColor="#EAE6DC" bodyColor="#13151C" />
          <span className="font-pixel-mono text-[13px] font-bold tracking-wider text-[#F2EFE9]">
            NIGHT DEX
          </span>
        </div>
        <span className="font-pixel-mono text-[11px] font-bold text-[#F6C945]">15×64 READY</span>
      </header>

      {/* Main Content */}
      <div className="my-5 flex-1">
        {screen === 'landing' && (
          <div className="flex flex-col gap-4">
            {/* Block 1: Featured Nocturnal Showcase */}
            <NightDoubleFrame>
              <div className="flex items-center justify-between font-pixel-mono text-[11px] text-[#9AA1B5]">
                <span>{formatDexNo(active.species.id)}</span>
                <span className="text-[#6EE7A8]">ON-DEVICE</span>
              </div>

              <div className="mt-3 flex flex-col items-center border-2 border-[#3B4154] bg-[#13151C] py-6">
                <PokemonPixelSprite species={active.species} mode={imageMode} size={148} />
              </div>

              <h2 className="font-pixel mt-4 text-[20px] font-bold leading-[1.4] text-[#F2EFE9]">
                얼굴 대신 도감으로.
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#9AA1B5]">
                사진은 브라우저 메모리에서만 읽고 즉시 삭제됩니다.
              </p>
            </NightDoubleFrame>

            {/* Block 2: Classic RPG 2-Line Command Box */}
            <NightDoubleFrame>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('result')}
                  className="font-pixel flex w-full cursor-pointer items-center justify-between border-2 border-[#6EE7A8] bg-[#13151C] px-4 py-3 text-[13.5px] font-bold text-[#6EE7A8] shadow-[3px_3px_0_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  <span>▶ 닮은 포켓몬 분석하기</span>
                  <span className="font-pixel-mono text-[11px]">START</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('matching')}
                  className="font-pixel flex w-full cursor-pointer items-center justify-between border-2 border-[#3B4154] bg-[#13151C] px-4 py-3 text-[13px] font-bold text-[#F2EFE9] shadow-[3px_3px_0_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  <span>▶ 내 매칭 기록 열기</span>
                  <span className="font-pixel-mono text-[11px] text-[#F6C945]">DEX</span>
                </button>
              </div>
            </NightDoubleFrame>
          </div>
        )}

        {screen === 'result' && (
          <div className="flex flex-col gap-4">
            {/* Block 1: Dex Header + HP Bar Sync Gauge */}
            <NightDoubleFrame>
              <div className="flex items-baseline justify-between">
                <h2 className="font-pixel text-[17px] font-bold text-[#F2EFE9]">
                  {formatDexNo(active.species.id)} {active.species.koName}
                </h2>
                <span className="font-pixel-sm text-[11px] text-[#9AA1B5]">
                  {active.physiqueLabel}
                </span>
              </div>

              <div className="mt-3">
                <NightHpGauge label="SYNC" percent={active.syncRate} />
              </div>

              {/* Block 2: Specimen Stage */}
              <div className="mt-4 flex items-center justify-center border-2 border-[#3B4154] bg-[#13151C] py-5">
                <PokemonPixelSprite species={active.species} mode={imageMode} size={148} />
              </div>

              {/* Block 3: 3-Row Gold Stat Gauge */}
              <div className="mt-4 space-y-2">
                {active.stats.map((st) => (
                  <PixelStatBar
                    key={st.label}
                    label={st.label}
                    value={st.value}
                    fillColor="#F6C945"
                    emptyColor="#13151C"
                    borderColor="#3B4154"
                    textColor="#F2EFE9"
                    labelColor="#9AA1B5"
                  />
                ))}
              </div>
            </NightDoubleFrame>

            {/* Block 4: RPG Dialogue Box + 2 Command Buttons */}
            <NightDoubleFrame>
              <p className="text-[13px] leading-relaxed text-[#F2EFE9]">{active.drySummary}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  className="font-pixel flex cursor-pointer items-center justify-center gap-1.5 border-2 border-[#3B4154] bg-[#13151C] py-2.5 text-[12.5px] font-bold text-[#F2EFE9] shadow-[2px_2px_0_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  ■ 카드 저장
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('matching')}
                  className="font-pixel flex cursor-pointer items-center justify-center gap-1.5 border-2 border-[#6EE7A8] bg-[#6EE7A8] py-2.5 text-[12.5px] font-bold text-[#13151C] shadow-[2px_2px_0_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  ▶ 포켓팅 참여
                </button>
              </div>
            </NightDoubleFrame>
          </div>
        )}

        {screen === 'matching' && (
          <div className="flex flex-col gap-4">
            {/* Block 1: RPG Encounter Card */}
            <NightDoubleFrame>
              <div className="flex items-center justify-between font-pixel-sm text-[11px] text-[#9AA1B5]">
                <span>
                  {active.matchPersona.nickname} · {active.matchPersona.age}세 ·{' '}
                  {active.matchPersona.region}
                </span>
                <span className="font-pixel-mono text-[#F6C945]">{active.physiqueLabel}</span>
              </div>

              <div className="mt-3 flex flex-col items-center border-2 border-[#3B4154] bg-[#13151C] py-5">
                <PokemonPixelSprite species={active.species} mode={imageMode} size={144} />
              </div>

              <div className="mt-3.5">
                <NightHpGauge label="케미" percent={active.matchPersona.mutualRate} />
              </div>
            </NightDoubleFrame>

            {/* Block 2: Restrained RPG Encounter Dialogue + 2-Button Command Box */}
            <NightDoubleFrame>
              <p className="font-pixel text-[13.5px] font-bold text-[#F6C945]">
                야생의 {active.species.koName}
                {particle} 나타났다.
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#F2EFE9]">
                “{active.matchPersona.bio}”
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t-2 border-[#3B4154] pt-3.5">
                <button
                  type="button"
                  onClick={onToggleLike}
                  className="font-pixel flex cursor-pointer items-center justify-center gap-1.5 border-2 py-2.5 text-[13px] font-bold shadow-[2px_2px_0_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                  style={{
                    borderColor: liked ? '#F6C945' : '#6EE7A8',
                    backgroundColor: liked ? '#F6C945' : '#6EE7A8',
                    color: '#13151C',
                  }}
                >
                  ♥ {liked ? '좋아요 완료' : '좋아요'}
                </button>
                <button
                  type="button"
                  onClick={onNextSpecimen}
                  className="font-pixel flex cursor-pointer items-center justify-center gap-1.5 border-2 border-[#EAE6DC] bg-[#13151C] py-2.5 text-[13px] font-bold text-[#F2EFE9] shadow-[2px_2px_0_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  ▶ 넘기기
                </button>
              </div>
            </NightDoubleFrame>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between border-t-2 border-[#3B4154] pt-3 font-pixel-mono text-[10px] text-[#9AA1B5]">
        <span>시안 C · 나이트 도감</span>
        <span className="text-[#6EE7A8]">HP STYLE</span>
      </footer>
    </div>
  );
}

// =============================================================================
// Main Independent Mockup Comparison Lab (?mockups=1)
// =============================================================================
export function DesignMockupLab() {
  const [theme, setTheme] = useState<MockupTheme>('paper');
  const [screen, setScreen] = useState<MockupScreen>('result');
  const [imageMode, setImageMode] = useState<ImageMode>('pixel');
  const [specimenIdx, setSpecimenIdx] = useState<number>(0);
  const [likedSlugs, setLikedSlugs] = useState<Record<string, boolean>>({});

  const allSamples: SampleSpecimen[] = useMemo(() => {
    const speciesList = Object.values(ROSTER.species);
    return SAMPLE_CONFIGS.map((cfg) => {
      const found = speciesList.find((sp) => sp.slug === cfg.slug) ?? speciesList[0];
      return {
        slug: cfg.slug,
        species: found,
        physiqueLabel: cfg.physiqueLabel,
        syncRate: cfg.syncRate,
        stats: [...cfg.stats],
        drySummary: cfg.drySummary,
        matchPersona: { ...cfg.matchPersona },
      };
    });
  }, []);

  const activeSpecimen = allSamples[specimenIdx] ?? allSamples[0];
  const isLiked = Boolean(likedSlugs[activeSpecimen.slug]);

  const handleToggleLike = () => {
    setLikedSlugs((prev) => ({
      ...prev,
      [activeSpecimen.slug]: !prev[activeSpecimen.slug],
    }));
  };

  const handleNextSpecimen = () => {
    setSpecimenIdx((prev) => (prev + 1) % allSamples.length);
  };

  const handleExitLab = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('mockups');
    window.location.href = `${url.origin}${url.pathname}`;
  };

  return (
    <div id="design-mockup-lab" className="min-h-dvh bg-[#E6E4DC] px-3 py-5 text-[#1A1A1A]">
      <div className="mx-auto flex max-w-[780px] flex-col gap-4">
        {/* Top Utilitarian Pixel Control Bar */}
        <section className="border-2 border-[#1A1A1A] bg-[#FAF9F4] p-4 shadow-[3px_3px_0_#1A1A1A]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1A1A1A] pb-3">
            <div className="flex items-center gap-2">
              <PixelPokeballIcon size={16} topColor="#D9383A" inkColor="#1A1A1A" bodyColor="#FAF9F4" />
              <h1 className="font-pixel text-[14px] font-bold">
                POKETING 도트 리뉴얼 시안 비교 (?mockups=1)
              </h1>
            </div>
            <button
              type="button"
              onClick={handleExitLab}
              className="font-pixel-sm cursor-pointer border-2 border-[#1A1A1A] bg-[#F2F1E8] px-2.5 py-1 text-[11px] font-bold active:translate-x-[1px] active:translate-y-[1px]"
            >
              × 기존 앱으로
            </button>
          </div>

          {/* Control Row 1: 3 Themes */}
          <div className="mt-3">
            <p className="font-pixel-mono text-[10px] text-[#6B6A63]">01 / DESIGN THEME</p>
            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'paper', label: '시안 A: 포켓 페이퍼' },
                  { id: 'y2k', label: '시안 B: Y2K 픽셀 OS' },
                  { id: 'night', label: '시안 C: 나이트 도감' },
                ] as const
              ).map((t) => {
                const selected = theme === t.id;
                return (
                  <button
                    key={t.id}
                    id={`btn-theme-${t.id}`}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`font-pixel cursor-pointer border-2 border-[#1A1A1A] px-3 py-2.5 text-[12px] font-bold transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                      selected
                        ? 'bg-[#1A1A1A] text-[#FAF9F4] shadow-none'
                        : 'bg-[#FAF9F4] text-[#1A1A1A] shadow-[2px_2px_0_#1A1A1A]'
                    }`}
                  >
                    {selected ? '▶ ' : ''}
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Control Row 2: 3 Screens + Image Mode Toggle */}
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="font-pixel-mono text-[10px] text-[#6B6A63]">02 / SCREEN</p>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'landing', label: '1.랜딩' },
                    { id: 'result', label: '2.결과카드' },
                    { id: 'matching', label: '3.매칭카드' },
                  ] as const
                ).map((s) => {
                  const selected = screen === s.id;
                  return (
                    <button
                      key={s.id}
                      id={`btn-screen-${s.id}`}
                      type="button"
                      onClick={() => setScreen(s.id)}
                      className={`font-pixel cursor-pointer border-2 border-[#1A1A1A] py-2 text-[11.5px] font-bold ${
                        selected
                          ? 'bg-[#D9383A] text-[#FAF9F4]'
                          : 'bg-[#F2F1E8] text-[#1A1A1A]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-pixel-mono text-[10px] text-[#6B6A63]">
                03 / 포켓몬 이미지 모드 (1~9세대 통일 비교)
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  id="btn-mode-pixel"
                  type="button"
                  onClick={() => setImageMode('pixel')}
                  className={`font-pixel cursor-pointer border-2 border-[#1A1A1A] py-2 text-[11.5px] font-bold ${
                    imageMode === 'pixel'
                      ? 'bg-[#1A1A1A] text-[#FAF9F4]'
                      : 'bg-[#F2F1E8] text-[#1A1A1A]'
                  }`}
                >
                  ■ 도트화 필터 (64px)
                </button>
                <button
                  id="btn-mode-framed"
                  type="button"
                  onClick={() => setImageMode('framed')}
                  className={`font-pixel cursor-pointer border-2 border-[#1A1A1A] py-2 text-[11.5px] font-bold ${
                    imageMode === 'framed'
                      ? 'bg-[#1A1A1A] text-[#FAF9F4]'
                      : 'bg-[#F2F1E8] text-[#1A1A1A]'
                  }`}
                >
                  □ 원본 액자
                </button>
              </div>
            </div>
          </div>

          {/* Control Row 3: Real Roster Specimen Switcher */}
          <div className="mt-3.5 border-t border-[#1A1A1A]/20 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-pixel-mono mr-1 text-[10px] text-[#6B6A63]">샘플 도감:</span>
              {allSamples.map((item, idx) => {
                const selected = idx === specimenIdx;
                return (
                  <button
                    key={item.slug}
                    id={`btn-sample-${item.slug}`}
                    type="button"
                    onClick={() => setSpecimenIdx(idx)}
                    className={`font-pixel-sm cursor-pointer border border-[#1A1A1A] px-2.5 py-1 text-[11px] font-bold ${
                      selected
                        ? 'bg-[#1A1A1A] text-[#FAF9F4]'
                        : 'bg-[#FAF9F4] text-[#1A1A1A]'
                    }`}
                  >
                    {formatDexNo(item.species.id)} {item.species.koName}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 390px Real Mobile Viewport Frame */}
        <div className="flex flex-col items-center">
          <div className="mb-2 flex w-full max-w-[390px] items-center justify-between font-pixel-mono text-[10.5px] text-[#55544E]">
            <span>MOBILE PREVIEW · 390PX</span>
            <span>
              {imageMode === 'pixel' ? 'CANVAS 64×64 PIXELATED' : 'OFFICIAL ARTWORK FRAMED'}
            </span>
          </div>

          <div
            id="mockup-mobile-frame"
            className="w-full max-w-[390px] border-2 border-[#1A1A1A] bg-[#1A1A1A] shadow-[6px_6px_0_#1A1A1A]"
          >
            {theme === 'paper' && (
              <ThemeAPaper
                screen={screen}
                imageMode={imageMode}
                active={activeSpecimen}
                allSamples={allSamples}
                liked={isLiked}
                onSelectSpecimen={setSpecimenIdx}
                onNavigate={setScreen}
                onToggleLike={handleToggleLike}
                onNextSpecimen={handleNextSpecimen}
              />
            )}

            {theme === 'y2k' && (
              <ThemeBY2KOS
                screen={screen}
                imageMode={imageMode}
                active={activeSpecimen}
                allSamples={allSamples}
                liked={isLiked}
                onSelectSpecimen={setSpecimenIdx}
                onNavigate={setScreen}
                onToggleLike={handleToggleLike}
                onNextSpecimen={handleNextSpecimen}
              />
            )}

            {theme === 'night' && (
              <ThemeCNightDex
                screen={screen}
                imageMode={imageMode}
                active={activeSpecimen}
                liked={isLiked}
                onNavigate={setScreen}
                onToggleLike={handleToggleLike}
                onNextSpecimen={handleNextSpecimen}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
