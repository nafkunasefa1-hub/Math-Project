import React, { useState } from 'react';
import { Download, Loader2, Printer } from 'lucide-react';
import {
  APA_REFERENCES,
  CLASSROOM_DATA,
  GROUP_MEMBERS,
  PROJECT_INFO,
  SESSION_1_READINGS,
  SESSION_2_READINGS,
} from '../data/classroomData';
import { REPORT_PROSE } from '../data/presentationContent';
import { getPanelLayouts, getSession2Stats } from '../math/windowModel';
import { exportWrittenReportToPdf } from '../utils/exportGenerators';
import { Session1Chart, Session2Chart } from './DataCharts';
import {
  FrameTradeoffBarDiagram,
  LimitingRayDiagram,
  MethodologyFlowDiagram,
  RadiantStripDiagram,
  WallCompareDiagram,
} from './WindowDiagrams';

export const ReportView: React.FC = () => {
  const [busy, setBusy] = useState(false);
  const panels = getPanelLayouts();
  const s2Stats = getSession2Stats(SESSION_2_READINGS);

  const handleDownloadPdf = async () => {
    setBusy(true);
    try {
      await exportWrittenReportToPdf();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8 animate-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-medium text-[#9E5E0E] mb-1">SIT Outline Sections I–X · 5-Page Format</p>
          <h1 className="text-3xl font-semibold text-[#181E29]">Written Report Preview (APA)</h1>
          <p className="text-sm text-[#5A6475] mt-1">
            Matches the exact unified Calculus I model, real field data, and APA citations inside the downloadable PDF.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E4068] rounded-lg hover:bg-[#163050] disabled:opacity-50 cursor-pointer"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            Download Report PDF
          </button>
        </div>
      </div>

      {/* Page 1 */}
      <section className="report-page bg-white border border-[#E2E5EC] rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <header className="border-b border-[#E2E5EC] pb-5 space-y-2">
          <p className="text-xs font-mono text-[#9E5E0E]">
            {PROJECT_INFO.institution} · {PROJECT_INFO.course} · {PROJECT_INFO.term}
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#181E29]">I. {PROJECT_INFO.title}</h2>
          <p className="text-xs text-[#5A6475]">
            {PROJECT_INFO.groupName} · {PROJECT_INFO.instructor} · {PROJECT_INFO.date}
          </p>
        </header>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-[#181E29]">II. Project Participants</h3>
          <div className="overflow-x-auto border border-[#E2E5EC] rounded-xl">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#132944] text-white">
                  <th className="py-2 px-4">No.</th>
                  <th className="py-2 px-4">Full Name</th>
                  <th className="py-2 px-4">Student ID</th>
                  <th className="py-2 px-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5EC]">
                {GROUP_MEMBERS.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 px-4 font-mono">{m.number}</td>
                    <td className="py-2 px-4 font-medium">{m.name}</td>
                    <td className="py-2 px-4 font-mono text-xs text-[#5A6475]">{m.id}</td>
                    <td className="py-2 px-4 text-[#5A6475]">{m.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-[#181E29]">III. Abstract</h3>
          {REPORT_PROSE.abstract.map((p) => (
            <p key={p} className="text-sm text-[#334155] leading-relaxed">{p}</p>
          ))}
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-[#181E29]">IV. Motivation</h3>
          {REPORT_PROSE.motivation.map((p) => (
            <p key={p} className="text-sm text-[#334155] leading-relaxed">{p}</p>
          ))}
        </div>
        <footer className="text-right font-mono text-[11px] text-[#5A6475] pt-2 border-t border-[#E2E5EC]">Page 1 of 5</footer>
      </section>

      {/* Page 2 */}
      <section className="report-page bg-white border border-[#E2E5EC] rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-[#181E29]">V. Potential Applications</h3>
          {REPORT_PROSE.applications.map((p) => (
            <p key={p} className="text-sm text-[#334155] leading-relaxed">{p}</p>
          ))}
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-mono text-[#5A6475]">
            Figure 1. West Wall ({CLASSROOM_DATA.widthM.toFixed(2)} × {CLASSROOM_DATA.heightM.toFixed(2)} m) With Equal Glass Area (8.349 m²)
          </h4>
          <WallCompareDiagram />
          <p className="text-xs text-[#5A6475] italic leading-relaxed">{REPORT_PROSE.honestChecks}</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-[#181E29]">VI. Project Design & Methodology</h3>
          <p className="text-sm text-[#334155] leading-relaxed">{REPORT_PROSE.methodologyIntro}</p>
          <MethodologyFlowDiagram />
        </div>
        <footer className="text-right font-mono text-[11px] text-[#5A6475] pt-2 border-t border-[#E2E5EC]">Page 2 of 5</footer>
      </section>

      {/* Page 3 */}
      <section className="report-page bg-white border border-[#E2E5EC] rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-[#181E29]">VI. (cont.) Single Unified Mathematical Model</h3>
          <p className="text-sm text-[#334155] leading-relaxed">
            Each window keeps fixed glass area <span className="font-mono">a = 1.21 × 2.30 = 2.783 m²</span>, so width{' '}
            <span className="font-mono">w = a / h</span>. With a fixed <span className="font-mono">1.00 m</span> sill and
            assumed <span className="font-mono">0.50 m</span> beam allowance below the <span className="font-mono">4.19 m</span>{' '}
            ceiling, <span className="font-mono">h</span> runs up to <span className="font-mono">2.69 m</span>.
          </p>
          <RadiantStripDiagram />
          <div className="bg-[#EDF2F8] border border-[#CBD1DC] rounded-xl p-4 font-mono text-xs text-[#132944] space-y-1.5">
            <div>P(d, h) = w ∫₀ʰ [ d·z / (d² + z²)² ] dz = [ a / (2d) ] · [ h / (d² + h²) ]</div>
            <div>f(h) = h / (d² + h²)   ⇒   f′(h) = (d² − h²) / (d² + h²)² &gt; 0   for d ≥ 5.90 m &gt; h</div>
            <div>Limiting ray: tan θ = h / 11.80   ⇒   11.03° (h = 2.30 m)  →  12.84° (h = 2.69 m)</div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-[#181E29]">VII. Field Results (18 December 2026)</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="border border-[#E2E5EC] rounded-xl p-4">
              <p className="text-xs font-mono text-[#5A6475] mb-2">2:18 p.m. · Fixed depths ({SESSION_1_READINGS.map((r) => r.illuminanceLux).join(' / ')} lux)</p>
              <Session1Chart />
            </div>
            <div className="border border-[#E2E5EC] rounded-xl p-4">
              <p className="text-xs font-mono text-[#5A6475] mb-2">5:48 p.m. · Walk (n = {s2Stats.count}, mean {s2Stats.mean}, SD {s2Stats.stdDevSample})</p>
              <Session2Chart />
            </div>
          </div>
        </div>
        <footer className="text-right font-mono text-[11px] text-[#5A6475] pt-2 border-t border-[#E2E5EC]">Page 3 of 5</footer>
      </section>

      {/* Page 4 */}
      <section className="report-page bg-white border border-[#E2E5EC] rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-[#181E29]">VII. (cont.) Optimization & Panel Comparison</h3>
          <div className="overflow-x-auto border border-[#E2E5EC] rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#132944] text-white">
                  <th className="py-2.5 px-3">Layout</th>
                  <th className="py-2.5 px-3 text-right">Clearance</th>
                  <th className="py-2.5 px-3 text-right">w × h (m)</th>
                  <th className="py-2.5 px-3 text-right">1-Win Mid</th>
                  <th className="py-2.5 px-3 text-right">1-Win Rear</th>
                  <th className="py-2.5 px-3 text-right">3-Win Center</th>
                  <th className="py-2.5 px-3 text-right">Frame (m)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5EC]">
                {panels.map((p) => (
                  <tr key={p.id} className={p.id === 'panel-b' ? 'bg-[#FDF5E9]' : ''}>
                    <td className="py-2.5 px-3 font-semibold text-[#181E29]">{p.code}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{p.clearanceM.toFixed(2)} m</td>
                    <td className="py-2.5 px-3 text-right font-mono">{p.widthM.toFixed(3)} × {p.heightM.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{p.id === 'panel-a' ? 'Base' : `+${p.oneWindowMidGainPercent.toFixed(2)}%`}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{p.id === 'panel-a' ? 'Base' : `+${p.oneWindowRearGainPercent.toFixed(2)}%`}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#9E5E0E]">{p.id === 'panel-a' ? 'Base' : `+${p.centerlineRearGainPercent.toFixed(2)}%`}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{p.totalPerimeterM.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#5A6475] leading-relaxed">
            Existing rear-to-middle modeled ratio is 13.9% (1-pane) and 15.8% (3-pane centerline), compared with 40 / 110 = 36.4% measured — distinct from Panel B’s +13.88% rear gain over Panel A.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7">
            <h4 className="text-xs font-mono text-[#5A6475] mb-1">Figure 4. Limiting Rays to 1.00 m Rear Desk</h4>
            <LimitingRayDiagram proposedHeightM={2.69} />
          </div>
          <div className="lg:col-span-5">
            <h4 className="text-xs font-mono text-[#5A6475] mb-2">Frame Perimeter Trade-Off</h4>
            <FrameTradeoffBarDiagram activeHeightM={2.69} />
          </div>
        </div>
        <footer className="text-right font-mono text-[11px] text-[#5A6475] pt-2 border-t border-[#E2E5EC]">Page 4 of 5</footer>
      </section>

      {/* Page 5 */}
      <section className="report-page bg-white border border-[#E2E5EC] rounded-2xl p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-[#181E29]">VIII. Future Work</h3>
          {REPORT_PROSE.futureWork.map((p) => (
            <p key={p} className="text-sm text-[#334155] leading-relaxed">{p}</p>
          ))}
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-[#181E29]">IX. Conclusion</h3>
          {REPORT_PROSE.conclusion.map((p) => (
            <p key={p} className="text-sm text-[#334155] leading-relaxed">{p}</p>
          ))}
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-[#181E29]">X. Acknowledgment</h3>
          <p className="text-sm text-[#334155] leading-relaxed">{REPORT_PROSE.acknowledgment}</p>
        </div>

        <div className="space-y-2 pt-3 border-t border-[#E2E5EC]">
          <h3 className="text-base font-semibold text-[#181E29]">References (APA 7th ed.)</h3>
          <ul className="space-y-2 text-xs text-[#334155] leading-relaxed">
            {APA_REFERENCES.map((ref) => (
              <li key={ref.url} className="pl-6 -indent-6">
                {ref.citation}{' '}
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#1E4068] underline break-all"
                >
                  {ref.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <footer className="text-right font-mono text-[11px] text-[#5A6475] pt-2 border-t border-[#E2E5EC]">Page 5 of 5</footer>
      </section>
    </div>
  );
};
