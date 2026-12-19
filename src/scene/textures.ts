import * as THREE from 'three';
import { heatmapColorRgb, type GridFieldResult } from '../math/daylightField3D';

export function createTerrazzoFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Warm pale architectural terrazzo base
  ctx.fillStyle = '#E6E2DA';
  ctx.fillRect(0, 0, size, size);

  // Subtle tile grid (4x4 per repeat)
  const step = size / 4;
  ctx.strokeStyle = 'rgba(130, 126, 118, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  // Deterministic subtle aggregate specks
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const specks = ['#CBC5B9', '#D6CFC3', '#B4B0A6', '#F2EFE9', '#B9C0C8'];
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = specks[i % specks.length];
    const r = 1 + rand() * 2.2;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPlasterWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EAE3D6';
  ctx.fillRect(0, 0, size, size);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 900; i++) {
    const shade = 222 + Math.floor(rand() * 18);
    ctx.fillStyle = `rgba(${shade}, ${shade - 6}, ${shade - 14}, 0.28)`;
    ctx.fillRect(rand() * size, rand() * size, 3 + rand() * 8, 2 + rand() * 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createOakWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C99E6B';
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.22) * 8 + Math.cos(y * 0.08) * 5;
    const shade = Math.round(wave);
    ctx.fillStyle = `rgba(${155 + shade}, ${114 + shade}, ${66 + Math.round(shade * 0.6)}, 0.25)`;
    ctx.fillRect(0, y, w, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWhiteboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F6F8FC';
  ctx.fillRect(0, 0, w, h);

  // Subtle navy header strip for crisp readability from cutaway distance
  ctx.fillStyle = '#132944';
  ctx.fillRect(0, 0, w, 14);

  // Subtle marker sheen lines
  ctx.strokeStyle = 'rgba(30, 64, 104, 0.11)';
  ctx.lineWidth = 2;
  for (let y = 76; y < h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(w - 40, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#132944';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('Maths 1010: Calculus I  ·  SIT Group 15', 52, 74);

  ctx.fillStyle = '#18375B';
  ctx.font = 'bold 34px "Courier New", monospace';
  ctx.fillText('P(d, h) = [a / (2d)] · [h / (d² + h²)]', 52, 158);

  ctx.fillStyle = '#B0650D';
  ctx.font = 'bold 33px "Courier New", monospace';
  ctx.fillText("f'(h) = (d² − h²) / (d² + h²)² > 0", 52, 232);

  ctx.fillStyle = '#2B3A4D';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('a = 2.783 m²/pane   ·   Optimum: h = 2.69 m, w = 1.035 m', 52, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createGroundGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E5EAF0';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(30, 64, 104, 0.09)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(19, 41, 68, 0.30)');
  grad.addColorStop(0.55, 'rgba(19, 41, 68, 0.12)');
  grad.addColorStop(1, 'rgba(19, 41, 68, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSunPatchTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 224, 150, 0.92)');
  grad.addColorStop(0.65, 'rgba(255, 204, 112, 0.52)');
  grad.addColorStop(1, 'rgba(255, 190, 92, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws the exact unified radiant-strip daylight field onto a crisp CanvasTexture with
 * smooth gamma-lifted colors and subtle architectural iso-lux contour lines.
 */
export function updateHeatmapCanvas(
  canvas: HTMLCanvasElement,
  grid: GridFieldResult,
  referenceMax: number
): void {
  const ctx = canvas.getContext('2d')!;
  const cw = canvas.width;
  const ch = canvas.height;
  const img = ctx.createImageData(cw, ch);
  const data = img.data;

  // Map grid with bilinear interpolation and gentle pow curve so back-row gains read unmistakably!
  const sampleVal = (u: number, v: number): number => {
    const fx = u * (grid.nx - 1);
    const fz = v * (grid.nz - 1);
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const x1 = Math.min(grid.nx - 1, x0 + 1);
    const z1 = Math.min(grid.nz - 1, z0 + 1);
    const tx = fx - x0;
    const tz = fz - z0;

    const v00 = grid.values[x0 * grid.nz + z0];
    const v10 = grid.values[x1 * grid.nz + z0];
    const v01 = grid.values[x0 * grid.nz + z1];
    const v11 = grid.values[x1 * grid.nz + z1];
    const a = v00 + (v10 - v00) * tx;
    const b = v01 + (v11 - v01) * tx;
    return a + (b - a) * tz;
  };

  const contourLevels = [0.22, 0.34, 0.48, 0.64, 0.8];

  for (let py = 0; py < ch; py++) {
    const v = py / (ch - 1);
    for (let px = 0; px < cw; px++) {
      const u = px / (cw - 1);
      const raw = sampleVal(u, v);
      // Use fixed referenceMax so raising h visibly expands bright amber contours deeper into the room!
      const lin = Math.max(0, Math.min(1, raw / referenceMax));
      const norm = Math.pow(lin, 0.42);
      const [r, g, b] = heatmapColorRgb(norm);

      // Subtle iso-contour bands
      let isContour = false;
      for (let k = 0; k < contourLevels.length; k++) {
        if (Math.abs(norm - contourLevels[k]) < 0.008) {
          isContour = true;
          break;
        }
      }

      const idx = (py * cw + px) * 4;
      if (isContour) {
        data[idx] = 255;
        data[idx + 1] = 255;
        data[idx + 2] = 255;
        data[idx + 3] = 215;
      } else {
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 220;
      }
    }
  }

  ctx.putImageData(img, 0, 0);

  // Clean subtle measurement depth markers right along south edge (bottom of canvas)
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  for (const frac of [0.5]) {
    ctx.beginPath();
    ctx.moveTo(frac * cw, 0);
    ctx.lineTo(frac * cw, ch);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}
