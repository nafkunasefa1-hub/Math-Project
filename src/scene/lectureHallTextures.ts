import * as THREE from 'three';
import { heatmapColorRgb } from '../math/daylightField3D';

function makeSeededRand(seedInit: number): () => number {
  let seed = seedInit;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Suspended acoustic drop-ceiling grid (600×600 mm tiles + subtle matte T-bar shadows)
 * matching the actual SIT lecture hall photo.
 */
export function createAcousticCeilingTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const rand = makeSeededRand(101);
  ctx.fillStyle = '#D6D2C9';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#A0A0A0';
  bCtx.fillRect(0, 0, size, size);

  const cells = 4;
  const step = size / cells;

  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const tone = 212 + Math.floor((rand() - 0.5) * 10);
      ctx.fillStyle = `rgb(${tone}, ${tone - 3}, ${tone - 8})`;
      ctx.fillRect(gx * step + 4, gy * step + 4, step - 8, step - 8);

      // Fine acoustic pinhole texture
      for (let p = 0; p < 95; p++) {
        const px = gx * step + 6 + rand() * (step - 12);
        const py = gy * step + 6 + rand() * (step - 12);
        ctx.fillStyle = 'rgba(105, 102, 95, 0.25)';
        ctx.fillRect(px, py, 2, 2);
        bCtx.fillStyle = '#686868';
        bCtx.fillRect(px, py, 2, 2);
      }

      // Metal T-bar recessed frame shadow
      ctx.strokeStyle = '#9D9990';
      ctx.lineWidth = 4;
      ctx.strokeRect(gx * step + 1, gy * step + 1, step - 2, step - 2);
      bCtx.strokeStyle = '#383838';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(gx * step + 1, gy * step + 1, step - 2, step - 2);
    }
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(7, 8);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(7, 8);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Warm painted architectural plaster/concrete wall texture with subtle stipple micro-relief.
 */
export function createWallPlasterTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const rand = makeSeededRand(2026);
  ctx.fillStyle = '#DFD7C8';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const shade = 212 + Math.floor((rand() - 0.5) * 18);
    ctx.fillStyle = `rgba(${shade}, ${shade - 8}, ${shade - 19}, 0.28)`;
    const x = rand() * size;
    const y = rand() * size;
    const w = 4 + rand() * 14;
    const h = 3 + rand() * 10;
    ctx.fillRect(x, y, w, h);

    const b = 108 + Math.floor(rand() * 40);
    bCtx.fillStyle = `rgb(${b},${b},${b})`;
    bCtx.fillRect(x, y, 2 + rand() * 4, 2 + rand() * 4);
  }

  // Soft corner-free seamless plaster micro-wash so ExtrudeGeometry side walls never show horizontal tiling bands
  const wash = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.1, size * 0.5, size * 0.5, size * 0.6);
  wash.addColorStop(0, 'rgba(255, 252, 245, 0.04)');
  wash.addColorStop(1, 'rgba(218, 209, 194, 0.05)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Pebbled frosted daylight glass texture matching the textured glazing visible in the SIT photo.
 */
export function createFrostedGlassTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const rand = makeSeededRand(777);
  // Subtle sky-to-horizon luminance gradient across glass pane
  const skyGrad = ctx.createLinearGradient(0, 0, 0, size);
  skyGrad.addColorStop(0, '#F5F9FF');
  skyGrad.addColorStop(0.65, '#E9F1FB');
  skyGrad.addColorStop(1, '#DCE5F0');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 2.4;
    const a = 0.08 + rand() * 0.14;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(175,194,216,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = 95 + Math.floor(rand() * 75);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, r, r);
  }

  // Subtle dark perimeter edge vignette (sealant & depth inside frame!)
  const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.25, size / 2, size / 2, size * 0.72);
  vig.addColorStop(0, 'rgba(255,255,255,0)');
  vig.addColorStop(1, 'rgba(130,145,162,0.18)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Plush navy auditorium velvet/woven upholstery fabric (matches the dark blue rows in the SIT photo).
 */
export function createNavyFabricTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const rand = makeSeededRand(909);
  ctx.fillStyle = '#142744';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Subtle twill weave pattern
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const bright = ((x + y) / 4) % 2 === 0;
      const jitter = Math.floor((rand() - 0.5) * 10);
      if (bright) {
        ctx.fillStyle = `rgb(${24 + jitter}, ${44 + jitter}, ${76 + jitter})`;
        bCtx.fillStyle = '#9A9A9A';
      } else {
        ctx.fillStyle = `rgb(${15 + jitter}, ${30 + jitter}, ${54 + jitter})`;
        bCtx.fillStyle = '#565656';
      }
      ctx.fillRect(x, y, 4, 4);
      bCtx.fillRect(x, y, 3, 3);
    }
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Commercial slate-charcoal auditorium riser carpet texture.
 */
