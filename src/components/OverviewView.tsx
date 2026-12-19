import React from 'react';
import { ArrowRight, Box, CheckCircle2, FileText, Presentation, Sliders } from 'lucide-react';
import {
  CLASSROOM_DATA,
  GROUP_MEMBERS,
  LECTURE_HALL_CONTEXT,
  PRACTICAL_RECOMMENDATIONS,
  PROJECT_INFO,
  SESSION_1_READINGS,
} from '../data/classroomData';
import {
  evaluateHeight,
  getPanelLayouts,
  getSession1DropStats,
  verifyHorizontalWall,
} from '../math/windowModel';
import { WallCompareDiagram } from './WindowDiagrams';

interface OverviewViewProps {
  onNavigate: (tab: 'overview' | 'optimizer' | 'lab3d' | 'data' | 'slides' | 'report') => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  const drop = getSession1DropStats(SESSION_1_READINGS);
  const wallCheck = verifyHorizontalWall();
  const baseEval = evaluateHeight(CLASSROOM_DATA.windowHeightM);
  const optEval = evaluateHeight(2.69);
  const panels = getPanelLayouts();

  return (
    <div className="space-y-10 animate-settle">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-medium tracking-wide uppercase text-[#9E5E0E]">
            {PROJECT_INFO.institution} · {PROJECT_INFO.course}
          </p>
          <h1 className="text-4xl sm:text-[42px] leading-[1.12] font-semibold text-[#181E29]">
            {PROJECT_INFO.title}
          </h1>
          <p className="text-base text-[#5A6475] leading-relaxed max-w-2xl">
            {PROJECT_INFO.groupName} · {PROJECT_INFO.instructor} · {PROJECT_INFO.term}. One unified Calculus I
            model built strictly from Group 15’s actual 11.80 × 8.07 × 4.19 m classroom measurements on 18 December 2026
            — dropping earlier generic 10 × 8 m simulated drafts completely.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('optimizer')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1E4068] rounded-lg hover:bg-[#163050] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              Try Optimizer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('lab3d')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#C77B1B] rounded-lg hover:bg-[#A66514] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Box className="w-4 h-4" />
              Open 3D Lab
            </button>
            <button
              type="button"
              onClick={() => onNavigate('slides')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Presentation className="w-4 h-4" />
              Slides (10:00)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              5-Page Report
            </button>
          </div>
        </div>

        <figure className="lg:col-span-5 bg-white border border-[#E2E5EC] rounded-2xl overflow-hidden shadow-xs">
          <img
            src={LECTURE_HALL_CONTEXT.photoPath}
            alt="SIT lecture hall showing vertical window bays with tall upper panes and smaller lower panes"
            referrerPolicy="no-referrer"
            className="w-full h-64 sm:h-72 object-cover"
          />
          <figcaption className="px-4 py-3 text-xs text-[#5A6475] border-t border-[#E2E5EC]">
            Visual context only: SIT lecture hall window wall. Equations below use strictly the 11.80 × 8.07 m classroom.
          </figcaption>
        </figure>
      </section>

      {/* 4 Unified KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E5EC] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5A6475]">Fixed glass area</p>
          <p className="text-2xl font-mono font-semibold text-[#181E29] mt-1 tabular-nums">
            {CLASSROOM_DATA.totalWindowAreaM2.toFixed(3)} m²
          </p>
          <p className="text-xs text-[#5A6475] mt-1">
            3 × (1.21 × 2.30 m) · {CLASSROOM_DATA.wwrPercent}% of wall
          </p>
        </div>

        <div className="bg-white border border-[#E2E5EC] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5A6475]">2:18 PM depth drop</p>
          <p className="text-2xl font-mono font-semibold text-[#9E5E0E] mt-1 tabular-nums">
            390 → 40 lux
          </p>
          <p className="text-xs text-[#5A6475] mt-1">
            {drop.totalDropPercent.toFixed(1)}% drop · {drop.windowToRearRatio}× dimmer at back
          </p>
        </div>

        <div className="bg-white border border-[#E2E5EC] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5A6475]">Optimal height (0.50 m clear)</p>
          <p className="text-2xl font-mono font-semibold text-[#1E4068] mt-1 tabular-nums">
            h = {optEval.heightM.toFixed(2)} m
          </p>
          <p className="text-xs text-[#5A6475] mt-1">
            w = {optEval.widthM.toFixed(3)} m · +{optEval.rearGainPercent.toFixed(2)}% 1-pane rear
          </p>
        </div>

        <div className="bg-white border border-[#E2E5EC] rounded-xl p-5">
          <p className="text-xs font-medium text-[#5A6475]">Frame perimeter cost check</p>
          <p className="text-2xl font-mono font-semibold text-[#1E6B4F] mt-1 tabular-nums">
            +{optEval.frameChangeM.toFixed(2)} m
          </p>
          <p className="text-xs text-[#5A6475] mt-1">
            {baseEval.totalPerimeterM.toFixed(2)} → {optEval.totalPerimeterM.toFixed(2)} m (+{optEval.frameChangePercent.toFixed(1)}%)
          </p>
        </div>
      </section>

      {/* Single-Model Comparison Visual + Integrity Note */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#E2E5EC] rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-[#9E5E0E]">Same glass area · 8.349 m² total</p>
              <h2 className="text-xl font-semibold text-[#181E29]">Panel A (Existing) vs Panel B (Recommended)</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('optimizer')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4068] hover:underline cursor-pointer self-start sm:self-auto"
            >
              Adjust beam clearance <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <WallCompareDiagram />
          <p className="text-xs text-[#5A6475] leading-relaxed">
            Honest tape-measure check: individual wall segments sum to{' '}
            <span className="font-mono font-semibold text-[#181E29]">{wallCheck.sumM.toFixed(2)} m</span> vs the
            single-span reading of <span className="font-mono font-semibold text-[#181E29]">{wallCheck.expectedM.toFixed(2)} m</span>{' '}
            ({wallCheck.differenceM.toFixed(2)} m difference). Panel A assumes 1.05 m side margins to fit 8.07 m cleanly.
          </p>
        </div>

        <div className="lg:col-span-4 bg-[#132944] text-white rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-mono text-[#F4B860]">Why One Unified Model?</p>
            <h2 className="text-xl font-semibold leading-snug">
              Every slide, chart, and report page uses the exact same equation.
            </h2>
            <p className="text-sm text-[#D6E0EC] leading-relaxed">
              Earlier drafts mixed a hypothetical 10 × 8 m utility demo with real classroom notes. We dropped the
              simulated room completely and kept one radiant-strip model grounded in SIT’s actual 2.783 m² window panes.
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-4 font-mono text-xs leading-relaxed text-[#F7F8FA]">
            <div>P(d, h) = [ a / (2d) ] · [ h / (d² + h²) ]</div>
            <div className="text-[#F4B860] mt-1">f′(h) = (d² − h²) / (d² + h²)² &gt; 0</div>
            <div className="text-[#CBD5E1] mt-1">Frame check: 6(w + h) = 21.06 → 22.35 m</div>
          </div>
        </div>
      </section>

      {/* Panel A / Intermediate / Panel B / Panel C Comparison Table */}
      <section className="bg-white border border-[#E2E5EC] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E5EC]">
          <h2 className="text-lg font-semibold text-[#181E29]">Design comparison inside the same model</h2>
          <p className="text-xs text-[#5A6475] mt-0.5">
            Note the distinction: modeled rear-to-mid ratio (13.9% 1-pane / 15.8% 3-pane vs 36.4% measured) is a separate
            check from Panel B’s <span className="font-mono font-semibold text-[#181E29]">+13.88%</span> rear centerline gain over Panel A.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F8FA] border-b border-[#E2E5EC] text-xs font-medium text-[#5A6475]">
                <th className="py-3 px-5">Layout</th>
                <th className="py-3 px-4 text-right">Clearance</th>
                <th className="py-3 px-4 text-right">Width × Height</th>
                <th className="py-3 px-4 text-right">1-Win Rear</th>
                <th className="py-3 px-4 text-right">3-Win Center</th>
                <th className="py-3 px-4 text-right">Max Side Gap</th>
                <th className="py-3 px-5 text-right">Frame Perim.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EC]">
              {panels.map((p) => {
                const isRec = p.id === 'panel-b';
                return (
                  <tr key={p.id} className={isRec ? 'bg-[#FDF5E9]/60' : ''}>
                    <td className="py-3 px-5">
                      <div className="font-semibold text-[#181E29] flex items-center gap-2">
                        {p.code}
                        {isRec && (
                          <span className="text-[11px] font-medium text-[#9E5E0E]">Recommended</span>
                        )}
                      </div>
                      <div className="text-xs text-[#5A6475]">{p.name}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{p.clearanceM.toFixed(2)} m</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {p.widthM.toFixed(3)} × {p.heightM.toFixed(2)} m
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-[#1E4068]">
                      {p.id === 'panel-a' ? 'Baseline' : `+${p.oneWindowRearGainPercent.toFixed(2)}%`}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-[#9E5E0E]">
                      {p.id === 'panel-a' ? 'Baseline' : `+${p.centerlineRearGainPercent.toFixed(2)}%`}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{p.maxSidewaysDistanceM.toFixed(3)} m</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">
                      {p.totalPerimeterM.toFixed(2)} m
                      {p.id !== 'panel-a' && (
                        <span className="text-[11px] text-[#5A6475] ml-1">(+{p.frameChangePercent.toFixed(1)}%)</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recommendations + Group 15 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-xl font-semibold text-[#181E29]">Practical recommendations for SIT</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRACTICAL_RECOMMENDATIONS.map((rec) => (
              <div key={rec.heading} className="bg-white border border-[#E2E5EC] rounded-xl p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1E6B4F] shrink-0 mt-0.5" />
                  <span className="font-mono text-[11px] font-semibold text-[#9E5E0E]">{rec.metric}</span>
                </div>
                <h3 className="text-sm font-semibold text-[#181E29]">{rec.heading}</h3>
                <p className="text-xs text-[#5A6475] leading-relaxed">{rec.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E5EC] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E5EC] bg-[#F7F8FA]">
            <h2 className="text-base font-semibold text-[#181E29]">Group 15 members & 10:00 speaking slots</h2>
            <p className="text-xs text-[#5A6475]">Each member presents for exactly 2 minutes (120 s).</p>
          </div>
          <ul className="divide-y divide-[#E2E5EC]">
            {GROUP_MEMBERS.map((m) => (
              <li key={m.id} className="px-5 py-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#181E29]">{m.name}</p>
                  <p className="text-[11px] font-mono text-[#5A6475]">{m.id}</p>
                  <p className="text-xs text-[#5A6475] mt-0.5">{m.role}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#1E4068] whitespace-nowrap shrink-0">
                  {m.timeSlot}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
