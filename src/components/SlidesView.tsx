import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Download, FileText, Loader2 } from 'lucide-react';
import { LECTURE_HALL_CONTEXT, PRACTICAL_RECOMMENDATIONS, PROJECT_INFO } from '../data/classroomData';
import {
  CONDENSED_DECK_SLIDES,
  FULL_DECK_SLIDES,
  formatSeconds,
  getSpeaker,
  type SlideDefinition,
} from '../data/presentationContent';
import { getPanelLayouts } from '../math/windowModel';
import { exportSlidesToPdf, exportSlidesToPptx } from '../utils/exportGenerators';
import { Session1Chart, Session2Chart } from './DataCharts';
import {
  DerivativeCurveDiagram,
  FrameTradeoffBarDiagram,
  LimitingRayDiagram,
  MethodologyFlowDiagram,
  RadiantStripDiagram,
  WallCompareDiagram,
} from './WindowDiagrams';

const SlideVisual: React.FC<{ slide: SlideDefinition }> = ({ slide }) => {
  const panels = getPanelLayouts();

  switch (slide.visualKind) {
    case 'title-photo':
      return (
        <figure className="h-full flex flex-col rounded-xl overflow-hidden border border-white/15 bg-white/5">
          <img
            src={LECTURE_HALL_CONTEXT.photoPath}
            alt="SIT lecture hall window bays"
            referrerPolicy="no-referrer"
            className="w-full h-56 sm:h-64 object-cover"
          />
          <figcaption className="px-3.5 py-2.5 text-[11px] text-[#CBD5E1]">
            Visual context only: SIT lecture hall window wall (not used inside classroom equations).
          </figcaption>
        </figure>
      );
    case 'wall-compare':
      return <WallCompareDiagram />;
    case 'strip-diagram':
      return <RadiantStripDiagram />;
    case 'session1-chart':
      return <Session1Chart />;
    case 'session2-chart':
      return <Session2Chart />;
    case 'field-photo-compare':
      return (
        <figure className="rounded-xl overflow-hidden border border-[#E2E5EC] bg-[#F7F8FA]">
          <img
            src={LECTURE_HALL_CONTEXT.photoPath}
            alt="SIT lecture hall stacked upper and lower windows"
            referrerPolicy="no-referrer"
            className="w-full h-56 object-cover"
          />
          <figcaption className="p-3 text-xs text-[#5A6475]">
            Tall upper panes above smaller lower openings on campus — separate from 11.80 × 8.07 m classroom math.
          </figcaption>
        </figure>
      );
    case 'derivative-curve':
      return <DerivativeCurveDiagram activeHeightM={2.69} maxHeightM={2.69} />;
    case 'limiting-ray':
      return <LimitingRayDiagram proposedHeightM={2.69} />;
    case 'frame-tradeoff':
      return (
        <div className="bg-[#F7F8FA] border border-[#E2E5EC] rounded-xl p-5">
          <FrameTradeoffBarDiagram activeHeightM={2.69} />
        </div>
      );
    case 'methodology-flow':
      return <MethodologyFlowDiagram />;
    case 'panel-table':
      return (
        <div className="overflow-x-auto border border-[#E2E5EC] rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#132944] text-white">
                <th className="py-2 px-3">Layout</th>
                <th className="py-2 px-2.5 text-right">w × h (m)</th>
                <th className="py-2 px-2.5 text-right">1-Win Rear</th>
                <th className="py-2 px-2.5 text-right">3-Win Center</th>
                <th className="py-2 px-2.5 text-right">Max Gap</th>
                <th className="py-2 px-3 text-right">Frame</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5EC] bg-white">
              {panels.map((p) => (
                <tr key={p.id} className={p.id === 'panel-b' ? 'bg-[#FDF5E9]' : ''}>
                  <td className="py-2 px-3 font-semibold text-[#181E29]">
                    {p.code}
                    {p.id === 'panel-b' ? ' ★' : ''}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                    {p.widthM.toFixed(3)}×{p.heightM.toFixed(2)}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#1E4068]">
                    {p.id === 'panel-a' ? 'Base' : `+${p.oneWindowRearGainPercent.toFixed(2)}%`}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[#9E5E0E]">
                    {p.id === 'panel-a' ? 'Base' : `+${p.centerlineRearGainPercent.toFixed(2)}%`}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                    {p.maxSidewaysDistanceM.toFixed(3)} m
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums">{p.totalPerimeterM.toFixed(2)} m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'recommendations-grid':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRACTICAL_RECOMMENDATIONS.map((r) => (
            <div key={r.heading} className="bg-[#F7F8FA] border border-[#E2E5EC] rounded-xl p-3.5 space-y-1">
              <div className="font-mono text-[10.5px] font-semibold text-[#9E5E0E]">{r.metric}</div>
              <div className="text-xs font-semibold text-[#181E29]">{r.heading}</div>
              <p className="text-[11px] text-[#5A6475] leading-snug">{r.detail}</p>
            </div>
          ))}
        </div>
      );
  }
};

