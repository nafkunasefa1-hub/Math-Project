/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileDown, FileText, Loader2, Menu, X } from 'lucide-react';
import { OverviewView } from './components/OverviewView';
import { OptimizerView } from './components/OptimizerView';
import { Classroom3DLab } from './components/Classroom3DLab';
import { DataView } from './components/DataView';
import { SlidesView } from './components/SlidesView';
import { ReportView } from './components/ReportView';
import { CONDENSED_DECK_SLIDES, FULL_DECK_SLIDES } from './data/presentationContent';
import {
  exportSlidesToPdf,
  exportSlidesToPptx,
  exportWrittenReportToPdf,
} from './utils/exportGenerators';

type TabId = 'overview' | 'optimizer' | 'lab3d' | 'data' | 'slides' | 'report';

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'optimizer', label: 'Optimizer' },
  { id: 'lab3d', label: '3D Lab' },
  { id: 'data', label: 'Data' },
  { id: 'slides', label: 'Slides' },
  { id: 'report', label: 'Report' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [busyExport, setBusyExport] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const triggerExport = async (kind: 'pptx-12' | 'pptx-6' | 'slides-pdf' | 'report-pdf') => {
    setBusyExport(kind);
    setToast(null);
    try {
      if (kind === 'pptx-12') {
        await exportSlidesToPptx(FULL_DECK_SLIDES, '12-Slides');
        setToast('Downloaded 12-slide PowerPoint (.pptx) with speaker notes.');
      } else if (kind === 'pptx-6') {
        await exportSlidesToPptx(CONDENSED_DECK_SLIDES, '6-Slides');
        setToast('Downloaded 6-slide condensed PowerPoint (.pptx).');
      } else if (kind === 'slides-pdf') {
        await exportSlidesToPdf(FULL_DECK_SLIDES, '12-Slides');
        setToast('Downloaded 12-slide presentation PDF.');
      } else {
        await exportWrittenReportToPdf();
        setToast('Downloaded 5-page written report PDF.');
      }
      setExportMenuOpen(false);
    } catch {
      setToast('Export failed — please try again.');
    } finally {
      setBusyExport(null);
    }
  };

  const navigate = (tab: TabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#181E29]">
      {/* Strictly 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E5EC] no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="font-display text-lg font-semibold tracking-tight text-[#1E4068] whitespace-nowrap shrink-0 cursor-pointer"
          >
            SIT Window Model
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
                    active
                      ? 'text-[#1E4068] border-[#C77B1B]'
                      : 'text-[#5A6475] border-transparent hover:text-[#181E29]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setExportMenuOpen((v) => !v)}
                aria-expanded={exportMenuOpen}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E4068] rounded-lg hover:bg-[#163050] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {busyExport ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                Export Pack
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exportMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 bg-white border border-[#E2E5EC] rounded-xl shadow-lg py-1.5 z-40"
                >
                  <button
                    type="button"
                    role="menuitem"
                    disabled={busyExport !== null}
                    onClick={() => triggerExport('pptx-12')}
                    className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F7F8FA] flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
                  >
                    <FileDown className="w-4 h-4 text-[#1E4068] shrink-0" />
                    <div>
                      <div className="font-medium text-[#181E29]">PowerPoint — Full (12 Slides)</div>
                      <div className="text-[11px] text-[#5A6475]">Editable .pptx with speaker notes</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={busyExport !== null}
                    onClick={() => triggerExport('pptx-6')}
                    className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F7F8FA] flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
                  >
                    <FileDown className="w-4 h-4 text-[#9E5E0E] shrink-0" />
                    <div>
                      <div className="font-medium text-[#181E29]">PowerPoint — Condensed (6 Slides)</div>
                      <div className="text-[11px] text-[#5A6475]">Title + 5 content slides</div>
                    </div>
                  </button>
                  <div className="my-1 border-t border-[#E2E5EC]" />
                  <button
                    type="button"
                    role="menuitem"
                    disabled={busyExport !== null}
                    onClick={() => triggerExport('slides-pdf')}
                    className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F7F8FA] flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
                  >
                    <FileText className="w-4 h-4 text-[#1E4068] shrink-0" />
                    <div>
                      <div className="font-medium text-[#181E29]">Slides PDF (12 Pages)</div>
                      <div className="text-[11px] text-[#5A6475]">Landscape deck with notes</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={busyExport !== null}
                    onClick={() => triggerExport('report-pdf')}
                    className="w-full text-left px-4 py-2.5 text-xs hover:bg-[#F7F8FA] flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
                  >
                    <FileText className="w-4 h-4 text-[#1E6B4F] shrink-0" />
                    <div>
                      <div className="font-medium text-[#181E29]">Written Report PDF (5 Pages)</div>
                      <div className="text-[11px] text-[#5A6475]">SIT Outline Sections I–X</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 rounded-lg text-[#181E29] hover:bg-[#F7F8FA] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E2E5EC] bg-white px-4 py-3 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                    active ? 'bg-[#EDF2F8] text-[#1E4068]' : 'text-[#5A6475] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {toast && (
          <div
            role="status"
            className="no-print mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#ECF6F2] border border-[#1E6B4F]/25 text-xs font-medium text-[#1E6B4F]"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="text-[#1E6B4F] hover:opacity-70 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'overview' && <OverviewView onNavigate={navigate} />}
        {activeTab === 'optimizer' && <OptimizerView onOpen3D={() => navigate('lab3d')} />}
        {activeTab === 'lab3d' && <Classroom3DLab />}
        {activeTab === 'data' && <DataView />}
        {activeTab === 'slides' && <SlidesView />}
        {activeTab === 'report' && <ReportView />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E5EC] bg-white no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#5A6475]">
          <span>Shaggar Institute of Technology · Group 15 · Maths 1010: Calculus I</span>
          <span>Classroom measurements recorded 18 December 2026 · West wall 270°</span>
        </div>
      </footer>
    </div>
  );
}
