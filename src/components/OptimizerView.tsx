import React, { useMemo, useState } from 'react';
import { Box, RotateCcw, Sparkles } from 'lucide-react';
import { CLASSROOM_DATA, MODEL_ASSUMPTIONS } from '../data/classroomData';
import {
  evaluateHeight,
  getMaxHeightForClearance,
  getSensitivityTable,
  threeWindowCenterlineScore,
} from '../math/windowModel';
import {
  DerivativeCurveDiagram,
  FrameTradeoffBarDiagram,
  LimitingRayDiagram,
  RadiantStripDiagram,
  WallCompareDiagram,
} from './WindowDiagrams';

type BayMode = 'panel-b' | 'panel-c';

interface OptimizerViewProps {
  onOpen3D?: () => void;
}

export const OptimizerView: React.FC<OptimizerViewProps> = ({ onOpen3D }) => {
  const [clearanceM, setClearanceM] = useState(0.5);
  const [heightM, setHeightM] = useState(2.69);
  const [bayMode, setBayMode] = useState<BayMode>('panel-b');

  const maxHeightM = useMemo(() => {
    return Math.round(getMaxHeightForClearance(clearanceM) * 100) / 100;
  }, [clearanceM]);

  const effectiveH = Math.min(heightM, maxHeightM);
  const ev = useMemo(() => evaluateHeight(effectiveH), [effectiveH]);
  const sensitivity = useMemo(() => getSensitivityTable(), []);

  const equalCenters = [CLASSROOM_DATA.widthM / 6, CLASSROOM_DATA.widthM / 2, (5 * CLASSROOM_DATA.widthM) / 6];
  const oldCenters = [1.655, 4.035, 6.415];
  const activeCenters = bayMode === 'panel-b' ? equalCenters : oldCenters;

  const baseRear3 = threeWindowCenterlineScore(11.8, 2.3, oldCenters);
  const activeRear3 = threeWindowCenterlineScore(11.8, effectiveH, activeCenters);
  const rear3GainPct = (activeRear3 / baseRear3 - 1) * 100;

  const sideMargin = activeCenters[0] - ev.widthM / 2;
  const innerGap = activeCenters[1] - activeCenters[0] - ev.widthM;
  const maxSideDist = Math.max(sideMargin, innerGap / 2);

  const handleClearanceChange = (val: number) => {
    setClearanceM(val);
    const newMax = Math.round(getMaxHeightForClearance(val) * 100) / 100;
    if (heightM > newMax) setHeightM(newMax);
  };

  return (
    <div className="space-y-10 animate-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E5E0E] mb-1">Unified Interactive Calculus Lab</p>
          <h1 className="text-3xl font-semibold text-[#181E29]">Window Height & Spacing Optimizer</h1>
          <p className="text-sm text-[#5A6475] mt-1 max-w-2xl">
            Every control below adjusts the single radiant-strip model with fixed glass area{' '}
            <span className="font-mono font-medium text-[#181E29]">a = 2.783 m²</span> per window (<span className="font-mono">w = a / h</span>).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpen3D && (
            <button
              type="button"
              onClick={onOpen3D}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#C77B1B] rounded-lg hover:bg-[#A66514] transition-colors cursor-pointer"
            >
              <Box className="w-3.5 h-3.5" />
              Open 3D Lab
            </button>
          )}
          <button
            type="button"
            onClick={() => setHeightM(maxHeightM)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E4068] rounded-lg hover:bg-[#163050] transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Jump to Optimal ({maxHeightM.toFixed(2)} m)
          </button>
          <button
            type="button"
            onClick={() => {
              setClearanceM(0.5);
              setHeightM(2.3);
              setBayMode('panel-b');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Baseline (2.30 m)
          </button>
        </div>
      </div>

      {/* Controls + Live Readouts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E2E5EC] rounded-2xl p-6 space-y-6">
          {/* Beam Clearance */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor="clearance-slider" className="text-sm font-medium text-[#181E29]">
                Top structural clearance
              </label>
              <span className="font-mono text-sm font-semibold text-[#1E4068] tabular-nums">
                {clearanceM.toFixed(2)} m
              </span>
            </div>
            <input
              id="clearance-slider"
              type="range"
              min={0.3}
              max={0.89}
              step={0.01}
              value={clearanceM}
              onChange={(e) => handleClearanceChange(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-[11px] font-mono text-[#5A6475]">
              <span>0.30 m</span>
              <span>Assumed: 0.50 m</span>
              <span>Existing: 0.89 m</span>
            </div>
          </div>

          {/* Window Height h */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor="height-slider" className="text-sm font-medium text-[#181E29]">
                Window height <span className="font-mono">h</span>
              </label>
              <span className="font-mono text-sm font-semibold text-[#9E5E0E] tabular-nums">
                {effectiveH.toFixed(2)} m  (w = {ev.widthM.toFixed(3)} m)
              </span>
            </div>
            <input
              id="height-slider"
              type="range"
              min={1.5}
              max={maxHeightM}
              step={0.01}
              value={effectiveH}
              onChange={(e) => setHeightM(parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-[11px] font-mono text-[#5A6475]">
              <span>1.50 m</span>
              <span>Base: 2.30 m</span>
              <span>h_max: {maxHeightM.toFixed(2)} m</span>
            </div>
          </div>

          {/* Bay Layout Toggle */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#181E29]">Three-window horizontal layout</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBayMode('panel-b')}
                className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                  bayMode === 'panel-b'
                    ? 'bg-[#EDF2F8] border-[#1E4068] text-[#1E4068]'
                    : 'bg-white border-[#CBD1DC] text-[#5A6475] hover:bg-[#F7F8FA]'
                }`}
              >
                <div className="font-semibold">Panel B (Equal Bays)</div>
                <div className="font-mono text-[10.5px] mt-0.5">1.345 · 4.035 · 6.725 m</div>
              </button>
              <button
                type="button"
                onClick={() => setBayMode('panel-c')}
                className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                  bayMode === 'panel-c'
                    ? 'bg-[#EDF2F8] border-[#1E4068] text-[#1E4068]'
                    : 'bg-white border-[#CBD1DC] text-[#5A6475] hover:bg-[#F7F8FA]'
                }`}
              >
                <div className="font-semibold">Panel C (Old Centers)</div>
                <div className="font-mono text-[10.5px] mt-0.5">1.655 · 4.035 · 6.415 m</div>
              </button>
            </div>
          </div>

          {/* Live Numeric Summary */}
          <div className="pt-4 border-t border-[#E2E5EC] grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#5A6475]">1-pane rear gain (11.80 m)</p>
              <p className="font-mono text-lg font-semibold text-[#1E4068] tabular-nums">
                {ev.rearGainPercent >= 0 ? `+${ev.rearGainPercent.toFixed(2)}%` : `${ev.rearGainPercent.toFixed(2)}%`}
              </p>
            </div>
            <div>
              <p className="text-[#5A6475]">3-pane rear centerline</p>
              <p className="font-mono text-lg font-semibold text-[#9E5E0E] tabular-nums">
                {rear3GainPct >= 0 ? `+${rear3GainPct.toFixed(2)}%` : `${rear3GainPct.toFixed(2)}%`}
              </p>
            </div>
            <div>
              <p className="text-[#5A6475]">Limiting ray angle θ</p>
              <p className="font-mono text-base font-semibold text-[#181E29] tabular-nums">
                {ev.limitingAngleDeg.toFixed(2)}°
              </p>
            </div>
            <div>
              <p className="text-[#5A6475]">Max sideways distance</p>
              <p className="font-mono text-base font-semibold text-[#181E29] tabular-nums">
                {maxSideDist.toFixed(3)} m
              </p>
            </div>
            <div>
              <p className="text-[#5A6475]">Total frame perimeter</p>
              <p className="font-mono text-base font-semibold text-[#181E29] tabular-nums">
                {ev.totalPerimeterM.toFixed(2)} m
                <span className="text-[11px] text-[#5A6475] ml-1">
                  ({ev.frameChangePercent >= 0 ? '+' : ''}{ev.frameChangePercent.toFixed(1)}%)
                </span>
              </p>
            </div>
            <div>
              <p className="text-[#5A6475]">Quotient Rule f′(h) at rear</p>
              <p className="font-mono text-sm font-semibold text-[#1E6B4F] tabular-nums">
                +{ev.derivativeAtRear.toFixed(5)} &gt; 0
              </p>
            </div>
          </div>
        </div>

        {/* Live Elevation + Curve */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E5EC] rounded-2xl p-6">
            <h2 className="text-base font-semibold text-[#181E29] mb-2">Exact-scale West wall comparison</h2>
            <WallCompareDiagram
              proposedHeightM={effectiveH}
              proposedCentersM={activeCenters}
              proposedLabel={bayMode === 'panel-b' ? 'Panel B · Equal Bays' : 'Panel C · Old Centers'}
            />
          </div>

          <div className="bg-white border border-[#E2E5EC] rounded-2xl p-6">
            <h2 className="text-base font-semibold text-[#181E29] mb-1">Strictly rising daylight curve up to ceiling limit</h2>
            <p className="text-xs text-[#5A6475] mb-3">
              Because d &gt; h everywhere in the back half, f′(h) never hits zero inside the feasible wall — the maximum is at h_max.
            </p>
            <DerivativeCurveDiagram activeHeightM={effectiveH} maxHeightM={maxHeightM} />
          </div>
        </div>
      </section>

      {/* Limiting Ray + Frame Tradeoff */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E2E5EC] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#181E29] mb-1">Limiting ray angle to rear 1.00 m desk</h2>
          <p className="text-xs text-[#5A6475] mb-3">
            Raising the window top from 3.30 m to {(1.0 + effectiveH).toFixed(2)} m changes tan θ = h / 11.80 from 11.03° to {ev.limitingAngleDeg.toFixed(2)}°.
          </p>
          <LimitingRayDiagram proposedHeightM={effectiveH} />
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E5EC] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#181E29] mb-1">Single-model frame perimeter check</h2>
            <p className="text-xs text-[#5A6475] mb-4">
              Equal glass area does not keep metal framing constant. Taller panes add modest perimeter length.
            </p>
            <FrameTradeoffBarDiagram activeHeightM={effectiveH} />
          </div>
        </div>
      </section>

      {/* Step-by-Step Calculus I Derivation + Strip Diagram */}
      <section className="bg-white border border-[#E2E5EC] rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-3">
          <p className="text-xs font-mono text-[#9E5E0E]">Calculus I Derivation</p>
          <h2 className="text-xl font-semibold text-[#181E29]">Why taller windows always score higher</h2>
          <ol className="space-y-2.5 text-sm text-[#5A6475] leading-relaxed list-decimal list-inside">
            <li>
              Hold each pane fixed: <span className="font-mono text-[#181E29]">a = 1.21 × 2.30 = 2.783 m²</span>, so{' '}
              <span className="font-mono text-[#181E29]">w = a / h</span>.
            </li>
            <li>
              Integrate horizontal glass strips <span className="font-mono text-[#181E29]">dz</span> with inverse-square{' '}
              <span className="font-mono text-[#181E29]">1/r²</span> and projection factors{' '}
              <span className="font-mono text-[#181E29]">(d/r)(z/r)</span>:
              <div className="mt-1.5 px-3 py-2 bg-[#F7F8FA] rounded-lg font-mono text-xs text-[#1E4068]">
                P(d, h) = w ∫₀ʰ [dz · d·z / (d² + z²)²] = [a / (2d)] · [h / (d² + h²)]
              </div>
            </li>
            <li>
              Differentiate <span className="font-mono text-[#181E29]">f(h) = h / (d² + h²)</span> using the Quotient Rule:
              <div className="mt-1.5 px-3 py-2 bg-[#F7F8FA] rounded-lg font-mono text-xs text-[#9E5E0E]">
                f′(h) = (d² − h²) / (d² + h²)² &gt; 0  for all  d ≥ 5.90 m &gt; h
              </div>
            </li>
            <li>
              By the Extreme Value Theorem, the maximum on <span className="font-mono text-[#181E29]">[2.30, {maxHeightM.toFixed(2)}]</span> occurs at the upper limit{' '}
              <span className="font-mono text-[#181E29]">h = {maxHeightM.toFixed(2)} m</span>.
            </li>
          </ol>
        </div>
        <div className="lg:col-span-6">
          <RadiantStripDiagram />
        </div>
      </section>

      {/* Sensitivity Table */}
      <section className="bg-white border border-[#E2E5EC] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E5EC]">
          <h2 className="text-base font-semibold text-[#181E29]">Height sensitivity table (fixed a = 2.783 m² per pane)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F8FA] border-b border-[#E2E5EC] text-xs font-medium text-[#5A6475]">
                <th className="py-2.5 px-5">Height h</th>
                <th className="py-2.5 px-4 text-right">Width w</th>
                <th className="py-2.5 px-4 text-right">Top Edge</th>
                <th className="py-2.5 px-4 text-right">Clearance</th>
                <th className="py-2.5 px-4 text-right">Mid Gain (5.90 m)</th>
                <th className="py-2.5 px-4 text-right">Rear Gain (11.80 m)</th>
                <th className="py-2.5 px-5 text-right">Frame Perim.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EC]">
              {sensitivity.map((row) => {
                const isOpt = Math.abs(row.heightM - 2.69) < 0.01;
                const isBase = Math.abs(row.heightM - 2.3) < 0.01;
                return (
                  <tr
                    key={row.heightM}
                    className={isOpt ? 'bg-[#FDF5E9]/70 font-medium' : isBase ? 'bg-[#EDF2F8]/50' : ''}
                  >
                    <td className="py-2.5 px-5 font-mono tabular-nums">
                      {row.heightM.toFixed(2)} m
                      {isBase && <span className="text-[10.5px] text-[#1E4068] ml-2 font-sans">baseline</span>}
                      {isOpt && <span className="text-[10.5px] text-[#9E5E0E] ml-2 font-sans">optimal (0.50 m clear)</span>}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{row.widthM.toFixed(3)} m</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{row.topM.toFixed(2)} m</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">{row.clearanceM.toFixed(2)} m</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {row.midGainPercent >= 0 ? `+${row.midGainPercent.toFixed(2)}%` : `${row.midGainPercent.toFixed(2)}%`}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#1E4068]">
                      {row.rearGainPercent >= 0 ? `+${row.rearGainPercent.toFixed(2)}%` : `${row.rearGainPercent.toFixed(2)}%`}
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{row.totalPerimeterM.toFixed(2)} m</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Model Assumptions */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[#181E29]">Model assumptions & scope</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODEL_ASSUMPTIONS.map((item) => (
            <div key={item.title} className="bg-white border border-[#E2E5EC] rounded-xl p-4 space-y-1.5">
              <h3 className="text-sm font-semibold text-[#181E29]">{item.title}</h3>
              <p className="text-xs text-[#5A6475] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