export const SlidesView: React.FC = () => {
  const [deckMode, setDeckMode] = useState<'full' | 'condensed'>('full');
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState<'pptx' | 'pdf' | null>(null);

  const slides = deckMode === 'full' ? FULL_DECK_SLIDES : CONDENSED_DECK_SLIDES;
  const slide = slides[Math.min(index, slides.length - 1)];
  const speaker = getSpeaker(slide.speakerNumber);
  const isCover = slide.slideNumber === 1;

  const elapsedStart = slides.slice(0, index).reduce((s, x) => s + x.durationSec, 0);
  const totalSec = slides.reduce((s, x) => s + x.durationSec, 0);

  const handleMode = (mode: 'full' | 'condensed') => {
    setDeckMode(mode);
    setIndex(0);
  };

  const handleExport = async (kind: 'pptx' | 'pdf') => {
    setBusy(kind);
    try {
      const label = deckMode === 'full' ? '12-Slides' : '6-Slides';
      if (kind === 'pptx') await exportSlidesToPptx(slides, label);
      else await exportSlidesToPdf(slides, label);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6 animate-settle">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E5E0E] mb-1">
            {PROJECT_INFO.groupName} · Exact {formatSeconds(totalSec)} total (5 × 2:00)
          </p>
          <h1 className="text-3xl font-semibold text-[#181E29]">Presentation Deck & Speaker Notes</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#CBD1DC] bg-white p-0.5">
            <button
              type="button"
              onClick={() => handleMode('full')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                deckMode === 'full' ? 'bg-[#1E4068] text-white' : 'text-[#5A6475] hover:text-[#181E29]'
              }`}
            >
              12-Slide Full
            </button>
            <button
              type="button"
              onClick={() => handleMode('condensed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                deckMode === 'condensed' ? 'bg-[#1E4068] text-white' : 'text-[#5A6475] hover:text-[#181E29]'
              }`}
            >
              6-Slide (Cover + 5)
            </button>
          </div>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => handleExport('pptx')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E4068] rounded-lg hover:bg-[#163050] disabled:opacity-50 cursor-pointer"
          >
            {busy === 'pptx' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            Download PPTX
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] disabled:opacity-50 cursor-pointer"
          >
            {busy === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            Slides PDF
          </button>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <article
        className={`rounded-2xl border overflow-hidden shadow-sm transition-colors ${
          isCover
            ? 'bg-[#132944] border-[#132944] text-white'
            : 'bg-white border-[#E2E5EC] text-[#181E29]'
        }`}
      >
        {/* Amber accent bar on cover or subtle top strip on content */}
        <div className={isCover ? 'h-1.5 bg-[#C77B1B]' : 'h-1 bg-[#1E4068]'} />

        <div className="p-6 sm:p-9 min-h-[430px] flex flex-col justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className={isCover ? 'text-[#F4B860]' : 'text-[#9E5E0E]'}>{slide.kicker}</span>
              <span className={isCover ? 'text-[#CBD5E1]' : 'text-[#5A6475]'}>
                Slide {slide.slideNumber} / {slides.length} · {formatSeconds(elapsedStart)}–{formatSeconds(elapsedStart + slide.durationSec)}
              </span>
            </div>
            <h2
              className={`font-display font-semibold leading-tight ${
                isCover ? 'text-2xl sm:text-4xl text-white max-w-4xl' : 'text-2xl sm:text-3xl text-[#181E29]'
              }`}
            >
              {slide.title}
            </h2>
            {slide.subtitle && (
              <p className={`text-sm ${isCover ? 'text-[#CBD5E1]' : 'text-[#5A6475]'}`}>{slide.subtitle}</p>
            )}
          </div>

          {slide.visualKind === 'methodology-flow' || slide.visualKind === 'recommendations-grid' ? (
            <div className="space-y-5">
              <SlideVisual slide={slide} />
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <ul className="md:col-span-8 space-y-1.5 text-sm text-[#334155]">
                  {slide.bullets.map((b) => (
                    <li key={b} className="pl-4 relative before:content-[''] before:w-1.5 before:h-1.5 before:rounded-full before:bg-[#C77B1B] before:absolute before:left-0 before:top-2">
                      {b}
                    </li>
                  ))}
                </ul>
                {slide.heroMetric && (
                  <div className="md:col-span-4 bg-[#132944] text-white rounded-xl p-4">
                    <div className="font-mono text-2xl font-semibold text-[#F4B860]">{slide.heroMetric.value}</div>
                    <div className="text-xs font-medium mt-0.5">{slide.heroMetric.label}</div>
                    {slide.heroMetric.sub && <div className="text-[11px] text-[#CBD5E1] mt-0.5">{slide.heroMetric.sub}</div>}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-4">
                {slide.heroMetric && (
                  <div className="border-l-4 border-[#C77B1B] bg-[#FDF5E9] px-4 py-3 rounded-r-lg">
                    <div className="font-mono text-2xl font-semibold text-[#132944] tabular-nums">
                      {slide.heroMetric.value}
                    </div>
                    <div className="text-xs font-medium text-[#181E29]">{slide.heroMetric.label}</div>
                    {slide.heroMetric.sub && <div className="text-[11px] text-[#5A6475] mt-0.5">{slide.heroMetric.sub}</div>}
                  </div>
                )}

                {slide.formulaLines && (
                  <div className="bg-[#EDF2F8] border border-[#CBD1DC] rounded-lg px-4 py-3 font-mono text-xs text-[#132944] space-y-1">
                    {slide.formulaLines.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                )}

                <ul className={`space-y-2.5 text-sm leading-relaxed ${isCover ? 'text-[#E2E8F0]' : 'text-[#334155]'}`}>
                  {slide.bullets.map((b) => (
                    <li
                      key={b}
                      className={`pl-4 relative before:content-[''] before:w-1.5 before:h-1.5 before:rounded-full before:absolute before:left-0 before:top-2 ${
                        isCover ? 'before:bg-[#F4B860]' : 'before:bg-[#C77B1B]'
                      }`}
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-7">
                <SlideVisual slide={slide} />
              </div>
            </div>
          )}

          {/* Footer line */}
          <div
            className={`pt-4 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
              isCover ? 'border-white/15 text-[#CBD5E1]' : 'border-[#E2E5EC] text-[#5A6475]'
            }`}
          >
            <span>
              Speaker {speaker.number}: <strong className={isCover ? 'text-white' : 'text-[#181E29]'}>{speaker.name}</strong> ({speaker.timeSlot})
            </span>
            <span className="font-mono">{formatSeconds(slide.durationSec)} allocated</span>
          </div>
        </div>
      </article>

      {/* Prev / Dots / Next */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${s.slideNumber}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === index ? 'w-7 bg-[#1E4068]' : 'w-2 bg-[#CBD1DC] hover:bg-[#94A3B8]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIndex((i) => Math.min(slides.length - 1, i + 1))}
          disabled={index === slides.length - 1}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] disabled:opacity-40 cursor-pointer"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Speaker Script Panel */}
      <section className="bg-white border border-[#E2E5EC] rounded-xl p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#181E29]">
            Speaker script — {speaker.name} ({speaker.id})
          </h3>
          <span className="font-mono text-xs text-[#9E5E0E]">
            {formatSeconds(slide.durationSec)} for this slide · slot {speaker.timeSlot}
          </span>
        </div>
        <p className="text-sm text-[#334155] leading-relaxed">{slide.speakerScript}</p>
      </section>
    </div>
  );
};
