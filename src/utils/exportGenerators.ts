import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';
import {
  APA_REFERENCES,
  CLASSROOM_DATA,
  GROUP_MEMBERS,
  LECTURE_HALL_CONTEXT,
  MODEL_ASSUMPTIONS,
  PRACTICAL_RECOMMENDATIONS,
  PROJECT_INFO,
  SESSION_1_READINGS,
  SESSION_2_READINGS,
} from '../data/classroomData';
import {
  REPORT_PROSE,
  formatSeconds,
  getSpeaker,
  type SlideDefinition,
} from '../data/presentationContent';
import {
  getPanelLayouts,
  getSession2Stats,
} from '../math/windowModel';
import {
  loadCroppedImageDataUrl,
  renderDerivativeCurvePng,
  renderFrameTradeoffPng,
  renderLimitingRayPng,
  renderMethodologyFlowPng,
  renderSession1Png,
  renderSession2Png,
  renderStripDiagramPng,
  renderWallComparePng,
} from './chartRenderers';

// Universal font metrics across Windows, macOS, Google Slides & LibreOffice
const FONT = 'Arial';
const NAVY_DARK = '132944';
const NAVY = '1E4068';
const AMBER = 'C77B1B';
const INK = '181E29';
const MUTED = '5A6475';
const CANVAS = 'F8F9FB';
const LINE = 'DCE2EC';
const SOFT_NAVY = 'EDF2F8';
const SOFT_AMBER = 'FDF5E9';

async function buildAssets() {
  // Exact 16:9 / chart aspect ratio matching the placement box so ZERO stretching occurs!
  const [titlePhoto, fieldPhoto] = await Promise.all([
    loadCroppedImageDataUrl(LECTURE_HALL_CONTEXT.photoPath, 4.9 / 5.2), // cover right panel
    loadCroppedImageDataUrl(LECTURE_HALL_CONTEXT.photoPath, 6.2 / 3.68), // content visual box
  ]);

  return {
    titlePhoto,
    fieldPhoto,
    wallCompare: renderWallComparePng(), // 1280 x 760 => ratio 1.684
    stripDiagram: renderStripDiagramPng(),
    session1: renderSession1Png(),
    session2: renderSession2Png(),
    derivativeCurve: renderDerivativeCurvePng(),
    limitingRay: renderLimitingRayPng(),
    frameTradeoff: renderFrameTradeoffPng(),
    flow: renderMethodologyFlowPng(), // 1600 x 440 => ratio 3.636
  };
}

function getSlideImg(kind: SlideDefinition['visualKind'], a: Awaited<ReturnType<typeof buildAssets>>): string | null {
  switch (kind) {
    case 'title-photo':
      return a.titlePhoto;
    case 'field-photo-compare':
      return a.fieldPhoto;
    case 'wall-compare':
      return a.wallCompare;
    case 'strip-diagram':
      return a.stripDiagram;
    case 'session1-chart':
      return a.session1;
    case 'session2-chart':
      return a.session2;
    case 'derivative-curve':
      return a.derivativeCurve;
    case 'limiting-ray':
      return a.limitingRay;
    case 'frame-tradeoff':
      return a.frameTradeoff;
    case 'methodology-flow':
      return a.flow;
    default:
      return null;
  }
}

