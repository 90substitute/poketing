import {
  AlertTriangle,
  Camera,
  ChevronLeft,
  ImagePlus,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SILHOUETTE_META } from '../data/roster';
import { buildDemoRawFaceFeatures8 } from '../engine/calibration';
import { combineFeatures10 } from '../engine/features';
import {
  extractFaceFeaturesFromFiles,
  FaceQualityError,
  type MultiPhotoExtractionResult,
} from '../engine/landmarks';
import { matchPokemonInBucket } from '../engine/matcher';
import { resolvePhysiqueGate } from '../engine/physiqueGate';
import type {
  Gender,
  MatchAnalysisResult,
  SilhouetteType,
} from '../types/poketing';

interface UploadedPhotoItem {
  id: string;
  file: File;
  previewUrl: string;
}

interface AnalyzeViewProps {
  onBack: () => void;
  onComplete: (result: MatchAnalysisResult) => void;
}

const SILHOUETTE_OPTIONS: SilhouetteType[] = [0, 1, 2, 3, 4];

export function AnalyzeView({ onBack, onComplete }: AnalyzeViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photos, setPhotos] = useState<UploadedPhotoItem[]>([]);
  const photosRef = useRef<UploadedPhotoItem[]>([]);

  const [gender, setGender] = useState<Gender>('female');
  const [heightCm, setHeightCm] = useState<number>(163);
  const [silhouette, setSilhouette] = useState<SilhouetteType>(1);
  const [vibeTemp, setVibeTemp] = useState<number>(0);
  const [vibeEnergy, setVibeEnergy] = useState<number>(0);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingAngleWarning, setPendingAngleWarning] =
    useState<MultiPhotoExtractionResult | null>(null);

  // Sync ref and guarantee URL.revokeObjectURL on unmount
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      for (const item of photosRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const physique = useMemo(
    () => resolvePhysiqueGate({ gender, heightCm, silhouette }),
    [gender, heightCm, silhouette]
  );

  const handleGenderChange = (nextGender: Gender) => {
    setGender(nextGender);
    if (nextGender === 'male' && heightCm < 165) setHeightCm(175);
    if (nextGender === 'female' && heightCm > 172) setHeightCm(162);
    if (nextGender === 'other') setHeightCm(168);
  };

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);
    setPendingAngleWarning(null);

    const remainingSlots = Math.max(0, 3 - photos.length);
    const incoming = Array.from(fileList)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, remainingSlots);

    if (incoming.length === 0) return;

    const newItems: UploadedPhotoItem[] = incoming.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setPhotos((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemovePhoto = (id: string) => {
    setPendingAngleWarning(null);
    setErrorMessage(null);
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const clearAllPhotosAndRevoke = () => {
    setPhotos((prev) => {
      for (const item of prev) {
        URL.revokeObjectURL(item.previewUrl);
      }
      return [];
    });
  };

  const finalizeWithExtraction = (extraction: MultiPhotoExtractionResult) => {
    const raw10 = combineFeatures10(extraction.averagedFeatures8, vibeTemp, vibeEnergy);
    const result = matchPokemonInBucket({
      physique,
      rawFeatures: raw10,
      photoCount: extraction.qualityReports.length,
      qualityReports: extraction.qualityReports,
      isDemoVector: false,
    });
    // Privacy absolute rule: immediately revoke preview Object URLs upon completion
    clearAllPhotosAndRevoke();
    setPendingAngleWarning(null);
    onComplete(result);
  };

  const handleRunAnalysis = async () => {
    if (photos.length === 0) {
      setErrorMessage('정면 얼굴 사진을 1장 이상 업로드해주세요. (최대 3장까지 평균 분석 가능)');
      return;
    }

    setErrorMessage(null);
    setPendingAngleWarning(null);
    setIsAnalyzing(true);

    try {
      const extraction = await extractFaceFeaturesFromFiles(
        photos.map((p) => p.file),
        (msg) => setStatusMessage(msg)
      );

      if (extraction.hasAnyAngleWarning) {
        setPendingAngleWarning(extraction);
        setIsAnalyzing(false);
        setStatusMessage('');
        return;
      }

      finalizeWithExtraction(extraction);
    } catch (err) {
      if (err instanceof FaceQualityError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : '얼굴 분석 중 오류가 발생했습니다. 정면 사진으로 다시 시도해주세요.'
        );
      }
    } finally {
      setIsAnalyzing(false);
      setStatusMessage('');
    }
  };

  const handleDemoQuickTest = () => {
    setErrorMessage(null);
    setPendingAngleWarning(null);
    clearAllPhotosAndRevoke();

    const seed =
      Math.floor(Date.now() % 100000) +
      heightCm * 17 +
      silhouette * 31 +
      Math.round((vibeTemp + 2) * 13) +
      Math.round((vibeEnergy + 2) * 29);

    const demo8 = buildDemoRawFaceFeatures8(seed);
    const raw10 = combineFeatures10(demo8, vibeTemp, vibeEnergy);
    const result = matchPokemonInBucket({
      physique,
      rawFeatures: raw10,
      photoCount: 0,
      qualityReports: [],
      isDemoVector: true,
    });
    onComplete(result);
  };

  return (
    <div className="animate-fade-up flex flex-col gap-5 px-5 pb-10 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex cursor-pointer items-center gap-1 rounded-xl px-2 py-1.5 text-[13.5px] font-semibold text-[#58606E] transition-colors hover:bg-[#EFECE4] hover:text-[#1A1D24]"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
          홈으로
        </button>
        <span className="font-mono-num text-[11.5px] font-semibold text-[#8A919E]">
          STEP 1 · 2 ON-DEVICE
        </span>
      </div>

      <div>
        <h1 className="text-[22px] font-extrabold tracking-[-0.025em] text-[#1A1D24]">
          체격 &amp; 얼굴 10차원 분석
        </h1>
        <p className="mt-1 text-[13px] text-[#58606E]">
          정면 사진과 체격 정보를 입력하면 64종 후보 중 가장 닮은 포켓몬을 찾아드려요.
        </p>
      </div>

      {/* SECTION A: Photo Upload (1~3 photos) */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="h-4.5 w-4.5 text-[#E5483F]" />
            <h2 className="text-[14.5px] font-bold text-[#1A1D24]">
              정면 얼굴 사진 ({photos.length}/3)
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF6F0] px-2.5 py-0.5 text-[11px] font-bold text-[#1E8759]">
            <ShieldCheck className="h-3.5 w-3.5" />
            즉시 메모리 해제
          </span>
        </div>

        <p className="mt-1.5 text-[12px] leading-relaxed text-[#58606E]">
          기본 1장으로 바로 분석되며, 최대 3장을 올리면 8차원 얼굴 특징을 평균내어
          셀카 각도 오차를 크게 줄여줍니다.
        </p>

        <input
          ref={fileInputRef}
          id="input-face-photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleAddFiles(e.target.files)}
          className="hidden"
        />

        {/* Photo slots */}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {photos.map((item, idx) => (
            <div
              key={item.id}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-[#E5DFD2] bg-[#FAF8F4]"
            >
              <img
                src={item.previewUrl}
                alt={`업로드 사진 ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <span className="font-mono-num absolute left-1.5 top-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                #{idx + 1}
              </span>
              <button
                type="button"
                aria-label={`사진 ${idx + 1} 삭제`}
                onClick={() => handleRemovePhoto(item.id)}
                className="absolute right-1.5 top-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-[#E5483F]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {photos.length < 3 && (
            <button
              id="btn-add-photo"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#D8D0C1] bg-[#FAF8F4] text-[#58606E] transition-colors hover:border-[#E5483F] hover:bg-[#FDF0EE]/50 hover:text-[#E5483F] ${
                photos.length === 0 ? 'col-span-3 py-7' : 'aspect-square'
              }`}
            >
              <ImagePlus className="h-6 w-6" />
              <span className="text-[12.5px] font-bold">
                {photos.length === 0 ? '정면 사진 선택 / 촬영하기' : '추가 (선택)'}
              </span>
              {photos.length === 0 && (
                <span className="text-[11px] text-[#8A919E]">
                  단독 정면 사진 권장 · 서버 전송 없음
                </span>
              )}
            </button>
          )}
        </div>

        {/* Quality Gate Error */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-[#F5C2BF] bg-[#FDF0EE] px-3 py-2.5 text-[12.5px] font-medium text-[#B82D25]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Side-Profile (Yaw >= 22 deg) Warning Banner (Roll tilt is auto-straightened) */}
        {pendingAngleWarning && (
          <div
            id="angle-warning-banner"
            className="mt-3 rounded-2xl border border-[#F0D3A0] bg-[#FEF6E8] p-3.5"
          >
            <div className="flex items-start gap-2 text-[#8C5205]">
              <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#C97A12]" />
              <div className="text-[12.5px] leading-relaxed">
                <p className="font-bold">옆모습 각도가 크게 감지되었어요</p>
                <ul className="mt-1 space-y-0.5 text-[12px]">
                  {pendingAngleWarning.qualityReports
                    .filter((r) => r.hasAngleWarning)
                    .map((r) => (
                      <li key={r.photoIndex}>
                        · 사진 #{r.photoIndex + 1}: {r.warningReason}
                      </li>
                    ))}
                </ul>
                <p className="mt-1 text-[11.5px] opacity-90">
                  고개 기울기는 자동 보정되지만, 옆으로 많이 돌린 사진은 눈·얼굴 폭 비율이 달라질 수 있어 정면 사진을 권장해요.
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingAngleWarning(null);
                  clearAllPhotosAndRevoke();
                }}
                className="flex-1 cursor-pointer rounded-xl border border-[#DFC08A] bg-white py-2 text-[12.5px] font-bold text-[#6E4104] hover:bg-[#FFFDF9]"
              >
                사진 다시 고르기
              </button>
              <button
                type="button"
                onClick={() => finalizeWithExtraction(pendingAngleWarning)}
                className="flex-1 cursor-pointer rounded-xl bg-[#C97A12] py-2 text-[12.5px] font-bold text-white hover:bg-[#B26B0E]"
              >
                그대로 진행하기
              </button>
            </div>
          </div>
        )}
      </section>

      {/* SECTION B: Stage 1 Fixed 15-Physique Gate */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[14.5px] font-bold text-[#1A1D24]">1단계 · 체격 정보</h2>
          <span className="font-mono-num text-[11px] font-semibold text-[#8A919E]">
            15 BUCKET GATE
          </span>
        </div>

        {/* Gender */}
        <div className="mt-3.5">
          <label className="text-[12px] font-bold text-[#58606E]">성별 (키 표준화 기준)</label>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {(
              [
                { value: 'female', label: '여성' },
                { value: 'male', label: '남성' },
                { value: 'other', label: '비공개' },
              ] as const
            ).map((opt) => {
              const active = gender === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleGenderChange(opt.value)}
                  className={`cursor-pointer rounded-xl border py-2.5 text-[13.5px] font-bold transition-all ${
                    active
                      ? 'border-[#1A1D24] bg-[#1A1D24] text-white'
                      : 'border-[#E6E0D4] bg-[#FAF8F4] text-[#58606E] hover:border-[#CFC7B8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Height cm */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <label htmlFor="input-height-cm" className="text-[12px] font-bold text-[#58606E]">
              키 (cm)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="input-height-cm"
                type="number"
                min={140}
                max={205}
                value={heightCm}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) setHeightCm(Math.max(120, Math.min(220, val)));
                }}
                className="font-mono-num w-18 rounded-lg border border-[#DDD6C8] bg-[#FAF8F4] px-2 py-1 text-right text-[14px] font-bold text-[#1A1D24] focus:border-[#E5483F] focus:outline-none"
              />
              <span className="text-[12.5px] font-semibold text-[#58606E]">cm</span>
            </div>
          </div>
          <input
            type="range"
            min={145}
            max={198}
            step={1}
            value={Math.max(145, Math.min(198, heightCm))}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            className="poketing-slider mt-2.5"
            aria-label="키 슬라이더"
          />
          <div className="mt-1 flex justify-between text-[11px] font-medium text-[#8A919E]">
            <span>아담</span>
            <span>표준</span>
            <span>장신</span>
          </div>
        </div>

        {/* 5 Silhouette Cards */}
        <div className="mt-4">
          <label className="text-[12px] font-bold text-[#58606E]">체형 실루엣 (5단계)</label>
          <div className="mt-2 grid grid-cols-1 gap-2">
            {SILHOUETTE_OPTIONS.map((idx) => {
              const meta = SILHOUETTE_META[idx];
              const active = silhouette === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSilhouette(idx)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                    active
                      ? 'border-[#E5483F] bg-[#FDF0EE]'
                      : 'border-[#E8E2D6] bg-[#FAF8F4] hover:border-[#D5CCB9]'
                  }`}
                >
                  <div>
                    <p
                      className={`text-[13.5px] font-bold ${
                        active ? 'text-[#C5332B]' : 'text-[#1A1D24]'
                      }`}
                    >
                      {meta.label}
                    </p>
                    <p className="text-[11.5px] text-[#58606E]">{meta.subtitle}</p>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      active ? 'border-[#E5483F] bg-[#E5483F]' : 'border-[#CFC7B8] bg-white'
                    }`}
                  >
                    {active && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Assigned 15-Physique Preview Banner */}
        <div
          id="live-physique-preview"
          className="mt-4 flex items-center justify-between rounded-2xl bg-[#1A1D24] px-4 py-3 text-white"
        >
          <div>
            <p className="text-[10.5px] font-semibold tracking-wider text-white/65">
              실시간 배정 체격 도감
            </p>
            <p className="mt-0.5 text-[14.5px] font-extrabold">{physique.typeLabel}</p>
          </div>
          <span className="font-mono-num rounded-lg bg-white/12 px-2.5 py-1 text-[11.5px] font-bold text-white/90">
            {physique.bucketKey}
          </span>
        </div>
      </section>

      {/* SECTION C: 2 Vibe Sliders (Dims 9 & 10) */}
      <section className="surface-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[14.5px] font-bold text-[#1A1D24]">2단계 · 분위기 감성 축</h2>
          <span className="font-mono-num text-[11px] font-semibold text-[#8A919E]">
            DIM 9 · 10
          </span>
        </div>

        <div className="mt-4 space-y-5">
          {/* vibeTemp */}
          <div>
            <div className="flex items-center justify-between text-[12.5px] font-bold">
              <span className="text-[#C2591A]">포근·따뜻</span>
              <span className="font-mono-num rounded-md bg-[#F4F1EA] px-2 py-0.5 text-[11.5px] text-[#1A1D24]">
                온도감 {vibeTemp > 0 ? `+${vibeTemp.toFixed(1)}` : vibeTemp.toFixed(1)}
              </span>
              <span className="text-[#1F5C8B]">시크·쿨</span>
            </div>
            <input
              id="slider-vibe-temp"
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={vibeTemp}
              onChange={(e) => setVibeTemp(Number(e.target.value))}
              className="poketing-slider mt-2.5"
              aria-label="첫인상 온도감 슬라이더"
            />
          </div>

          {/* vibeEnergy */}
          <div>
            <div className="flex items-center justify-between text-[12.5px] font-bold">
              <span className="text-[#5647A6]">차분·신비</span>
              <span className="font-mono-num rounded-md bg-[#F4F1EA] px-2 py-0.5 text-[11.5px] text-[#1A1D24]">
                텐션 {vibeEnergy > 0 ? `+${vibeEnergy.toFixed(1)}` : vibeEnergy.toFixed(1)}
              </span>
              <span className="text-[#1E8759]">활발·장난기</span>
            </div>
            <input
              id="slider-vibe-energy"
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={vibeEnergy}
              onChange={(e) => setVibeEnergy(Number(e.target.value))}
              className="poketing-slider mt-2.5"
              aria-label="텐션 에너지 슬라이더"
            />
          </div>
        </div>
      </section>

      {/* Submit Actions */}
      <div className="flex flex-col gap-2.5">
        <button
          id="btn-run-analysis"
          type="button"
          disabled={isAnalyzing}
          onClick={handleRunAnalysis}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E5483F] px-5 py-4 text-[15.5px] font-bold text-white shadow-sm transition-all hover:bg-[#CE3B32] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {statusMessage || '온디바이스 10차원 분석 중...'}
            </>
          ) : (
            <>
              <Sparkles className="h-4.5 w-4.5" />
              닮은 포켓몬 분석하기
            </>
          )}
        </button>

        <button
          id="btn-demo-vector-test"
          type="button"
          disabled={isAnalyzing}
          onClick={handleDemoQuickTest}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#E5DFD2] bg-white px-4 py-3 text-[13px] font-semibold text-[#58606E] transition-colors hover:bg-[#F7F4EE] hover:text-[#1A1D24]"
        >
          <Wand2 className="h-4 w-4 text-[#C97A12]" />
          사진 없이 샘플 얼굴 벡터로 바로 체험하기
        </button>
      </div>
    </div>
  );
}
