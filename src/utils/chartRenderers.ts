import {
  CLASSROOM_DATA,
  SESSION_1_READINGS,
  SESSION_2_READINGS,
} from '../data/classroomData';
import {
  fOfH,
  getPanelLayouts,
  getSession1DropStats,
  limitingRayAngleDeg,
} from '../math/windowModel';

const NAVY = '#132944';
const NAVY_MID = '#1E4068';
const AMBER = '#C77B1B';
const AMBER_SOFT = 'rgba(199, 123, 27, 0.22)';
const INK = '#181E29';
const MUTED = '#5A6475';
const GRID = '#E3E7EE';
const WALL = '#F3F5F8';
const GLASS = '#CEE2F3';
const FONT = 'Arial, Helvetica, sans-serif';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  return [canvas, ctx];
}

/**
 * Loads an image and center-crops it to the EXACT target aspect ratio so PowerPoint/PDF
 * NEVER stretches or distorts the photo in any viewer!
 */
export async function loadCroppedImageDataUrl(src: string, targetAspect: number): Promise<string | null> {
  return await new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (!iw || !ih) {
        resolve(null);
        return;
      }
      const srcAspect = iw / ih;
      let sx = 0;
      let sy = 0;
      let sw = iw;
      let sh = ih;
      if (srcAspect > targetAspect) {
        sw = ih * targetAspect;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / targetAspect;
        sy = (ih - sh) / 2;
      }
      const outW = 1280;
      const outH = Math.round(outW / targetAspect);
      const [canvas, ctx] = makeCanvas(outW, outH);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// 1280 × 760 => exact aspect ratio 1.6842 (matches PPT box 6.2 × 3.68 in = 1.6848)
export function renderWallComparePng(): string {
  const W = 1280;
  const H = 760;
  const [canvas, ctx] = makeCanvas(W, H);
  const c = CLASSROOM_DATA;
  const panels = getPanelLayouts();
  const panelA = panels.find((p) => p.id === 'panel-a')!;
  const panelB = panels.find((p) => p.id === 'panel-b')!;

  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('West Wall: Equal Glass Area (8.349 m²) in Both Layouts', 48, 58);

  const drawWall = (ox: number, oy: number, wPx: number, hPx: number, panel: typeof panelA, accent: string, tag: string) => {
    const sx = wPx / c.widthM;
    const sy = hPx / c.heightM;

    ctx.fillStyle = NAVY;
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText(tag, ox, oy - 48);
    ctx.fillStyle = MUTED;
    ctx.font = `20px ${FONT}`;
    ctx.fillText(`${panel.widthM.toFixed(3)} × ${panel.heightM.toFixed(2)} m  ·  Top ${panel.topM.toFixed(2)} m  ·  Clearance ${panel.clearanceM.toFixed(2)} m`, ox, oy - 18);

    // Wall box
    ctx.fillStyle = WALL;
    ctx.fillRect(ox, oy, wPx, hPx);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(ox, oy, wPx, hPx);

    // Equal bay guides on Panel B
    if (panel.id === 'panel-b') {
      ctx.save();
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = '#9BA6B8';
      ctx.lineWidth = 2;
      [1, 2].forEach((k) => {
        const bx = ox + (k * wPx) / 3;
        ctx.beginPath();
        ctx.moveTo(bx, oy);
        ctx.lineTo(bx, oy + hPx);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Windows
    panel.centersM.forEach((cxM) => {
      const wx = ox + (cxM - panel.widthM / 2) * sx;
      const wy = oy + hPx - (c.sillHeightM + panel.heightM) * sy;
      const ww = panel.widthM * sx;
      const wh = panel.heightM * sy;

      ctx.fillStyle = panel.id === 'panel-b' ? '#BFE0F5' : GLASS;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(wx, wy, ww, wh);

      // Top highlight bar
      ctx.fillStyle = accent;
      ctx.fillRect(wx, wy, ww, 7);
    });

    // Bottom spec bar
    ctx.fillStyle = MUTED;
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(`Frame: ${panel.totalPerimeterM.toFixed(2)} m   ·   Max side gap: ${panel.maxSidewaysDistanceM.toFixed(3)} m`, ox, oy + hPx + 36);
  };

  drawWall(48, 165, 560, 290, panelA, NAVY_MID, 'Panel A · Existing Layout');
  drawWall(672, 165, 560, 290, panelB, AMBER, 'Panel B · Proposed Equal Bays');

  // Bottom callout summary strip
  ctx.fillStyle = '#EDF2F8';
  ctx.fillRect(48, 545, W - 96, 155);
  ctx.strokeStyle = '#C9D4E4';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 545, W - 96, 155);

  ctx.fillStyle = NAVY;
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('Key Geometry Notes', 78, 594);
  ctx.fillStyle = INK;
  ctx.font = `21px ${FONT}`;
  ctx.fillText('•  Horizontal check: 2(1.10) + 3(1.21) + 2(1.17) = 8.17 m vs 8.07 m span — Panel A uses 1.05 m margins.', 78, 634);
  ctx.fillText('•  Panel B centers: 1.345 m, 4.035 m, 6.725 m  (equal 2.69 m bays, +13.88% rear centerline gain).', 78, 670);

  return canvas.toDataURL('image/png');
}

export function renderStripDiagramPng(): string {
  const W = 1280;
  const H = 760;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Radiant Strip Geometry (Horizontal Desk Sensor at Sill Height)', 48, 58);

  const wallX = 210;
  const sillY = 530;
  const topY = 175;
  const deskX = 1090;

  // Floor / sill reference line
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = MUTED;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(140, sillY);
  ctx.lineTo(1180, sillY);
  ctx.stroke();
  ctx.restore();

  // Window wall bar
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(wallX, 110);
  ctx.lineTo(wallX, 600);
  ctx.stroke();

  // Glass opening
  ctx.fillStyle = GLASS;
  ctx.fillRect(wallX - 10, topY, 20, sillY - topY);

  // Highlighted thin strip at height z
  const stripY = 265;
  ctx.fillStyle = AMBER;
  ctx.fillRect(wallX - 16, stripY - 12, 32, 24);

  // Ray r from strip to horizontal sensor
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(wallX + 16, stripY);
  ctx.lineTo(deskX, sillY);
  ctx.stroke();

  // Sensor dot
  ctx.fillStyle = NAVY;
  ctx.beginPath();
  ctx.arc(deskX, sillY, 12, 0, Math.PI * 2);
  ctx.fill();

  // Angle arc at sensor
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(deskX, sillY, 90, Math.PI, Math.PI + Math.atan((sillY - stripY) / (deskX - wallX)), false);
  ctx.stroke();

  // Vertical z arrow
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(wallX - 55, stripY);
  ctx.lineTo(wallX - 55, sillY);
  ctx.stroke();
  ctx.fillStyle = AMBER;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('z', wallX - 88, (stripY + sillY) / 2 + 8);

  // Total height h bracket
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(wallX - 108, topY);
  ctx.lineTo(wallX - 108, sillY);
  ctx.stroke();
  ctx.fillStyle = NAVY;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('h', wallX - 142, (topY + sillY) / 2 + 8);

  // Labels
  ctx.fillStyle = AMBER;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('Thin glass strip (width w, height dz)', wallX + 36, stripY - 22);
  ctx.fillStyle = INK;
  ctx.font = `bold 25px ${FONT}`;
  ctx.fillText('r = √(d² + z²)', 615, 365);
  ctx.fillText('Depth d from window wall', 520, sillY + 46);
  ctx.fillStyle = NAVY;
  ctx.fillText('Horizontal sensor (desk)', deskX - 180, sillY + 46);

  // Bottom projection formula bar
  ctx.fillStyle = '#FDF5E9';
  ctx.fillRect(48, 635, W - 96, 84);
  ctx.fillStyle = '#9E5E0E';
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('Projection factors: (d/r) · (z/r) · (1/r²) = d·z / (d² + z²)²   →   P(d, h) = [a / (2d)] · [h / (d² + h²)]', 82, 686);

  return canvas.toDataURL('image/png');
}

export function renderSession1Png(): string {
  const W = 1280;
  const H = 760;
  const [canvas, ctx] = makeCanvas(W, H);
  const s1 = getSession1DropStats(SESSION_1_READINGS);

  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('2:18 p.m. Fixed Sites — Steep Daylight Drop (Lights Off)', 48, 58);

  const padL = 120;
  const padR = 70;
  const padT = 120;
  const padB = 140;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const maxLux = 440;

  ctx.strokeStyle = GRID;
  ctx.lineWidth = 2;
  for (let lux = 0; lux <= 400; lux += 100) {
    const y = padT + ph - (lux / maxLux) * ph;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + pw, y);
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = `22px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${lux}`, padL - 18, y + 7);
  }
  ctx.textAlign = 'left';

  // Axes
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + ph);
  ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  const slotX = [padL + pw * 0.18, padL + pw * 0.5, padL + pw * 0.82];
  const barW = 145;

  SESSION_1_READINGS.forEach((r, idx) => {
    const cx = slotX[idx];
    const bh = (r.illuminanceLux / maxLux) * ph;
    const by = padT + ph - bh;
    ctx.fillStyle = idx === 0 ? AMBER : NAVY_MID;
    ctx.fillRect(cx - barW / 2, by, barW, bh);

    ctx.fillStyle = INK;
    ctx.font = `bold 32px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${r.illuminanceLux} lux`, cx, by - 18);

    ctx.fillStyle = INK;
    ctx.font = `bold 23px ${FONT}`;
    ctx.fillText(r.position, cx, padT + ph + 40);
    ctx.fillStyle = MUTED;
    ctx.font = `20px ${FONT}`;
    ctx.fillText(`${r.distanceM.toFixed(2)} m`, cx, padT + ph + 70);
  });

  // Drop callouts
  ctx.fillStyle = '#9E5E0E';
  ctx.font = `bold 23px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`−${s1.firstHalfDropLux} lux`, (slotX[0] + slotX[1]) / 2, padT + 145);
  ctx.fillText(`−${s1.secondHalfDropLux} lux`, (slotX[1] + slotX[2]) / 2, padT + 315);

  ctx.fillStyle = MUTED;
  ctx.font = `20px ${FONT}`;
  ctx.fillText(`Total drop: ${s1.totalDropPercent.toFixed(1)}%   ·   Window-to-rear ratio: ${s1.windowToRearRatio.toFixed(2)}×`, padL + pw / 2, H - 30);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function renderSession2Png(): string {
  const W = 1280;
  const H = 760;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('5:48 p.m. Walking Log — U-Shaped Pattern (23 Readings)', 48, 58);

  const padL = 110;
  const padR = 56;
  const padT = 120;
  const padB = 130;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const minLux = 20;
  const maxLux = 80;
  const maxT = 23.2;

  ctx.strokeStyle = GRID;
  ctx.lineWidth = 2;
  for (let lux = 20; lux <= 80; lux += 10) {
    const y = padT + ph - ((lux - minLux) / (maxLux - minLux)) * ph;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + pw, y);
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = `22px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${lux}`, padL - 16, y + 7);
  }
  ctx.textAlign = 'left';

  // Dip zone highlight
  const dipX1 = padL + (8.0 / maxT) * pw;
  const dipX2 = padL + (10.9 / maxT) * pw;
  ctx.fillStyle = 'rgba(199, 123, 27, 0.14)';
  ctx.fillRect(dipX1, padT, dipX2 - dipX1, ph);
  ctx.fillStyle = '#9E5E0E';
  ctx.font = `bold 21px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Lowest zone: 29 lux (8.4–10.5 s)', (dipX1 + dipX2) / 2, padT + 34);
  ctx.textAlign = 'left';

  // Axes
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + ph);
  ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  // Line
  ctx.strokeStyle = NAVY_MID;
  ctx.lineWidth = 5;
  ctx.beginPath();
  SESSION_2_READINGS.forEach((r, idx) => {
    const x = padL + (r.timeSec / maxT) * pw;
    const y = padT + ph - ((r.illuminanceLux - minLux) / (maxLux - minLux)) * ph;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  SESSION_2_READINGS.forEach((r) => {
    const x = padL + (r.timeSec / maxT) * pw;
    const y = padT + ph - ((r.illuminanceLux - minLux) / (maxLux - minLux)) * ph;
    const ext = r.illuminanceLux === 29 || r.illuminanceLux === 71 || r.timeSec === 0;
    ctx.fillStyle = ext ? AMBER : NAVY_MID;
    ctx.beginPath();
    ctx.arc(x, y, ext ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Annotations
  ctx.fillStyle = NAVY;
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('Start: 38 lux', padL + 12, padT + ph - ((38 - minLux) / (maxLux - minLux)) * ph - 22);
  ctx.fillStyle = '#9E5E0E';
  const pxMax = padL + (19.7 / maxT) * pw;
  const pyMax = padT + ph - ((71 - minLux) / (maxLux - minLux)) * ph;
  ctx.textAlign = 'center';
  ctx.fillText('Peak: 71 lux (19.7 s)', pxMax - 40, pyMax - 24);

  ctx.fillStyle = MUTED;
  ctx.font = `22px ${FONT}`;
  for (let t = 0; t <= 20; t += 5) {
    ctx.fillText(`${t} s`, padL + (t / maxT) * pw, padT + ph + 38);
  }
  ctx.fillStyle = INK;
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('Elapsed time (s)  —  walking speed not measured', padL + pw / 2, H - 30);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function renderDerivativeCurvePng(): string {
  const W = 1280;
  const H = 760;
  const [canvas, ctx] = makeCanvas(W, H);
  const rearD = CLASSROOM_DATA.lengthM; // 11.80 m

  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Rear-Wall Score f(h) = h / (d² + h²)  at  d = 11.80 m', 48, 58);

  const padL = 135;
  const padR = 60;
  const padT = 120;
  const padB = 125;
  const pw = W - padL - padR;
  const ph = H - padT - padB;

  const hMin = 1.6;
  const hMax = 3.1;
  const baseVal = fOfH(rearD, 2.3);
  const normMin = 0.7;
  const normMax = 1.32;

  const tx = (h: number) => padL + ((h - hMin) / (hMax - hMin)) * pw;
  const ty = (ratio: number) => padT + ph - ((ratio - normMin) / (normMax - normMin)) * ph;

  // Ceiling limit zone (h > 2.69 m)
  const capX = tx(2.69);
  ctx.fillStyle = 'rgba(185, 28, 28, 0.08)';
  ctx.fillRect(capX, padT, padL + pw - capX, ph);
  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(capX, padT);
  ctx.lineTo(capX, padT + ph);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#B91C1C';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('0.50 m beam', capX + 12, padT + 34);
  ctx.fillText('limit (2.69 m)', capX + 12, padT + 60);

  // Horizontal grid
  ctx.strokeStyle = GRID;
  ctx.lineWidth = 2;
  [0.8, 0.9, 1.0, 1.1, 1.2, 1.3].forEach((r) => {
    const y = ty(r);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + pw, y);
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = `21px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round((r - 1) * 100)}%`, padL - 18, y + 7);
  });
  ctx.textAlign = 'left';

  // Axes
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + ph);
  ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  // Curve
  ctx.strokeStyle = NAVY_MID;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const h = hMin + (i / 100) * (hMax - hMin);
    const ratio = fOfH(rearD, h) / baseVal;
    const x = tx(h);
    const y = ty(ratio);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Baseline marker (h = 2.30 m)
  const bx = tx(2.3);
  const by = ty(1.0);
  ctx.fillStyle = NAVY;
  ctx.beginPath();
  ctx.arc(bx, by, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = NAVY;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('Existing: 2.30 m (0%)', bx - 220, by - 22);

  // Optimal marker (h = 2.69 m)
  const ox = tx(2.69);
  const oy = ty(fOfH(rearD, 2.69) / baseVal);
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(ox, oy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#9E5E0E';
  ctx.font = `bold 23px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('Optimal: 2.69 m (+15.40%)', ox - 20, oy - 24);

  ctx.textAlign = 'center';
  ctx.fillStyle = MUTED;
  ctx.font = `21px ${FONT}`;
  [1.8, 2.0, 2.3, 2.5, 2.69, 3.0].forEach((h) => {
    ctx.fillText(`${h.toFixed(2)}`, tx(h), padT + ph + 38);
  });
  ctx.fillStyle = INK;
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('Window height h (m)  —  f′(h) > 0 everywhere on [1.6, 3.1]', padL + pw / 2, H - 30);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function renderLimitingRayPng(): string {
  const W = 1280;
  const H = 760;
  const [canvas, ctx] = makeCanvas(W, H);
  const c = CLASSROOM_DATA;

  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Limiting Rays to Rear Wall (1.00 m Measurement Height)', 48, 58);

  const ox = 100;
  const oy = 135;
  const rw = 1080;
  const rh = 440;
  const sx = rw / c.lengthM;
  const sy = rh / c.heightM;

  ctx.fillStyle = WALL;
  ctx.fillRect(ox, oy, rw, rh);

  const y1m = oy + rh - 1.0 * sy;
  const y330 = oy + rh - 3.3 * sy;
  const y369 = oy + rh - 3.69 * sy;

  // Gain wedge
  ctx.fillStyle = AMBER_SOFT;
  ctx.beginPath();
  ctx.moveTo(ox, y369);
  ctx.lineTo(ox + rw, y1m);
  ctx.lineTo(ox, y330);
  ctx.closePath();
  ctx.fill();

  // Room outline
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(ox, oy, rw, rh);

  // Dashed 1.00 m sensor line
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#7E8899';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox, y1m);
  ctx.lineTo(ox + rw, y1m);
  ctx.stroke();
  ctx.restore();

  // Rays
  ctx.strokeStyle = NAVY_MID;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ox, y330);
  ctx.lineTo(ox + rw, y1m);
  ctx.stroke();

  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(ox, y369);
  ctx.lineTo(ox + rw, y1m);
  ctx.stroke();

  // Window markers
  ctx.strokeStyle = NAVY_MID;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(ox, y330);
  ctx.lineTo(ox, y1m);
  ctx.stroke();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(ox - 12, y369);
  ctx.lineTo(ox - 12, y1m);
  ctx.stroke();

  // Rear point
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(ox + rw, y1m, 10, 0, Math.PI * 2);
  ctx.fill();

  // Labels
  ctx.fillStyle = NAVY_MID;
  ctx.font = `bold 23px ${FONT}`;
  ctx.fillText('3.30 m', ox - 86, y330 + 8);
  ctx.fillText(`Current limit: ${limitingRayAngleDeg(2.3).toFixed(2)}°`, ox + 240, y330 + 168);

  ctx.fillStyle = '#9E5E0E';
  ctx.fillText('3.69 m', ox - 86, y369 + 8);
  ctx.fillText(`Proposed limit: ${limitingRayAngleDeg(2.69).toFixed(2)}°`, ox + 460, y369 + 54);

  ctx.fillStyle = INK;
  ctx.font = `21px ${FONT}`;
  ctx.fillText('1.00 m', ox - 86, y1m + 8);
  ctx.fillText('Rear desk point', ox + rw - 170, y1m + 42);
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Room depth: 11.80 m   ·   tan θ = h / 11.80', ox + rw / 2, oy + rh + 54);
  ctx.textAlign = 'left';

  void sx;
  return canvas.toDataURL('image/png');
}

export function renderFrameTradeoffPng(): string {
  const W = 1280;
  const H = 760;
  const [canvas, ctx] = makeCanvas(W, H);

  ctx.fillStyle = INK;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Frame Perimeter Cost Check (All Three Windows Combined)', 48, 58);

  const items = [
    { label: 'Panel A · Existing\n(1.210 × 2.30 m)', value: 21.06, color: NAVY_MID, note: 'Baseline' },
    { label: 'Intermediate\n(1.075 × 2.59 m)', value: 21.99, color: '#58789F', note: '+4.4%' },
    { label: 'Panel B / C · Proposed\n(1.035 × 2.69 m)', value: 22.35, color: AMBER, note: '+6.1% (+1.29 m)' },
  ];

  const padL = 120;
  const padR = 70;
  const padT = 135;
  const padB = 185;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const yMin = 19.5;
  const yMax = 23.2;

  ctx.strokeStyle = GRID;
  ctx.lineWidth = 2;
  [20, 21, 22, 23].forEach((v) => {
    const y = padT + ph - ((v - yMin) / (yMax - yMin)) * ph;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + pw, y);
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = `22px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${v} m`, padL - 18, y + 7);
  });
  ctx.textAlign = 'left';

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + ph);
  ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  const slotX = [padL + pw * 0.18, padL + pw * 0.5, padL + pw * 0.82];
  const barW = 190;

  items.forEach((it, i) => {
    const cx = slotX[i];
    const bh = ((it.value - yMin) / (yMax - yMin)) * ph;
    const by = padT + ph - bh;
    ctx.fillStyle = it.color;
    ctx.fillRect(cx - barW / 2, by, barW, bh);

    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = `bold 32px ${FONT}`;
    ctx.fillText(`${it.value.toFixed(2)} m`, cx, by - 46);
    ctx.fillStyle = i === 2 ? '#9E5E0E' : MUTED;
    ctx.font = `bold 21px ${FONT}`;
    ctx.fillText(it.note, cx, by - 16);

    const lines = it.label.split('\n');
    ctx.fillStyle = INK;
    ctx.font = `bold 21px ${FONT}`;
    ctx.fillText(lines[0], cx, padT + ph + 38);
    ctx.fillStyle = MUTED;
    ctx.font = `20px ${FONT}`;
    ctx.fillText(lines[1], cx, padT + ph + 68);
  });

  ctx.fillStyle = MUTED;
  ctx.font = `21px ${FONT}`;
  ctx.fillText('Note: Equal glass area (8.349 m²) requires slightly longer frames when windows become taller and narrower.', padL + pw / 2, H - 36);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

// Wide 1600 × 440 banner (aspect 3.636:1 — matches PPT box 11.7 × 3.22 in = 3.634:1)
export function renderMethodologyFlowPng(): string {
  const W = 1600;
  const H = 440;
  const [canvas, ctx] = makeCanvas(W, H);

  const steps = [
    { num: '01', title: 'Measure Real Room', line1: '11.80 × 8.07 × 4.19 m', line2: '3 windows = 8.349 m²', accent: NAVY_MID },
    { num: '02', title: 'Log Daylight (Off)', line1: '2:18 p.m.: 390 → 40 lux', line2: '5:48 p.m.: 23 readings', accent: NAVY_MID },
    { num: '03', title: 'Single Calc I Model', line1: 'P(d,h) strip integral', line2: "Quotient Rule: f'(h) > 0", accent: AMBER },
    { num: '04', title: 'Panel B & Cost Check', line1: '1.035 × 2.69 m equal bays', line2: '+13.88% rear · +6.1% frame', accent: NAVY },
  ];

  const boxW = 345;
  const boxH = 290;
  const gap = 42;
  const startX = (W - (4 * boxW + 3 * gap)) / 2;
  const y = 75;

  steps.forEach((s, i) => {
    const x = startX + i * (boxW + gap);
    ctx.fillStyle = i === 2 ? '#FDF5E9' : '#F4F6F9';
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeStyle = i === 2 ? AMBER : '#CFD6E2';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, boxW, boxH);

    // Top bar
    ctx.fillStyle = s.accent;
    ctx.fillRect(x, y, boxW, 12);

    ctx.fillStyle = s.accent;
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText(s.num, x + 28, y + 66);

    ctx.fillStyle = INK;
    ctx.font = `bold 28px ${FONT}`;
    ctx.fillText(s.title, x + 28, y + 124);

    ctx.fillStyle = MUTED;
    ctx.font = `22px ${FONT}`;
    ctx.fillText(s.line1, x + 28, y + 188);
    ctx.fillText(s.line2, x + 28, y + 226);

    if (i < 3) {
      const ax = x + boxW + 6;
      const ay = y + boxH / 2;
      ctx.strokeStyle = NAVY_MID;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + gap - 12, ay);
      ctx.lineTo(ax + gap - 24, ay - 10);
      ctx.moveTo(ax + gap - 12, ay);
      ctx.lineTo(ax + gap - 24, ay + 10);
      ctx.stroke();
    }
  });

  return canvas.toDataURL('image/png');
}
