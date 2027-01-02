import { audienceById, eligible } from '../data/audience';
import { auditMbti } from '../engine/coverage';

import { useRef, useState } from 'react';
import { ALL_BUCKET_KEYS, ROSTER } from '../data/roster';
import {
  AXIS_CALIBRATION,
  CALIBRATION_DATA,
  type CalibrationAxisKey,
  type CalibrationAxisStat,
  computeTrimmedCalibrationStats,
  FACIAL_AXIS_KEYS,
  standardizeFeatures,
} from '../engine/calibration';
import { combineFeatures10 } from '../engine/features';
import {
  type BatchCalibrationPhotoOutcome,
  extractSinglePhotoForCalibration,
} from '../engine/landmarks';
import { FEATURE_WEIGHTS, scoreBucketForZ } from '../engine/matcher';
import type {
  FeatureVector8,
  MatchAnalysisResult,
  PhysiqueBucketKey,
} from '../types/poketing';

interface DebugPanelProps {
  analysis: MatchAnalysisResult | null;
}

interface BatchCalibrationReport {
  totalFiles: number;
  acceptedVectors: FeatureVector8[];
  rejectedOutcomes: BatchCalibrationPhotoOutcome[];
  axes: Record<CalibrationAxisKey, CalibrationAxisStat>;
  summaries: Record<
    CalibrationAxisKey,
    { mu: number; sigma: number; min: number; p10: number; p50: number; p90: number; max: number }
  >;
  generatedJson: string;
}