export function createCarpetTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  const rand = makeSeededRand(515);
  ctx.fillStyle = '#333840';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 42 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 8})`;
    ctx.fillRect(x, y, 2, 2);

    const b = 92 + Math.floor(rand() * 72);
    bCtx.fillStyle = `rgb(${b},${b},${b})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Subtle carpet tile seam lines
  ctx.strokeStyle = 'rgba(20, 22, 26, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 2);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 2);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Glossy pale ceramic terrazzo tile floor for the front stage pit (reflects the glowing windows like the SIT photo!).
 */
export function createHallFloorTileTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = size;
  rough.height = size;
  const rCtx = rough.getContext('2d')!;

  const rand = makeSeededRand(333);
  ctx.fillStyle = '#DBD7CE';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#383838'; // Fairly glossy ceramic sheen!
  rCtx.fillRect(0, 0, size, size);

  const cells = 4;
  const step = size / cells;
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const shade = 216 + Math.floor((rand() - 0.5) * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 11})`;
      ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
      // Subtle grout line (matte roughness!)
      ctx.strokeStyle = '#B5B0A5';
      ctx.lineWidth = 3;
      ctx.strokeRect(gx * step + 1, gy * step + 1, step - 2, step - 2);
      rCtx.strokeStyle = '#C8C8C8';
      rCtx.lineWidth = 3;
      rCtx.strokeRect(gx * step + 1, gy * step + 1, step - 2, step - 2);
    }
  }

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(170,165,155,0.28)' : 'rgba(245,243,238,0.3)';
    ctx.beginPath();
    ctx.arc(x, y, 1 + rand() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 3);
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(8, 3);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

/**
 * Rich architectural walnut/oak wood finish for front stage platform, podium, and tablet arms.
 */
export function createWalnutWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6A4730';
  ctx.fillRect(0, 0, w, h);

  const rand = makeSeededRand(88);
  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.14) * 10 + Math.cos(y * 0.04) * 6;
    const jitter = (rand() - 0.5) * 6;
    const r = Math.max(40, Math.min(180, Math.round(108 + wave + jitter)));
    const g = Math.max(25, Math.min(140, Math.round(72 + wave * 0.65 + jitter)));
    const b = Math.max(15, Math.min(100, Math.round(48 + wave * 0.45 + jitter)));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, w, 2);
  }

  // Plank seams
  ctx.strokeStyle = 'rgba(28, 18, 12, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 64; y < h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Immaculate 2K university LED wall projection slide for SIT Group 15 Calculus I.
 * Built with strict column spacing and generous rounded card padding so no letter ever overflows.
 */
export function createLectureScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich deep navy LED wall background with soft radial highlight
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0B1B30');
  bg.addColorStop(0.55, '#102744');
  bg.addColorStop(1, '#0C1E35');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.72, h * 0.45, 60, w * 0.72, h * 0.45, 760);
  glow.addColorStop(0, 'rgba(66, 132, 204, 0.14)');
  glow.addColorStop(1, 'rgba(10, 25, 44, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle top amber accent rule
  ctx.fillStyle = '#E08E2E';
  ctx.fillRect(0, 0, w, 12);

  // Strict 2-column grid metrics (safe outer margins = 104 px)
  const padX = 104;
  const colLeftW = 940;
  const colRightX = padX + colLeftW + 88; // 1132
  const colRightW = w - padX - colRightX; // 812

  // --- LEFT COLUMN ---
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  ctx.fillStyle = '#F2B866';
  ctx.font = '600 28px Arial, Helvetica, sans-serif';
  ctx.fillText('SHAGGAR INSTITUTE OF TECHNOLOGY  ·  MATHS 1010', padX, 118, colLeftW);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 74px Georgia, "Times New Roman", serif';
  ctx.fillText('Optimizing Natural Daylight', padX, 226, colLeftW);
  ctx.fillText('in Bilateral Lecture Halls', padX, 314, colLeftW);

  ctx.fillStyle = '#B9CEE5';
  ctx.font = '400 32px Arial, Helvetica, sans-serif';
  ctx.fillText('Group 15  ·  Fixed Upper Glass Area (a = 2.783 m² per bay)', padX, 382, colLeftW);

  // Sleek rounded formula card with generous internal padding
  const cardX = padX;
  const cardY = 442;
  const cardW = colLeftW;
  const cardH = 356;

  drawRoundRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 184, 102, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Subtle amber left bar inside card
  drawRoundRect(ctx, cardX + 28, cardY + 42, 6, cardH - 84, 3);
  ctx.fillStyle = '#E08E2E';
  ctx.fill();

  const innerX = cardX + 64;
  const innerW = cardW - 108;

  ctx.fillStyle = '#9BB8D8';
  ctx.font = '600 22px Arial, Helvetica, sans-serif';
  ctx.fillText('DAYLIGHT SCORE  (RADIANT-STRIP MODEL)', innerX, cardY + 70, innerW);

  ctx.fillStyle = '#F2F7FD';
  ctx.font = 'italic bold 46px Georgia, "Times New Roman", serif';
  ctx.fillText('P(d, h)  =  [ a / 2d ] · [ h / (d² + h²) ]', innerX, cardY + 132, innerW);

  // Subtle divider line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(innerX, cardY + 166);
  ctx.lineTo(innerX + innerW, cardY + 166);
  ctx.stroke();

  ctx.fillStyle = '#F2B866';
  ctx.font = '600 22px Arial, Helvetica, sans-serif';
  ctx.fillText('QUOTIENT RULE DERIVATIVE', innerX, cardY + 214, innerW);

  ctx.fillStyle = '#FFD08A';
  ctx.font = 'italic bold 46px Georgia, "Times New Roman", serif';
  ctx.fillText('f′(h)  =  (d² − h²) / (d² + h²)²  >  0', innerX, cardY + 276, innerW);

  ctx.fillStyle = '#B8CDE3';
  ctx.font = '400 26px Arial, Helvetica, sans-serif';
  ctx.fillText('Where d > h, taller upper glass always lifts deep-room daylight.', innerX, cardY + 324, innerW);

  // --- RIGHT COLUMN: CLEAN ARCHITECTURAL CROSS-SECTION CARD ---
  const dx = colRightX;
  const dy = 148;
  const dw = colRightW;
  const dh = 650;

  drawRoundRect(ctx, dx, dy, dw, dh, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(185, 206, 229, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#DCE8F5';
  ctx.font = '600 24px Arial, Helvetica, sans-serif';
  ctx.fillText('BILATERAL CROSS-SECTION', dx + 44, dy + 60, dw - 88);

  ctx.fillStyle = '#8FAAC7';
  ctx.font = '400 22px Arial, Helvetica, sans-serif';
  ctx.fillText('Left & right side walls · Symmetric daylight rays', dx + 44, dy + 94, dw - 88);

  // Interior diagram bounds
  const rx = dx + 62;
  const ry = dy + 150;
  const rw = dw - 124;
  const rh = 340;

  // Ceiling & outer wall frame
  ctx.strokeStyle = 'rgba(210, 226, 244, 0.38)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + rw, ry);
  ctx.stroke();

  // Floor & subtle auditorium stepped silhouette
  ctx.fillStyle = 'rgba(148, 180, 214, 0.14)';
  ctx.fillRect(rx + 26, ry + rh - 26, rw - 52, 26);
  ctx.strokeStyle = '#9BC0E3';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(rx, ry + rh);
  ctx.lineTo(rx + rw, ry + rh);
  ctx.stroke();

  // Left & Right side walls + Two-tier glowing windows
  ctx.fillStyle = '#244162';
  ctx.fillRect(rx - 14, ry, 28, rh);
  ctx.fillRect(rx + rw - 14, ry, 28, rh);

  // Lower casement panes
  ctx.fillStyle = '#6FB5E0';
  ctx.fillRect(rx - 10, ry + 195, 20, 74);
  ctx.fillRect(rx + rw - 10, ry + 195, 20, 74);

  // Upper panes (baseline blue + added optimal height amber cap!)
  ctx.fillStyle = '#8DD0F7';
  ctx.fillRect(rx - 10, ry + 62, 20, 108);
  ctx.fillRect(rx + rw - 10, ry + 62, 20, 108);
  ctx.fillStyle = '#E89B3C';
  ctx.fillRect(rx - 10, ry + 26, 20, 36);
  ctx.fillRect(rx + rw - 10, ry + 26, 20, 36);

  // Baseline lower-angle dashed rays (cool blue)
  const midX = rx + rw / 2;
  const seatY = ry + rh - 68;
  ctx.strokeStyle = 'rgba(141, 208, 247, 0.65)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(rx + 12, ry + 66);
  ctx.lineTo(midX, seatY);
  ctx.lineTo(rx + rw - 12, ry + 66);
  ctx.stroke();

  // Optimized steeper rays (warm gold)
  ctx.strokeStyle = '#F7BE68';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 8]);
  ctx.beginPath();
  ctx.moveTo(rx + 12, ry + 28);
  ctx.lineTo(midX, seatY);
  ctx.lineTo(rx + rw - 12, ry + 28);
  ctx.stroke();
  ctx.setLineDash([]);

  // Soft ray-cone fill
  const coneGrad = ctx.createLinearGradient(0, ry + 28, 0, seatY);
  coneGrad.addColorStop(0, 'rgba(247, 190, 104, 0.16)');
  coneGrad.addColorStop(1, 'rgba(247, 190, 104, 0.02)');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(rx + 12, ry + 28);
  ctx.lineTo(midX, seatY);
  ctx.lineTo(rx + 12, ry + 66);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(rx + rw - 12, ry + 28);
  ctx.lineTo(midX, seatY);
  ctx.lineTo(rx + rw - 12, ry + 66);
  ctx.closePath();
  ctx.fill();

  // Center aisle sensor marker
  ctx.fillStyle = '#FFE699';
  ctx.beginPath();
  ctx.arc(midX, seatY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0E223A';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Crisp non-overlapping diagram labels
  ctx.textAlign = 'left';
  ctx.fillStyle = '#DCE8F5';
  ctx.font = '600 22px Arial, Helvetica, sans-serif';
  ctx.fillText('Left Wall', rx - 6, ry + rh + 42);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F7BE68';
  ctx.font = '600 23px Arial, Helvetica, sans-serif';
  ctx.fillText('Center Aisle (d = 8.2 m)', midX, ry + rh + 42);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#DCE8F5';
  ctx.font = '600 22px Arial, Helvetica, sans-serif';
  ctx.fillText('Right Wall', rx + rw + 6, ry + rh + 42);

  // Legend row at bottom of right card
  ctx.textAlign = 'left';
  const legY = dy + dh - 52;
  ctx.fillStyle = '#E89B3C';
  ctx.fillRect(dx + 44, legY - 14, 24, 14);
  ctx.fillStyle = '#CFE0F2';
  ctx.font = '400 21px Arial, Helvetica, sans-serif';
  ctx.fillText('Added height h  (θ ↑ to 18.2°)', dx + 80, legY);

  ctx.fillStyle = '#8DD0F7';
  ctx.fillRect(dx + 440, legY - 14, 24, 14);
  ctx.fillStyle = '#CFE0F2';
  ctx.fillText('Existing glazing', dx + 476, legY);

  // --- FOOTER BAR ---
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, h - 118);
  ctx.lineTo(w - padX, h - 118);
  ctx.stroke();

  ctx.fillStyle = '#9DB5CF';
  ctx.font = '400 26px Arial, Helvetica, sans-serif';
  ctx.fillText(
    'SIT Field Survey (18 Dec 2026)  ·  390 lux near window  →  110 lux middle  →  40 lux opposite wall',
    padX,
    h - 62,
    w - padX * 2 - 220
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#F2B866';
  ctx.font = '600 26px Arial, Helvetica, sans-serif';
  ctx.fillText('θ rises  ·  +13.9%', w - padX, h - 62);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Circular dark medallion badge with the SIT orange sunburst mark for the front of the glass speaker lectern.
 */
export function createSitBadgeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#141920';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#98A4B3';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.stroke();

  // Simplified orange 5-ray SIT sunburst mark above crisp white "SIT" text
  const cx = 128;
  const cy = 110;
  ctx.strokeStyle = '#F05A28';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  const angles = [-Math.PI * 0.85, -Math.PI * 0.65, -Math.PI * 0.5, -Math.PI * 0.35, -Math.PI * 0.15];
  for (const ang of angles) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 44);
    ctx.stroke();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 54px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SIT', 128, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Fine dark woven speaker grille texture for pilaster-mounted PA cabinets.
 */
export function createSpeakerGrilleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#181A1E';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#2B2F36';
  for (let y = 2; y < size; y += 6) {
    for (let x = 2; x < size; x += 6) {
      ctx.fillRect(x, y, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Soft atmospheric feathered volumetric light shaft texture (NO harsh edges!).
 */
export function createVolumetricShaftTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, 'rgba(255, 245, 224, 0.72)');
  grad.addColorStop(0.35, 'rgba(255, 242, 214, 0.28)');
  grad.addColorStop(1.0, 'rgba(255, 238, 204, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fade left & right edges softly so shafts blend like real dust-haze sunbeams
  const hFade = ctx.createLinearGradient(0, 0, w, 0);
  hFade.addColorStop(0.0, 'rgba(0,0,0,1)');
  hFade.addColorStop(0.22, 'rgba(0,0,0,0)');
  hFade.addColorStop(0.78, 'rgba(0,0,0,0)');
  hFade.addColorStop(1.0, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = hFade;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an optional translucent bilateral daylight heatmap texture matching the exact
 * unified Calculus I radiant-strip model summed across BOTH left and right upper windows.
 */
export function updateBilateralHeatmapCanvas(
  canvas: HTMLCanvasElement,
  upperHeightM: number,
  lowerHeightM: number,
  shadeRatio: number,
  sunBias: 'both' | 'west' | 'east' | 'late-west',
  hallWidthM: number
): void {
  const ctx = canvas.getContext('2d')!;
  const cw = canvas.width;
  const ch = canvas.height;
  const img = ctx.createImageData(cw, ch);
  const data = img.data;

  const hEff = Math.max(0.4, upperHeightM);
  const hLowEff = Math.max(0.1, lowerHeightM * (1 - shadeRatio));
  const areaUpper = 2.783; // Same unified SIT fixed-area constraint per bay
  const areaLower = 0.85 * (1 - shadeRatio);

  const leftGain = sunBias === 'east' ? 1.55 : sunBias === 'west' || sunBias === 'late-west' ? 0.55 : 1.0;
  const rightGain = sunBias === 'west' ? 1.65 : sunBias === 'late-west' ? 1.85 : sunBias === 'east' ? 0.55 : 1.0;

  // One-side radiant-strip contribution P(d, h)
  const scoreSide = (dRaw: number, h: number, a: number): number => {
    const d = Math.max(0.65, dRaw);
    return (a / (2 * d)) * (h / (d * d + h * h));
  };

  // Fixed reference max so raising h visibly brightens & expands golden contours into the center rows!
  const refMax = 0.145;
  const contours = [0.24, 0.36, 0.50, 0.66, 0.82];

  for (let py = 0; py < ch; py++) {
    for (let px = 0; px < cw; px++) {
      const u = px / (cw - 1); // 0 = left wall, 1 = right wall
      const dLeft = u * hallWidthM;
      const dRight = (1 - u) * hallWidthM;
      // Modulate gently along Z to reveal bay positions (7 bays)
      const v = py / (ch - 1);
      const bayMod = 0.88 + 0.12 * Math.sin(v * Math.PI * 7) ** 2;

      const valL = (scoreSide(dLeft, hEff + 1.2, areaUpper) + 0.4 * scoreSide(dLeft, hLowEff, areaLower)) * leftGain;
      const valR = (scoreSide(dRight, hEff + 1.2, areaUpper) + 0.4 * scoreSide(dRight, hLowEff, areaLower)) * rightGain;
      const total = (valL + valR) * bayMod;

      const norm = Math.pow(Math.max(0, Math.min(1, total / refMax)), 0.48);
      const [r, g, b] = heatmapColorRgb(norm);

      let contourAlpha = 0;
      for (let k = 0; k < contours.length; k++) {
        const dist = Math.abs(norm - contours[k]);
        if (dist < 0.01) {
          contourAlpha = Math.max(contourAlpha, 1 - dist / 0.01);
        }
      }

      const idx = (py * cw + px) * 4;
      if (contourAlpha > 0) {
        const blend = contourAlpha * 0.72;
        data[idx] = Math.round(r + (255 - r) * blend);
        data[idx + 1] = Math.round(g + (255 - g) * blend);
        data[idx + 2] = Math.round(b + (255 - b) * blend);
        data[idx + 3] = 192;
      } else {
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 172;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}