export async function exportSlidesToPptx(slides: SlideDefinition[], deckLabel: string): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 × 7.5 in
  pptx.title = PROJECT_INFO.title;
  pptx.author = 'SIT Group 15';
  pptx.subject = 'Maths 1010: Calculus I — Unified Window Optimization';

  const assets = await buildAssets();
  const panels = getPanelLayouts();

  for (const s of slides) {
    const slide = pptx.addSlide();
    const speaker = getSpeaker(s.speakerNumber);
    slide.addNotes(`Speaker: ${speaker.name} (${speaker.timeSlot})\n\n${s.speakerScript}`);

    // ==================== COVER SLIDE (Slide 1) ====================
    if (s.slideNumber === 1) {
      slide.background = { color: NAVY_DARK };

      // Left gold bar
      slide.addShape(pptx.ShapeType.rect, { x: 0.72, y: 0.88, w: 0.9, h: 0.08, fill: { color: AMBER } });

      slide.addText(s.kicker, {
        x: 0.72,
        y: 1.12,
        w: 6.7,
        h: 0.4,
        fontFace: FONT,
        fontSize: 12,
        bold: true,
        color: 'E4B06A',
      });

      slide.addText(s.title, {
        x: 0.72,
        y: 1.62,
        w: 6.7,
        h: 1.95,
        fontFace: FONT,
        fontSize: 31,
        bold: true,
        color: 'FFFFFF',
        valign: 'top',
        lineSpacing: 38,
      });

      slide.addText(s.subtitle ?? '', {
        x: 0.72,
        y: 3.72,
        w: 6.7,
        h: 0.5,
        fontFace: FONT,
        fontSize: 12.5,
        color: 'C7D3E3',
        valign: 'top',
      });

      slide.addShape(pptx.ShapeType.rect, { x: 0.72, y: 4.35, w: 6.4, h: 0.02, fill: { color: '3B5373' } });

      slide.addText(s.bullets.join('\n'), {
        x: 0.72,
        y: 4.58,
        w: 6.6,
        h: 2.15,
        fontFace: FONT,
        fontSize: 12.5,
        color: 'E8EEF6',
        valign: 'top',
        lineSpacing: 22,
      });

      if (assets.titlePhoto) {
        slide.addImage({
          data: assets.titlePhoto,
          x: 7.75,
          y: 0.88,
          w: 4.9,
          h: 5.2,
        });
        slide.addText('SIT lecture hall reference site (visual context)', {
          x: 7.75,
          y: 6.2,
          w: 4.9,
          h: 0.35,
          fontFace: FONT,
          fontSize: 9.5,
          color: 'A9B9CF',
          align: 'right',
        });
      }

      slide.addText('10-Minute Presentation  ·  5 Speakers × 2 Minutes Each', {
        x: 0.72,
        y: 6.82,
        w: 7.0,
        h: 0.32,
        fontFace: FONT,
        fontSize: 10.5,
        color: 'A9B9CF',
      });
      continue;
    }

    // ==================== CONTENT SLIDES ====================
    slide.background = { color: CANVAS };

    // Clean top bar
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.09, fill: { color: AMBER } });

    slide.addText(s.kicker, {
      x: 0.75,
      y: 0.38,
      w: 10.0,
      h: 0.32,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: AMBER,
    });

    slide.addText(s.title, {
      x: 0.75,
      y: 0.7,
      w: 11.83,
      h: 0.72,
      fontFace: FONT,
      fontSize: 25,
      bold: true,
      color: NAVY_DARK,
      valign: 'top',
    });

    slide.addShape(pptx.ShapeType.rect, { x: 0.75, y: 1.48, w: 11.83, h: 0.02, fill: { color: LINE } });

    if (s.visualKind === 'methodology-flow') {
      slide.addImage({
        data: assets.flow,
        x: 0.81,
        y: 1.75,
        w: 11.7,
        h: 3.22,
      });

      slide.addText(
        s.bullets.map((b) => `•  ${b}`).join('\n'),
        {
          x: 0.75,
          y: 5.2,
          w: 7.75,
          h: 1.45,
          fontFace: FONT,
          fontSize: 13.5,
          color: INK,
          valign: 'top',
          lineSpacing: 22,
        }
      );

      if (s.heroMetric) {
        slide.addShape(pptx.ShapeType.rect, {
          x: 8.85,
          y: 5.18,
          w: 3.73,
          h: 1.38,
          fill: { color: NAVY_DARK },
        });
        slide.addText(s.heroMetric.value, {
          x: 9.15,
          y: 5.3,
          w: 3.2,
          h: 0.52,
          fontFace: FONT,
          fontSize: 27,
          bold: true,
          color: 'E4B06A',
        });
        slide.addText(s.heroMetric.label, {
          x: 9.15,
          y: 5.82,
          w: 3.2,
          h: 0.3,
          fontFace: FONT,
          fontSize: 12,
          bold: true,
          color: 'FFFFFF',
        });
        slide.addText(s.heroMetric.sub ?? '', {
          x: 9.15,
          y: 6.12,
          w: 3.2,
          h: 0.28,
          fontFace: FONT,
          fontSize: 10,
          color: 'C7D3E3',
        });
      }
    } else if (s.visualKind === 'panel-table') {
      const headerCell = (text: string, align: 'left' | 'center' | 'right' = 'left'): PptxGenJS.TableCell => ({
        text,
        options: {
          bold: true,
          color: 'FFFFFF',
          fill: { color: NAVY_DARK },
          align,
          fontFace: FONT,
          fontSize: 11.5,
        },
      });

      const bodyCell = (
        text: string,
        bg: string,
        align: 'left' | 'center' | 'right' = 'left',
        bold = false
      ): PptxGenJS.TableCell => ({
        text,
        options: {
          bold,
          color: INK,
          fill: { color: bg },
          align,
          fontFace: FONT,
          fontSize: 11,
        },
      });

      const rows: PptxGenJS.TableRow[] = [
        [
          headerCell('Layout Option'),
          headerCell('W × H (m)', 'center'),
          headerCell('Top (m)', 'center'),
          headerCell('Max Side Gap', 'right'),
          headerCell('Frame (m)', 'right'),
          headerCell('1-Win Rear Gain', 'right'),
          headerCell('3-Win Centerline', 'right'),
        ],
        ...panels.map((p) => {
          const bg = p.id === 'panel-b' ? SOFT_AMBER : 'FFFFFF';
          const b = p.id === 'panel-b';
          return [
            bodyCell(`${p.code} · ${p.name}`, bg, 'left', b),
            bodyCell(`${p.widthM.toFixed(3)} × ${p.heightM.toFixed(2)}`, bg, 'center', b),
            bodyCell(p.topM.toFixed(2), bg, 'center', b),
            bodyCell(`${p.maxSidewaysDistanceM.toFixed(3)} m`, bg, 'right', b),
            bodyCell(`${p.totalPerimeterM.toFixed(2)}`, bg, 'right', b),
            bodyCell(`${p.oneWindowRearGainPercent > 0 ? '+' : ''}${p.oneWindowRearGainPercent.toFixed(2)}%`, bg, 'right', b),
            bodyCell(`${p.centerlineRearGainPercent > 0 ? '+' : ''}${p.centerlineRearGainPercent.toFixed(2)}%`, bg, 'right', b),
          ];
        }),
      ];

      slide.addTable(rows, {
        x: 0.75,
        y: 1.75,
        w: 11.83,
        colW: [3.45, 1.55, 0.95, 1.38, 1.15, 1.65, 1.7],
        border: { type: 'solid', color: LINE, pt: 1 },
        margin: [8, 8, 8, 8],
        rowH: 0.56,
      });

      slide.addText(
        s.bullets.map((b) => `•  ${b}`).join('\n'),
        {
          x: 0.75,
          y: 4.92,
          w: 11.83,
          h: 1.65,
          fontFace: FONT,
          fontSize: 13,
          color: INK,
          valign: 'top',
          lineSpacing: 22,
        }
      );
    } else if (s.visualKind === 'recommendations-grid') {
      PRACTICAL_RECOMMENDATIONS.forEach((rec, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const rx = 0.75 + col * 6.08;
        const ry = 1.78 + row * 2.02;

        slide.addShape(pptx.ShapeType.rect, {
          x: rx,
          y: ry,
          w: 5.75,
          h: 1.78,
          fill: { color: 'FFFFFF' },
          line: { color: LINE, width: 1 },
        });
        slide.addShape(pptx.ShapeType.rect, { x: rx, y: ry, w: 5.75, h: 0.06, fill: { color: i < 2 ? AMBER : NAVY } });

        slide.addText(rec.metric, {
          x: rx + 0.28,
          y: ry + 0.2,
          w: 5.2,
          h: 0.28,
          fontFace: FONT,
          fontSize: 11,
          bold: true,
          color: AMBER,
        });
        slide.addText(rec.heading, {
          x: rx + 0.28,
          y: ry + 0.48,
          w: 5.2,
          h: 0.4,
          fontFace: FONT,
          fontSize: 14,
          bold: true,
          color: NAVY_DARK,
        });
        slide.addText(rec.detail, {
          x: rx + 0.28,
          y: ry + 0.92,
          w: 5.2,
          h: 0.75,
          fontFace: FONT,
          fontSize: 11.2,
          color: INK,
          valign: 'top',
          lineSpacing: 16,
        });
      });

      slide.addShape(pptx.ShapeType.rect, { x: 0.75, y: 5.95, w: 11.83, h: 0.65, fill: { color: NAVY_DARK } });
      slide.addText('Thank you — Group 15 welcomes your questions.', {
        x: 0.75,
        y: 6.08,
        w: 11.83,
        h: 0.4,
        fontFace: FONT,
        fontSize: 15,
        bold: true,
        color: 'FFFFFF',
        align: 'center',
      });
    } else {
      // Standard 2-column layout with EXACT aspect-ratio image (6.20 x 3.68 in => ratio 1.685)
      slide.addText(
        s.bullets.map((b) => `•  ${b}`).join('\n'),
        {
          x: 0.75,
          y: 1.85,
          w: 5.2,
          h: s.heroMetric || s.formulaLines ? 2.85 : 4.2,
          fontFace: FONT,
          fontSize: 13.5,
          color: INK,
          valign: 'top',
          lineSpacing: 22,
        }
      );

      if (s.formulaLines) {
        slide.addShape(pptx.ShapeType.rect, {
          x: 0.75,
          y: 4.88,
          w: 5.2,
          h: 1.38,
          fill: { color: SOFT_NAVY },
          line: { color: NAVY, width: 1 },
        });
        slide.addText(s.formulaLines.join('\n'), {
          x: 1.0,
          y: 5.1,
          w: 4.7,
          h: 0.95,
          fontFace: FONT,
          fontSize: 13,
          bold: true,
          color: NAVY_DARK,
          valign: 'middle',
          lineSpacing: 22,
        });
      } else if (s.heroMetric) {
        slide.addShape(pptx.ShapeType.rect, {
          x: 0.75,
          y: 4.88,
          w: 5.2,
          h: 1.38,
          fill: { color: NAVY_DARK },
        });
        slide.addText(s.heroMetric.value, {
          x: 1.05,
          y: 5.02,
          w: 4.6,
          h: 0.56,
          fontFace: FONT,
          fontSize: 28,
          bold: true,
          color: 'E4B06A',
        });
        slide.addText(`${s.heroMetric.label}   ·   ${s.heroMetric.sub ?? ''}`, {
          x: 1.05,
          y: 5.66,
          w: 4.6,
          h: 0.4,
          fontFace: FONT,
          fontSize: 11.5,
          color: 'FFFFFF',
        });
      }

      const img = getSlideImg(s.visualKind, assets);
      if (img) {
        // White matted card behind exact-aspect-ratio image
        slide.addShape(pptx.ShapeType.rect, {
          x: 6.26,
          y: 1.88,
          w: 6.32,
          h: 3.84,
          fill: { color: 'FFFFFF' },
          line: { color: LINE, width: 1 },
        });
        slide.addImage({
          data: img,
          x: 6.32,
          y: 1.96,
          w: 6.2,
          h: 3.68,
        });
      }
    }

    // Minimal clean footer
    slide.addShape(pptx.ShapeType.rect, { x: 0.75, y: 6.82, w: 11.83, h: 0.015, fill: { color: LINE } });
    slide.addText(
      `SIT Group 15  ·  Maths 1010: Calculus I   |   ${speaker.name} (${formatSeconds(s.durationSec)})`,
      { x: 0.75, y: 6.9, w: 10.2, h: 0.3, fontFace: FONT, fontSize: 10, color: MUTED }
    );
    slide.addText(`${s.slideNumber} / ${slides.length}`, {
      x: 11.2,
      y: 6.9,
      w: 1.38,
      h: 0.3,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: NAVY,
      align: 'right',
    });
  }

  await pptx.writeFile({ fileName: `SIT-Group15-Window-Optimization-${deckLabel}.pptx` });
}

