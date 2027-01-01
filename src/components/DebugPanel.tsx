import { Bug, CheckCircle2, ChevronDown, ChevronUp, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ALL_BUCKET_KEYS, ROSTER } from '../data/roster';
import { AXIS_CALIBRATION } from '../engine/calibration';
import { FEATURE_WEIGHTS } from '../engine/matcher';
import type { MatchAnalysisResult } from '../types/poketing';

interface DebugPanelProps {
  analysis: MatchAnalysisResult | null;
}

export function DebugPanel({ analysis }: DebugPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [tab, setTab] = useState<'vectors' | 'bucket64' | 'audit15'>('audit15');

  const allAuditPass = ALL_BUCKET_KEYS.every((bk) => {
    const a = ROSTER.audit[bk];
    return (
      a &&
      a.count === 64 &&
      a.minRatePct >= 0.8 &&
      a.maxRatePct <= 2.6 &&
      a.subClusterCounts.cute === 16 &&
      a.subClusterCounts.chic === 16 &&
      a.subClusterCounts.sharp === 16 &&
      a.subClusterCounts.warm === 16
    );
  });

  return (
    <aside
      id="developer-debug-panel"
      className="mx-auto my-4 max-w-[480px] overflow-hidden rounded-2xl border border-[#2C313D] bg-[#161922] text-[#E6E9F0] shadow-xl"
    >
      {/* Header Bar */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between bg-[#1F2430] px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <Bug className="h-4 w-4 text-[#FF8A80]" />
          <span className="font-mono-num text-[12px] font-bold tracking-wide text-white">
            DEV CALIBRATION &amp; ROSTER AUDIT (?debug=1)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {allAuditPass ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#163B2C] px-2 py-0.5 text-[10px] font-bold text-[#6CE4A6]">
              <CheckCircle2 className="h-3 w-3" />
              15×64 PASS
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#4A1C1C] px-2 py-0.5 text-[10px] font-bold text-[#FF8A80]">
              <XCircle className="h-3 w-3" />
              CHECK
            </span>
          )}
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-[#9BA3B5]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#9BA3B5]" />
          )}
        </div>
      </button>

      {isOpen && (
        <div className="p-4">
          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#0F1118] p-1 text-[11.5px] font-bold">
            <button
              type="button"
              onClick={() => setTab('vectors')}
              className={`cursor-pointer rounded-lg py-1.5 ${
                tab === 'vectors' ? 'bg-[#2C3242] text-white' : 'text-[#8C95AA]'
              }`}
            >
              1·2단계 x/z
            </button>
            <button
              type="button"
              onClick={() => setTab('bucket64')}
              className={`cursor-pointer rounded-lg py-1.5 ${
                tab === 'bucket64' ? 'bg-[#2C3242] text-white' : 'text-[#8C95AA]'
              }`}
            >
              버킷 64종 순위
            </button>
            <button
              type="button"
              onClick={() => setTab('audit15')}
              className={`cursor-pointer rounded-lg py-1.5 ${
                tab === 'audit15' ? 'bg-[#2C3242] text-white' : 'text-[#8C95AA]'
              }`}
            >
              15버킷 감사
            </button>
          </div>

          {/* Tab 1: Stage 1 & 2 x/z vectors */}
          {tab === 'vectors' && (
            <div className="mt-3 space-y-3">
              {!analysis ? (
                <p className="rounded-xl bg-[#1E222E] p-3 text-[12px] text-[#9BA3B5]">
                  아직 분석 결과가 없습니다. 얼굴 분석(또는 샘플 벡터 체험)을 실행하면 1단계
                  체격 버킷 및 2단계 10차원 x/z 벡터가 여기에 표시됩니다.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#1E222E] p-3 font-mono-num text-[11.5px]">
                    <div>
                      <span className="text-[#8C95AA]">bucketKey:</span>{' '}
                      <strong className="text-[#FF8A80]">{analysis.physique.bucketKey}</strong>
                    </div>
                    <div>
                      <span className="text-[#8C95AA]">heightZ:</span>{' '}
                      <strong>{analysis.physique.heightZ.toFixed(3)}</strong>
                    </div>
                    <div>
                      <span className="text-[#8C95AA]">heightTier:</span>{' '}
                      <strong>
                        {analysis.physique.heightTier} ({analysis.physique.heightLabel})
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#8C95AA]">silhouette:</span>{' '}
                      <strong>
                        {analysis.physique.silhouette} ({analysis.physique.silhouetteLabel})
                      </strong>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-auto rounded-xl border border-[#2A3040]">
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
                <p className="rounded-xl bg-[#1E222E] p-3 text-[12px] text-[#9BA3B5]">
                  분석 실행 후 현재 버킷의 64종 전체 거리·바이어스·일치율 순위표가 표시됩니다.
                </p>
              ) : (
                <>
                  <p className="mb-2 font-mono-num text-[11px] text-[#9BA3B5]">
                    Bucket <strong className="text-white">{analysis.physique.bucketKey}</strong> ·{' '}
                    {analysis.allRanked64.length}종 전체 순위
                  </p>
                  <div className="max-h-80 overflow-auto rounded-xl border border-[#2A3040]">
                    <table className="w-full text-left font-mono-num text-[10.5px]">
                      <thead className="sticky top-0 bg-[#1F2430] text-[#9BA3B5]">
                        <tr>
                          <th className="px-2 py-2">#</th>
                          <th className="px-2 py-2">포켓몬</th>
                          <th className="px-1.5 py-2">cls</th>
                          <th className="px-1.5 py-2 text-right">d_W</th>
                          <th className="px-1.5 py-2 text-right">bias</th>
                          <th className="px-1.5 py-2 text-right">effD</th>
                          <th className="px-2 py-2 text-right">sync</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#252A38]">
                        {analysis.allRanked64.map((item) => (
                          <tr
                            key={item.species.id}
                            className={item.rank <= 3 ? 'bg-[#251E26]' : 'bg-[#161922]'}
                          >
                            <td className="px-2 py-1.5 text-[#8C95AA]">{item.rank}</td>
                            <td className="px-2 py-1.5 font-sans text-[11px] font-semibold text-white">
                              {item.species.koName}
                            </td>
                            <td className="px-1.5 py-1.5 text-[#9BA3B5]">
                              {item.species.subCluster}
                            </td>
                            <td className="px-1.5 py-1.5 text-right">{item.dW.toFixed(2)}</td>
                            <td className="px-1.5 py-1.5 text-right text-[#A8B1C4]">
                              {item.bias >= 0 ? `+${item.bias.toFixed(2)}` : item.bias.toFixed(2)}
                            </td>
                            <td className="px-1.5 py-1.5 text-right">
                              {item.effectiveDist.toFixed(2)}
                            </td>
                            <td className="px-2 py-1.5 text-right font-bold text-[#6CE4A6]">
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
              <div className="flex items-center justify-between rounded-xl bg-[#1E222E] px-3 py-2 font-mono-num text-[11px]">
                <span>
                  Total Seed: <strong className="text-white">{ROSTER.totalSpecies}종</strong>
                </span>
                <span>
                  Matrix: <strong className="text-[#6CE4A6]">{ROSTER.bucketCount} × {ROSTER.speciesPerBucket}</strong>
                </span>
              </div>

              <div className="max-h-80 overflow-auto rounded-xl border border-[#2A3040]">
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
                      const ok = a.count === 64 && a.minRatePct >= 0.8 && a.maxRatePct <= 2.6;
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
                * 각 버킷당 시드 고정 표준정규 난수 z~N(0,I₁₀) 4,000샘플 Coordinate Ascent
                균등화 결과 (목표 1.56%, 허용 0.80%~2.60%).
              </p>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