export function DebugPanel({ analysis }: DebugPanelProps) {
  const [coverage, setCoverage] = useState<ReturnType<typeof auditMbti>>([]);
  const [isOpen, setIsOpen] = useState(true);
  const [tab, setTab] = useState<'vectors' | 'bucket64' | 'audit15' | 'batchCalib'>('audit15');

  // Batch Calibrator state
  const batchInputRef = useRef<HTMLInputElement | null>(null);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: 0, accepted: 0, rejected: 0 });
  const [batchReport, setBatchReport] = useState<BatchCalibrationReport | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [selectedSimBucket, setSelectedSimBucket] = useState<PhysiqueBucketKey>('h1_s1');
  const [copiedJson, setCopiedJson] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const allAuditPass = ALL_BUCKET_KEYS.every((bk) => {
    const a = ROSTER.audit[bk];
    return (
      a &&
      a.count === 64 &&
      a.maxRatePct <= 6.5 &&
      a.subClusterCounts.cute === 16 &&
      a.subClusterCounts.chic === 16 &&
      a.subClusterCounts.sharp === 16 &&
      a.subClusterCounts.warm === 16
    );
  });

  const runBatchCalibration = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setBatchError('이미지 파일(JPG/PNG/WebP)을 선택하거나 드래그해 주세요.');
      return;
    }

    setBatchError(null);
    setBatchReport(null);
    setIsBatchRunning(true);
    setBatchProgress({ done: 0, total: files.length, accepted: 0, rejected: 0 });

    const acceptedVectors: FeatureVector8[] = [];
    const rejectedOutcomes: BatchCalibrationPhotoOutcome[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const outcome = await extractSinglePhotoForCalibration(files[i]);
        if (outcome.accepted && outcome.features8) {
          acceptedVectors.push(outcome.features8);
        } else {
          rejectedOutcomes.push(outcome);
        }
        setBatchProgress({
          done: i + 1,
          total: files.length,
          accepted: acceptedVectors.length,
          rejected: rejectedOutcomes.length,
        });
      }

      if (acceptedVectors.length < 3) {
        setBatchError(
          `품질 게이트(단독 얼굴 · 충분한 얼굴 크기)를 통과한 사진이 ${acceptedVectors.length}장뿐입니다. 최소 3장(권장 30~50장) 이상의 얼굴 사진을 투입해 주세요.`
        );
        return;
      }

      const { axes, summaries } = computeTrimmedCalibrationStats(acceptedVectors, 0.05);
      const payload = {
        version: 2,
        source: 'browser-batch-trimmed-5pct',
        generatedAt: new Date().toISOString(),
        sampleCount: acceptedVectors.length,
        trimFraction: 0.05,
        axes,
      };

      setBatchReport({
        totalFiles: files.length,
        acceptedVectors,
        rejectedOutcomes,
        axes,
        summaries,
        generatedJson: JSON.stringify(payload, null, 2) + '\n',
      });
    } catch (err) {
      setBatchError(
        err instanceof Error ? err.message : '일괄 캘리브레이션 중 오류가 발생했습니다.'
      );
    } finally {
      setIsBatchRunning(false);
      if (batchInputRef.current) batchInputRef.current.value = '';
    }
  };

  const handleDownloadCalibrationJson = () => {
    if (!batchReport) return;
    const blob = new Blob([batchReport.generatedJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calibration.generated.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyCalibrationJson = async () => {
    if (!batchReport) return;
    try {
      await navigator.clipboard.writeText(batchReport.generatedJson);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = batchReport.generatedJson;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  // Compute simulated Pokemon distribution for the active batchReport & selectedSimBucket
  const batchDistribution = (() => {
    if (!batchReport) return null;
    const counts = new Map<number, { name: string; count: number; faceShape: string; eyeType: string }>();
    for (const vec8 of batchReport.acceptedVectors) {
      const raw10 = combineFeatures10(vec8, 0, 0);
      const z = standardizeFeatures(raw10, batchReport.axes);
      const top = scoreBucketForZ(selectedSimBucket, z)[0];
      if (!top) continue;
      const existing = counts.get(top.species.id);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(top.species.id, {
          name: top.species.koName,
          count: 1,
          faceShape: top.species.faceShape,
          eyeType: top.species.eyeType,
        });
      }
    }
    const sorted = Array.from(counts.entries())
      .map(([id, info]) => ({
        id,
        ...info,
        pct: (info.count / batchReport.acceptedVectors.length) * 100,
      }))
      .sort((a, b) => b.count - a.count || a.id - b.id);
    return {
      uniqueCount: sorted.length,
      totalSamples: batchReport.acceptedVectors.length,
      rows: sorted,
    };
  })();

  return (
    <aside
      id="developer-debug-panel"
      className="mx-auto my-4 max-w-[480px] overflow-hidden  border border-[#2C313D] bg-[#161922] text-[#E6E9F0] "
    >
      {/* Header Bar */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between bg-[#1F2430] px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <span>■</span>
          <span className="font-mono-num text-[11.5px] font-bold tracking-wide text-white">
            DEV CALIBRATION &amp; ROSTER AUDIT (?debug=1)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {allAuditPass ? (
            <span className="inline-flex items-center gap-1  bg-[#163B2C] px-2 py-0.5 text-[10px] font-bold text-[#6CE4A6]">
              <span>■</span>
              15×64 PASS
            </span>
          ) : (
            <span className="inline-flex items-center gap-1  bg-[#4A1C1C] px-2 py-0.5 text-[10px] font-bold text-[#FF8A80]">
              <span>×</span>
              CHECK
            </span>
          )}
          {isOpen ? (
            <span>▲</span>
          ) : (
            <span>▼</span>
          )}
        </div>
      </button>

      {isOpen && (
        <div className="p-4">
          <details className="mb-3 text-xs">
            <summary>MBTI × 15체격 커버리지</summary>
            <p>각 체격의 전체 후보 기준 원형 64개를 입력했을 때 1위로 나온 서로 다른 종 수입니다. 실제 이용자 분포와 다를 수 있습니다.</p>
            <button onClick={()=>setCoverage(auditMbti('spec'))}>원안 계산</button>
            <button onClick={()=>setCoverage(auditMbti('uniform'))}>균등안 계산</button>
            {coverage.map(row=><details key={row.bucket}>
              <summary>{row.bucket} · 전체 {row.active}/64종</summary>
              <div className="grid grid-cols-2">{row.counts.map(c=><span key={c.type}>{c.type} {c.distinct}종</span>)}</div>
            </details>)}
          </details>
          {/* Tabs */}
          <div className="grid grid-cols-4 gap-1  bg-[#0F1118] p-1 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setTab('vectors')}
              className={`cursor-pointer  py-1.5 ${
                tab === 'vectors' ? 'bg-[#2C3242] text-white' : 'text-[#8C95AA]'
              }`}
            >
              1·2단계 x/z
            </button>
            <button
              type="button"
              onClick={() => setTab('bucket64')}
              className={`cursor-pointer  py-1.5 ${
                tab === 'bucket64' ? 'bg-[#2C3242] text-white' : 'text-[#8C95AA]'
              }`}
            >
              64종 순위
            </button>
            <button
              type="button"
              onClick={() => setTab('audit15')}
              className={`cursor-pointer  py-1.5 ${
                tab === 'audit15' ? 'bg-[#2C3242] text-white' : 'text-[#8C95AA]'
              }`}
            >
              15버킷 감사
            </button>
            <button
              id="tab-debug-batch-calibration"
              type="button"
              onClick={() => setTab('batchCalib')}
              className={`cursor-pointer  py-1.5 ${
                tab === 'batchCalib' ? 'bg-[#E5483F] text-white' : 'text-[#FFB4A8]'
              }`}
            >
              실측 배치
            </button>
          </div>

          {/* Tab 1: Stage 1 & 2 x/z vectors */}
          {tab === 'vectors' && (
            <div className="mt-3 space-y-3">
              {!analysis ? (
                <p className=" bg-[#1E222E] p-3 text-[12px] text-[#9BA3B5]">
                  아직 분석 결과가 없습니다. 얼굴 분석(또는 샘플 벡터 체험)을 실행하면 1단계
                  체격 버킷 및 2단계 10차원 x/z 벡터가 여기에 표시됩니다.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2  bg-[#1E222E] p-3 font-mono-num text-[11px]">
                    <div>
                      <span className="text-[#8C95AA]">bucketKey:</span>{' '}
                      <strong className="text-[#FF8A80]">{analysis.physique.bucketKey}</strong>
                    </div>
                    <div>
                      <span className="text-[#8C95AA]">heightZ:</span>{' '}
                      <strong>{analysis.physique.heightZ.toFixed(3)}</strong>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[#8C95AA]">impression:</span>{' '}
                      <strong className="font-sans text-[#6CE4A6]">
                        {analysis.impressionSummary.summaryBadge} ({analysis.impressionSummary.mouthVibeLabel})
                      </strong>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-auto  border border-[#2A3040]">
                    <table className="w-full text-left font-mono-num text-[11px]">
                      <thead className="sticky top-0 bg-[#1F2430] text-[#9BA3B5]">
                        <tr>
                          <th className="px-2.5 py-2">Axis</th>
                          <th className="px-2 py-2 text-right">x (raw)</th>
                          <th className="px-2 py-2 text-right">z (std)</th>
                          <th className="px-2 py-2 text-right">p1</th>
                          <th className="px-2 py-2 text-right">W</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#252A38]">
                        {AXIS_CALIBRATION.map((ax) => {
                          const xVal = analysis.rawFeatures[ax.index];
                          const zVal = analysis.zVector[ax.index];
                          const pVal = analysis.topMatch.species.prototype[ax.index];
                          const isTopReason = analysis.topReasonAxes.some(
                            (r) => r.axisIndex === ax.index
                          );
                          return (
                            <tr
                              key={ax.key}
                              className={isTopReason ? 'bg-[#2B2027]' : 'bg-[#161922]'}
                            >
                              <td className="px-2.5 py-1.5">
                                <span className="font-sans text-[11px] font-semibold text-white">
                                  {ax.key}
                                </span>
                                {isTopReason && (
                                  <span className="ml-1 rounded bg-[#E5483F] px-1 text-[9px] text-white">
                                    TOP
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-1.5 text-right text-[#C7CDD9]">
                                {xVal.toFixed(3)}
                              </td>
                              <td className="px-2 py-1.5 text-right font-bold text-[#7FD4FF]">
                                {zVal >= 0 ? `+${zVal.toFixed(2)}` : zVal.toFixed(2)}
                              </td>
                              <td className="px-2 py-1.5 text-right text-[#A8B1C4]">
                                {pVal >= 0 ? `+${pVal.toFixed(2)}` : pVal.toFixed(2)}
                              </td>
                              <td className="px-2 py-1.5 text-right text-[#8C95AA]">
                                {FEATURE_WEIGHTS[ax.index].toFixed(1)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab 2: Full 64-species ranked table */}
          {tab === 'bucket64' && (
            <div className="mt-3">
              {!analysis ? (
                <p className=" bg-[#1E222E] p-3 text-[12px] text-[#9BA3B5]">
                  분석 실행 후 현재 버킷의 64종 전체 거리·바이어스·코사인·일치율 순위표가 표시됩니다.
                </p>
              ) : (
                <>
                  <p className="mb-2 font-mono-num text-[11px] text-[#9BA3B5]">
                    Bucket <strong className="text-white">{analysis.physique.bucketKey}</strong> ·{' '}
                    raw = 0.45·rbf + 0.55·cos · bias∈[-1,+1]
                  </p>
                  <div className="max-h-80 overflow-auto  border border-[#2A3040]">
                    <table className="w-full text-left font-mono-num text-[10px]">
                      <thead className="sticky top-0 bg-[#1F2430] text-[#9BA3B5]">
                        <tr>
                          <th className="px-1.5 py-2">#</th>
                          <th className="px-1.5 py-2">포켓몬</th>
                          <th className="px-1.5 py-2">tags</th>
                          <th className="px-1.5 py-2 text-right">d_W</th>
                          <th className="px-1.5 py-2 text-right">bias</th>
                          <th className="px-1.5 py-2 text-right">cos</th>
                          <th className="px-1.5 py-2 text-right">sync</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#252A38]">
                        {analysis.allRanked64.map((item) => (
                          <tr
                            key={item.species.id}
                            className={item.species.id === analysis.topMatch.species.id ? 'bg-[#251E26]' : 'bg-[#161922]'}
                          >
                            <td className="px-1.5 py-1.5 text-[#8C95AA]">{item.rank}</td>
                            <td className="px-1.5 py-1.5 font-sans text-[11px] font-semibold text-white">
                              {item.species.koName} · {audienceById[item.species.id]}
                              {!eligible(item.species.id,analysis.physique.gender) ? ' (제외)' :
                                item.species.id === analysis.topMatch.species.id ? ' (선정)' : ''}
                            </td>
                            <td className="px-1.5 py-1.5 text-[#9BA3B5]">
                              {item.species.faceShape}/{item.species.eyeType}
                            </td>
                            <td className="px-1.5 py-1.5 text-right">{item.dW.toFixed(2)}</td>
                            <td className="px-1.5 py-1.5 text-right text-[#A8B1C4]">
                              {item.bias >= 0 ? `+${item.bias.toFixed(2)}` : item.bias.toFixed(2)}
                            </td>
                            <td className="px-1.5 py-1.5 text-right text-[#7FD4FF]">
                              {item.cos.toFixed(2)}
                            </td>
                            <td className="px-1.5 py-1.5 text-right font-bold text-[#6CE4A6]">
                              {item.syncRate}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab 3: Global 15-Bucket Roster Audit */}
          {tab === 'audit15' && (
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1  bg-[#1E222E] px-3 py-2 font-mono-num text-[10.5px]">
                <span>
                  Seed: <strong className="text-white">{ROSTER.totalSpecies}종</strong>
                </span>
                <span>
                  Matrix: <strong className="text-[#6CE4A6]">{ROSTER.bucketCount}×{ROSTER.speciesPerBucket}</strong>
                </span>
                <span>
                  Bias: <strong className="text-[#7FD4FF]">[-1.0, +1.0]</strong>
                </span>
              </div>

              <div className="max-h-80 overflow-auto  border border-[#2A3040]">
                <table className="w-full text-left font-mono-num text-[10.5px]">
                  <thead className="sticky top-0 bg-[#1F2430] text-[#9BA3B5]">
                    <tr>
                      <th className="px-2 py-2">Bucket</th>
                      <th className="px-1.5 py-2 text-right">N</th>
                      <th className="px-1.5 py-2 text-center">cu/ch/sh/wa</th>
                      <th className="px-2 py-2 text-right">MC min~max</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#252A38]">
                    {ALL_BUCKET_KEYS.map((bk) => {
                      const a = ROSTER.audit[bk];
                      const ok = a.count === 64 && a.maxRatePct <= 6.5;
                      const isActive = analysis?.physique.bucketKey === bk;
                      return (
                        <tr
                          key={bk}
                          className={isActive ? 'bg-[#29212A]' : 'bg-[#161922]'}
                        >
                          <td className="px-2 py-1.5 font-bold text-white">
                            {bk}
                            {isActive && (
                              <span className="ml-1 rounded bg-[#E5483F] px-1 text-[9px]">
                                NOW
                              </span>
                            )}
                          </td>
                          <td
                            className={`px-1.5 py-1.5 text-right font-bold ${
                              a.count === 64 ? 'text-[#6CE4A6]' : 'text-[#FF8A80]'
                            }`}
                          >
                            {a.count}
                          </td>
                          <td className="px-1.5 py-1.5 text-center text-[#C7CDD9]">
                            {a.subClusterCounts.cute}/{a.subClusterCounts.chic}/
                            {a.subClusterCounts.sharp}/{a.subClusterCounts.warm}
                          </td>
                          <td
                            className={`px-2 py-1.5 text-right font-semibold ${
                              ok ? 'text-[#7FD4FF]' : 'text-[#FF8A80]'
                            }`}
                          >
                            {a.minRatePct.toFixed(2)}% ~ {a.maxRatePct.toFixed(2)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-[10.5px] leading-relaxed text-[#8C95AA]">
                * 의미 태그(faceShape·eyeType·mouthVibe) + ±0.25 타이브레이크 + bias∈[-1,+1] +
                0.45·rbf+0.55·cos 기준 4,000샘플 몬테카를로 감사 결과.
              </p>
            </div>
          )}

          {/* Tab 4: In-Browser 50-Photo Batch Calibrator */}
          {tab === 'batchCalib' && (
            <div id="batch-calibrator-section" className="mt-3 space-y-3">
              <div className=" bg-[#1E222E] p-3 text-[11.5px] leading-relaxed text-[#C7CDD9]">
                <p className="font-bold text-white">[실측 캘리브레이션 배치 도구]</p>
                <p className="mt-1 text-[#9BA3B5]">
                  로컬 폴더의 정면 얼굴 사진 10~100장을 한 번에 선택/드롭하면 브라우저
                  메모리에서 런타임 엔진(<code className="font-mono-num">landmarks.ts + features.ts</code>)으로
                  순차 분석해 상·하위 5% 절사 <code className="font-mono-num">mu/sigma</code>를
                  산출합니다. (서버 전송 0%, 즉시 URL 해제)
                </p>
                <p className="mt-1 font-mono-num text-[10.5px] text-[#7FD4FF]">
                  현재 로드됨: {CALIBRATION_DATA.source} (N={CALIBRATION_DATA.sampleCount})
                </p>
              </div>

              <input
                ref={batchInputRef}
                id="input-batch-calibration-files"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files) void runBatchCalibration(e.target.files);
                }}
                className="hidden"
              />

              {/* Drag & Drop / Multi-Select Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  if (e.dataTransfer.files?.length) {
                    void runBatchCalibration(e.dataTransfer.files);
                  }
                }}
                onClick={() => {
                  if (!isBatchRunning) batchInputRef.current?.click();
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isBatchRunning) {
                    batchInputRef.current?.click();
                  }
                }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1.5  border-2 border-dashed px-4 py-5 text-center transition-colors ${
                  isDragOver
                    ? 'border-[#E5483F] bg-[#2D1F24]'
                    : 'border-[#384052] bg-[#1A1E29] hover:border-[#6CE4A6]'
                }`}
              >
                {isBatchRunning ? (
                  <>
                    <span>■</span>
                    <p className="font-mono-num text-[12px] font-bold text-white">
                      분석 중 {batchProgress.done} / {batchProgress.total}장 (통과{' '}
                      {batchProgress.accepted} · 제외 {batchProgress.rejected})
                    </p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden  bg-[#0F1118]">
                      <div
                        className="h-full bg-[#6CE4A6] transition-all"
                        style={{
                          width: `${
                            batchProgress.total > 0
                              ? Math.round((batchProgress.done / batchProgress.total) * 100)
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <span>열기</span>
                    <p className="text-[12px] font-bold text-white">
                      정면 얼굴 사진 10~100장 다중 선택 또는 드래그앤드롭
                    </p>
                    <p className="text-[10.5px] text-[#8C95AA]">
                      단독 얼굴 · 얼굴 크기 자동 필터링 · 기울기 자동 보정
                    </p>
                  </>
                )}
              </div>

              {batchError && (
                <p className=" bg-[#3A1E22] px-3 py-2 text-[11.5px] text-[#FF9B95]">
                  {batchError}
                </p>
              )}

              {batchReport && (
                <div className="space-y-3">
                  {/* Gate summary */}
                  <div className="flex items-center justify-between  bg-[#163B2C]/60 px-3 py-2 font-mono-num text-[11px] text-[#6CE4A6]">
                    <span>
                      유효 샘플: <strong>{batchReport.acceptedVectors.length}장</strong> / 전체{' '}
                      {batchReport.totalFiles}장
                    </span>
                    <span>제외: {batchReport.rejectedOutcomes.length}장</span>
                  </div>

                  {/* 8-Axis Trimmed mu/sigma Table */}
                  <div className="max-h-56 overflow-auto  border border-[#2A3040]">
                    <table className="w-full text-left font-mono-num text-[10px]">
                      <thead className="sticky top-0 bg-[#1F2430] text-[#9BA3B5]">
                        <tr>
                          <th className="px-2 py-1.5">Axis</th>
                          <th className="px-1.5 py-1.5 text-right">mu</th>
                          <th className="px-1.5 py-1.5 text-right">sigma</th>
                          <th className="px-1.5 py-1.5 text-right">p10~p90</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#252A38]">
                        {FACIAL_AXIS_KEYS.map((key) => {
                          const s = batchReport.summaries[key];
                          return (
                            <tr key={key} className="bg-[#161922]">
                              <td className="px-2 py-1.5 font-sans font-semibold text-white">
                                {key}
                              </td>
                              <td className="px-1.5 py-1.5 text-right font-bold text-[#6CE4A6]">
                                {s.mu.toFixed(4)}
                              </td>
                              <td className="px-1.5 py-1.5 text-right text-[#7FD4FF]">
                                {s.sigma.toFixed(4)}
                              </td>
                              <td className="px-1.5 py-1.5 text-right text-[#9BA3B5]">
                                {s.p10.toFixed(2)} ~ {s.p90.toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Download & Copy JSON Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadCalibrationJson}
                      className="flex cursor-pointer items-center justify-center gap-1.5  bg-[#E5483F] px-3 py-2 text-[11.5px] font-bold text-white hover:bg-[#CE3B32]"
                    >
                      <span>저장</span>
                      calibration.generated.json 저장
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCalibrationJson}
                      className="flex cursor-pointer items-center justify-center gap-1.5  border border-[#384052] bg-[#1F2430] px-3 py-2 text-[11.5px] font-bold text-white hover:bg-[#2C3242]"
                    >
                      {copiedJson ? (
                        <>
                          <span>■</span>
                          JSON 복사됨
                        </>
                      ) : (
                        <>
                          <span>복사</span>
                          JSON 복사
                        </>
                      )}
                    </button>
                  </div>

                  {/* Real-Sample Pokemon Distribution Preview */}
                  {batchDistribution && (
                    <div className=" border border-[#2A3040] bg-[#1A1E29] p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold text-white">
                          실측 포켓몬 출현 분포 ({batchDistribution.uniqueCount}종 분산 /{' '}
                          {batchDistribution.totalSamples}장)
                        </p>
                        <select
                          aria-label="시뮬레이션 버킷 선택"
                          value={selectedSimBucket}
                          onChange={(e) =>
                            setSelectedSimBucket(e.target.value as PhysiqueBucketKey)
                          }
                          className="font-mono-num  border border-[#384052] bg-[#0F1118] px-2 py-1 text-[10.5px] text-white"
                        >
                          {ALL_BUCKET_KEYS.map((bk) => (
                            <option key={bk} value={bk}>
                              {bk}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mt-2 max-h-44 overflow-auto">
                        <table className="w-full text-left font-mono-num text-[10.5px]">
                          <tbody className="divide-y divide-[#252A38]">
                            {batchDistribution.rows.map((row) => (
                              <tr key={row.id}>
                                <td className="py-1 font-sans font-semibold text-white">
                                  {row.name}
                                </td>
                                <td className="py-1 text-[#8C95AA]">
                                  {row.faceShape}/{row.eyeType}
                                </td>
                                <td className="py-1 text-right font-bold text-[#6CE4A6]">
                                  {row.count}장 ({row.pct.toFixed(1)}%)
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