export async function exportSlidesToPdf(slides: SlideDefinition[], deckLabel: string): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'in', format: 'letter' }); // 11 × 8.5 in
  const assets = await buildAssets();
  const panels = getPanelLayouts();

  slides.forEach((s, idx) => {
    if (idx > 0) doc.addPage();
    const speaker = getSpeaker(s.speakerNumber);

    if (s.slideNumber === 1) {
      doc.setFillColor(19, 41, 68);
      doc.rect(0, 0, 11, 8.5, 'F');
      doc.setFillColor(199, 123, 27);
      doc.rect(0.65, 0.9, 0.85, 0.08, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(228, 176, 106);
      doc.text(s.kicker, 0.65, 1.35);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(26);
      doc.setTextColor(255, 255, 255);
      doc.text(doc.splitTextToSize(s.title, 5.55), 0.65, 1.9);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(199, 211, 227);
      doc.text(s.subtitle ?? '', 0.65, 3.6);

      doc.setDrawColor(59, 83, 115);
      doc.line(0.65, 3.9, 6.0, 3.9);

      doc.setFontSize(11);
      doc.setTextColor(232, 238, 246);
      let my = 4.3;
      s.bullets.forEach((b) => {
        doc.text(b, 0.65, my);
        my += 0.34;
      });

      if (assets.titlePhoto) {
        doc.addImage(assets.titlePhoto, 'JPEG', 6.55, 0.95, 3.85, 4.08);
      }

      doc.setFillColor(30, 56, 88);
      doc.rect(0.65, 6.65, 9.7, 1.0, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(228, 176, 106);
      doc.text(`Speaker Note — ${speaker.name} (${speaker.timeSlot}):`, 0.85, 6.92);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(232, 238, 246);
      doc.text(doc.splitTextToSize(s.speakerScript, 9.3), 0.85, 7.16);
      return;
    }

    // Content slides
    doc.setFillColor(248, 249, 251);
    doc.rect(0, 0, 11, 8.5, 'F');
    doc.setFillColor(199, 123, 27);
    doc.rect(0, 0, 11, 0.1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(199, 123, 27);
    doc.text(s.kicker, 0.6, 0.56);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(19, 41, 68);
    doc.text(doc.splitTextToSize(s.title, 9.8), 0.6, 0.96);

    doc.setDrawColor(220, 226, 236);
    doc.line(0.6, 1.25, 10.4, 1.25);

    if (s.visualKind === 'methodology-flow') {
      doc.addImage(assets.flow, 'PNG', 0.6, 1.5, 9.8, 2.7);
      let by = 4.65;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(24, 30, 41);
      s.bullets.forEach((b) => {
        const lines = doc.splitTextToSize(`•  ${b}`, 9.6);
        doc.text(lines, 0.6, by);
        by += lines.length * 0.24 + 0.15;
      });
    } else if (s.visualKind === 'panel-table') {
      let ty = 1.6;
      doc.setFillColor(19, 41, 68);
      doc.rect(0.6, ty, 9.8, 0.42, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(255, 255, 255);
      doc.text('Layout', 0.72, ty + 0.26);
      doc.text('W × H (m)', 3.65, ty + 0.26);
      doc.text('Top', 4.78, ty + 0.26);
      doc.text('Side Gap', 5.55, ty + 0.26);
      doc.text('Frame', 6.55, ty + 0.26);
      doc.text('1-Win Rear', 7.55, ty + 0.26);
      doc.text('3-Win Center', 8.9, ty + 0.26);
      ty += 0.42;

      panels.forEach((p) => {
        doc.setFillColor(p.id === 'panel-b' ? 253 : 255, p.id === 'panel-b' ? 245 : 255, p.id === 'panel-b' ? 233 : 255);
        doc.setDrawColor(220, 226, 236);
        doc.rect(0.6, ty, 9.8, 0.48, 'FD');
        doc.setFont('helvetica', p.id === 'panel-b' ? 'bold' : 'normal');
        doc.setFontSize(8.6);
        doc.setTextColor(24, 30, 41);
        doc.text(`${p.code} · ${p.name}`, 0.72, ty + 0.3);
        doc.text(`${p.widthM.toFixed(3)}×${p.heightM.toFixed(2)}`, 3.65, ty + 0.3);
        doc.text(p.topM.toFixed(2), 4.78, ty + 0.3);
        doc.text(`${p.maxSidewaysDistanceM.toFixed(3)} m`, 5.55, ty + 0.3);
        doc.text(`${p.totalPerimeterM.toFixed(2)} m`, 6.55, ty + 0.3);
        doc.text(`${p.oneWindowRearGainPercent > 0 ? '+' : ''}${p.oneWindowRearGainPercent.toFixed(2)}%`, 7.6, ty + 0.3);
        doc.text(`${p.centerlineRearGainPercent > 0 ? '+' : ''}${p.centerlineRearGainPercent.toFixed(2)}%`, 9.0, ty + 0.3);
        ty += 0.48;
      });

      let by = ty + 0.48;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      s.bullets.forEach((b) => {
        const lines = doc.splitTextToSize(`•  ${b}`, 9.6);
        doc.text(lines, 0.6, by);
        by += lines.length * 0.22 + 0.14;
      });
    } else if (s.visualKind === 'recommendations-grid') {
      PRACTICAL_RECOMMENDATIONS.forEach((rec, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const rx = 0.6 + col * 5.05;
        const ry = 1.65 + row * 2.1;
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(220, 226, 236);
        doc.rect(rx, ry, 4.75, 1.85, 'FD');
        doc.setFillColor(i < 2 ? 199 : 30, i < 2 ? 123 : 64, i < 2 ? 27 : 104);
        doc.rect(rx, ry, 4.75, 0.06, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(199, 123, 27);
        doc.text(rec.metric, rx + 0.2, ry + 0.34);
        doc.setFontSize(11.5);
        doc.setTextColor(19, 41, 68);
        doc.text(doc.splitTextToSize(rec.heading, 4.35), rx + 0.2, ry + 0.64);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(24, 30, 41);
        doc.text(doc.splitTextToSize(rec.detail, 4.35), rx + 0.2, ry + 1.12);
      });
    } else {
      let by = 1.65;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(24, 30, 41);
      s.bullets.forEach((b) => {
        const lines = doc.splitTextToSize(`•  ${b}`, 4.3);
        doc.text(lines, 0.6, by);
        by += lines.length * 0.22 + 0.16;
      });

      if (s.formulaLines) {
        doc.setFillColor(237, 242, 248);
        doc.setDrawColor(30, 64, 104);
        doc.rect(0.6, 4.85, 4.3, 1.25, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(19, 41, 68);
        doc.text(s.formulaLines, 0.78, 5.38);
      } else if (s.heroMetric) {
        doc.setFillColor(19, 41, 68);
        doc.rect(0.6, 4.85, 4.3, 1.25, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(228, 176, 106);
        doc.text(s.heroMetric.value, 0.82, 5.4);
        doc.setFontSize(9.5);
        doc.setTextColor(255, 255, 255);
        doc.text(`${s.heroMetric.label} · ${s.heroMetric.sub ?? ''}`, 0.82, 5.78);
      }

      const img = getSlideImg(s.visualKind, assets);
      if (img) {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(220, 226, 236);
        doc.rect(5.2, 1.6, 5.2, 3.22, 'FD');
        doc.addImage(img, img.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG', 5.26, 1.66, 5.08, 3.015);
      }
    }

    // Speaker notes strip
    doc.setFillColor(237, 242, 248);
    doc.rect(0.6, 6.72, 9.8, 1.0, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(19, 41, 68);
    doc.text(`Speaker Note — ${speaker.name} (${speaker.timeSlot}):`, 0.78, 6.96);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(45, 55, 72);
    doc.text(doc.splitTextToSize(s.speakerScript, 9.45), 0.78, 7.18);

    doc.setFontSize(8);
    doc.setTextColor(120, 130, 145);
    doc.text('SIT Group 15 · Maths 1010: Calculus I', 0.6, 8.1);
    doc.text(`${s.slideNumber} / ${slides.length}`, 10.4, 8.1, { align: 'right' });
  });

  doc.save(`SIT-Group15-Slides-${deckLabel}.pdf`);
}

export async function exportWrittenReportToPdf(): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }); // 210 × 297 mm
  const assets = await buildAssets();
  const panels = getPanelLayouts();
  const stats = getSession2Stats(SESSION_2_READINGS);

  const margin = 16;
  const contentW = 210 - margin * 2;

  const headerFooter = (pageNum: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 130, 145);
    doc.text('Shaggar Institute of Technology · Maths 1010: Calculus I · Group 15', margin, 10);
    doc.setDrawColor(220, 226, 236);
    doc.line(margin, 12.5, 210 - margin, 12.5);
    doc.line(margin, 285, 210 - margin, 285);
    doc.text('Unified Classroom Window Optimization Report', margin, 290);
    doc.text(`Page ${pageNum} of 5`, 210 - margin, 290, { align: 'right' });
  };

  const sectionHeading = (title: string, y: number): number => {
    doc.setFont('times', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(19, 41, 68);
    doc.text(title, margin, y);
    doc.setDrawColor(199, 123, 27);
    doc.setLineWidth(0.5);
    doc.line(margin, y + 1.8, margin + 26, y + 1.8);
    return y + 7.5;
  };

  const bodyPara = (text: string, y: number, size = 9.5): number => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(30, 36, 48);
    const lines = doc.splitTextToSize(text, contentW);
    doc.text(lines, margin, y);
    return y + lines.length * (size * 0.43) + 3;
  };

  // ==================== PAGE 1 ====================
  headerFooter(1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(199, 123, 27);
  doc.text('I. Project Title  ·  Fall 2026 (Quarter 1)', margin, 23);

  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(19, 41, 68);
  doc.text(doc.splitTextToSize(PROJECT_INFO.title, contentW), margin, 33);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(90, 100, 117);
  doc.text(`${PROJECT_INFO.institution}  ·  ${PROJECT_INFO.course}  ·  ${PROJECT_INFO.instructor}  ·  ${PROJECT_INFO.date}`, margin, 51);

  let y = 62;
  y = sectionHeading('II. Project Participants (Group 15)', y);
  doc.setFillColor(19, 41, 68);
  doc.rect(margin, y - 4, contentW, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('#', margin + 2, y + 1);
  doc.text('Full Name', margin + 9, y + 1);
  doc.text('ID Number', margin + 62, y + 1);
  doc.text('Contribution', margin + 102, y + 1);
  y += 5;

  GROUP_MEMBERS.forEach((m, i) => {
    doc.setFillColor(i % 2 === 0 ? 255 : 247, i % 2 === 0 ? 255 : 248, i % 2 === 0 ? 255 : 250);
    doc.rect(margin, y - 1.5, contentW, 7.5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(24, 30, 41);
    doc.text(String(m.number), margin + 2, y + 3.2);
    doc.text(m.name, margin + 9, y + 3.2);
    doc.text(m.id, margin + 62, y + 3.2);
    doc.text(doc.splitTextToSize(m.role, 72), margin + 102, y + 3.2);
    y += 7.5;
  });

  y += 8;
  y = sectionHeading('III. Abstract', y);
  REPORT_PROSE.abstract.forEach((p) => { y = bodyPara(p, y); });

  y += 4;
  y = sectionHeading('IV. Motivation', y);
  REPORT_PROSE.motivation.forEach((p) => { y = bodyPara(p, y); });

  // ==================== PAGE 2 ====================
  doc.addPage();
  headerFooter(2);
  y = 23;
  y = sectionHeading('V. Potential Applications', y);
  REPORT_PROSE.applications.forEach((p) => { y = bodyPara(p, y); });

  y += 3;
  doc.addImage(assets.wallCompare, 'PNG', margin, y, contentW, 105.7);
  y += 110;

  y = sectionHeading('VI. Project Design and Methodology', y);
  y = bodyPara(REPORT_PROSE.methodologyIntro, y);
  y = bodyPara(REPORT_PROSE.honestChecks, y, 8.7);

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(19, 41, 68);
  doc.text('Measured Baseline: 11.80 × 8.07 × 4.19 m · West wall (270°) · 3 transparent panes (1.21 × 2.30 m)', margin, y);
  y += 5;
  doc.text(`Single pane area a = ${CLASSROOM_DATA.singleWindowAreaM2} m² · Total glass A = ${CLASSROOM_DATA.totalWindowAreaM2} m² (${CLASSROOM_DATA.wwrPercent}% of wall)`, margin, y);
  y += 5;
  doc.text(`Existing sill = ${CLASSROOM_DATA.sillHeightM.toFixed(2)} m · Top = ${CLASSROOM_DATA.topHeightM.toFixed(2)} m · Existing top clearance = ${CLASSROOM_DATA.existingTopClearanceM.toFixed(2)} m`, margin, y);

  // ==================== PAGE 3 ====================
  doc.addPage();
  headerFooter(3);
  y = 23;
  y = sectionHeading('VI (cont.). The Single Unified Calculus I Model', y);
  doc.addImage(assets.stripDiagram, 'PNG', margin, y, contentW, 105.7);
  y += 110;

  doc.setFillColor(237, 242, 248);
  doc.setDrawColor(30, 64, 104);
  doc.rect(margin, y, contentW, 42, 'FD');
  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(19, 41, 68);
  doc.text('Fixed pane area:  a = 1.21 × 2.30 = 2.783 m²  ⇒  w = a / h', margin + 4, y + 8);
  doc.text('Strip integral:   P(d, h) = w ∫₀ʰ [d·z / (d² + z²)²] dz = [a / (2d)] · [h / (d² + h²)]', margin + 4, y + 15.5);
  doc.text("Quotient Rule:    f(h) = h / (d² + h²)  ⇒  f'(h) = (d² − h²) / (d² + h²)²", margin + 4, y + 23);
  doc.text("In back half (d ≥ 5.90 m > h):  f'(h) > 0 everywhere on [2.30, 2.69]", margin + 4, y + 30.5);
  doc.text('Upper endpoint (0.50 m beam):   h = 2.69 m, w = 1.035 m, top = 3.69 m', margin + 4, y + 38);
  y += 49;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(19, 41, 68);
  doc.text('Core Assumptions & Scope', margin, y);
  y += 4.5;
  MODEL_ASSUMPTIONS.forEach((a) => {
    y = bodyPara(`• ${a.title}: ${a.detail}`, y, 8.7);
  });

  // ==================== PAGE 4 ====================
  doc.addPage();
  headerFooter(4);
  y = 23;
  y = sectionHeading('VII. Results and Field Evidence', y);

  doc.addImage(assets.session1, 'PNG', margin, y, 86, 51);
  doc.addImage(assets.session2, 'PNG', margin + 92, y, 86, 51);
  y += 55;

  y = bodyPara(
    `2:18 p.m. readings dropped 89.7% (${SESSION_1_READINGS[0].illuminanceLux} → ${SESSION_1_READINGS[1].illuminanceLux} → ${SESSION_1_READINGS[2].illuminanceLux} lux). At 5:48 p.m., ${stats.count} timed readings showed a U-shaped pattern: min ${stats.min} lux, max ${stats.max} lux, mean ${stats.mean.toFixed(2)} lux, median ${stats.median} lux, sample SD ${stats.stdDevSample.toFixed(2)} lux.`,
    y,
    9
  );

  // Table 2: Panel A/B/C
  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(19, 41, 68);
  doc.text('Table 1. Unified Model Comparison (Fixed Glass Area = 8.349 m²)', margin, y);
  y += 4;
  doc.setFillColor(19, 41, 68);
  doc.rect(margin, y, contentW, 7, 'F');
  doc.setFontSize(7.8);
  doc.setTextColor(255, 255, 255);
  doc.text('Layout', margin + 2, y + 4.7);
  doc.text('W × H (m)', margin + 59, y + 4.7);
  doc.text('Top', margin + 84, y + 4.7);
  doc.text('Side Gap', margin + 98, y + 4.7);
  doc.text('Frame', margin + 117, y + 4.7);
  doc.text('1-Win Rear', margin + 135, y + 4.7);
  doc.text('3-Win Center', margin + 155, y + 4.7);
  y += 7;

  panels.forEach((p) => {
    doc.setFillColor(p.id === 'panel-b' ? 253 : 255, p.id === 'panel-b' ? 245 : 255, p.id === 'panel-b' ? 233 : 255);
    doc.setDrawColor(220, 226, 236);
    doc.rect(margin, y, contentW, 6.8, 'FD');
    doc.setFont('helvetica', p.id === 'panel-b' ? 'bold' : 'normal');
    doc.setFontSize(7.7);
    doc.setTextColor(24, 30, 41);
    doc.text(`${p.code} · ${p.name}`, margin + 2, y + 4.6);
    doc.text(`${p.widthM.toFixed(3)}×${p.heightM.toFixed(2)}`, margin + 59, y + 4.6);
    doc.text(p.topM.toFixed(2), margin + 84, y + 4.6);
    doc.text(`${p.maxSidewaysDistanceM.toFixed(3)} m`, margin + 98, y + 4.6);
    doc.text(`${p.totalPerimeterM.toFixed(2)} m`, margin + 117, y + 4.6);
    doc.text(`${p.oneWindowRearGainPercent > 0 ? '+' : ''}${p.oneWindowRearGainPercent.toFixed(2)}%`, margin + 136, y + 4.6);
    doc.text(`${p.centerlineRearGainPercent > 0 ? '+' : ''}${p.centerlineRearGainPercent.toFixed(2)}%`, margin + 156, y + 4.6);
    y += 6.8;
  });

  y += 7;
  doc.addImage(assets.limitingRay, 'PNG', margin, y, 86, 51);
  doc.addImage(assets.frameTradeoff, 'PNG', margin + 92, y, 86, 51);
  y += 56;

  if (assets.fieldPhoto) {
    doc.addImage(assets.fieldPhoto, 'JPEG', margin, y, 68, 40.3);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(19, 41, 68);
    doc.text('Supplementary Context: SIT Lecture Hall', margin + 73, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(70, 80, 95);
    doc.text(doc.splitTextToSize(LECTURE_HALL_CONTEXT.note, contentW - 73), margin + 73, y + 14);
  }

  // ==================== PAGE 5 ====================
  doc.addPage();
  headerFooter(5);
  y = 23;
  y = sectionHeading('VIII. Future Work', y);
  REPORT_PROSE.futureWork.forEach((p) => { y = bodyPara(p, y, 9.4); });

  y += 4;
  y = sectionHeading('IX. Conclusion', y);
  REPORT_PROSE.conclusion.forEach((p) => { y = bodyPara(p, y, 9.4); });

  y += 4;
  y = sectionHeading('X. Acknowledgment', y);
  y = bodyPara(REPORT_PROSE.acknowledgment, y, 9.4);

  y += 5;
  y = sectionHeading('References (APA 7th Edition)', y);
  APA_REFERENCES.forEach((ref) => {
    y = bodyPara(`${ref.citation} ${ref.url}`, y, 8.6);
  });

  doc.save('SIT-Group15-Unified-Report-5Pages.pdf');
}

export function exportSession2Csv(): void {
  const header = 'elapsed_time_s,illuminance_lux\n';
  const rows = SESSION_2_READINGS.map((r) => `${r.timeSec.toFixed(1)},${r.illuminanceLux}`).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'SIT-Group15-548PM-Raw-Lux-Readings.csv';
  a.click();
  URL.revokeObjectURL(url);
}
