import { CLASSROOM_DATA } from '../data/classroomData';
import { getExistingPerimeterM, limitingRayAngleDeg } from './windowModel';

export type SunPresetId = 'uniform' | '1418' | '1600' | '1748';
export type LayoutPresetId = 'panel-a' | 'panel-b' | 'panel-c';

export interface Sim3DParams {
  clearanceM: number; // Beam allowance below 4.19 m ceiling (default 0.50 m)
  heightM: number; // Active window height h (sill fixed at 1.00 m)
  layout: LayoutPresetId;
  sunPreset: SunPresetId;
  shadeBottomRatio: number; // 0..0.5 lower glare shade (leaves upper glass clear)
  showRays: boolean;
  showHeatmap: boolean;
}

export interface SunConfig {
  id: SunPresetId;
  label: string;
  elevationDeg: number;
  azimuthDeg: number; // Offset from straight West (+Z toward South)
  dirFromRoom: [number, number, number]; // Unit vector pointing toward the sun (outside West = -X)
  directColorHex: string;
  directIntensity: number;
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  bgHex: string;
  description: string;
  hitsOppositeWall: boolean;
}

export const SUN_PRESETS: Record<SunPresetId, SunConfig> = {
  uniform: {
    id: 'uniform',
    label: 'Uniform Sky',
    elevationDeg: 38,
    azimuthDeg: 0,
    dirFromRoom: [-Math.cos((38 * Math.PI) / 180), Math.sin((38 * Math.PI) / 180), 0.14],
    directColorHex: '#FFF6E8',
    directIntensity: 1.55,
    hemiSkyHex: '#DCE8F7',
    hemiGroundHex: '#C9C1B4',
    hemiIntensity: 1.05,
    bgHex: '#EDF1F6',
    description: 'Even sky model — isolates pure window geometry from afternoon sun angle.',
    hitsOppositeWall: false,
  },
  '1418': {
    id: '1418',
    label: '2:18 PM',
    elevationDeg: 44,
    azimuthDeg: 18,
    dirFromRoom: [
      -Math.cos((44 * Math.PI) / 180) * Math.cos((18 * Math.PI) / 180),
      Math.sin((44 * Math.PI) / 180),
      Math.cos((44 * Math.PI) / 180) * Math.sin((18 * Math.PI) / 180),
    ],
    directColorHex: '#FFF0CE',
    directIntensity: 2.65,
    hemiSkyHex: '#C9DEF6',
    hemiGroundHex: '#BFAF96',
    hemiIntensity: 0.92,
    bgHex: '#E5EEF8',
    description: 'Mid-afternoon survey — bright window desks (390 → 110 → 40 lux).',
    hitsOppositeWall: false,
  },
  '1600': {
    id: '1600',
    label: '4:00 PM',
    elevationDeg: 25,
    azimuthDeg: 8,
    dirFromRoom: [
      -Math.cos((25 * Math.PI) / 180) * Math.cos((8 * Math.PI) / 180),
      Math.sin((25 * Math.PI) / 180),
      Math.cos((25 * Math.PI) / 180) * Math.sin((8 * Math.PI) / 180),
    ],
    directColorHex: '#FFDFAA',
    directIntensity: 2.85,
    hemiSkyHex: '#D8DFED',
    hemiGroundHex: '#BFA78A',
    hemiIntensity: 0.8,
    bgHex: '#ECE6DE',
    description: 'Transition hour — direct West sun penetrates past mid-room desks.',
    hitsOppositeWall: false,
  },
  '1748': {
    id: '1748',
    label: '5:48 PM',
    elevationDeg: 10,
    azimuthDeg: 2,
    dirFromRoom: [
      -Math.cos((10 * Math.PI) / 180) * Math.cos((2 * Math.PI) / 180),
      Math.sin((10 * Math.PI) / 180),
      Math.cos((10 * Math.PI) / 180) * Math.sin((2 * Math.PI) / 180),
    ],
    directColorHex: '#FFB86B',
    directIntensity: 2.7,
    hemiSkyHex: '#BAC6DC',
    hemiGroundHex: '#A68870',
    hemiIntensity: 0.68,
    bgHex: '#DDD6CE',
    description: 'Late-afternoon walk — low West rays illuminate the opposite East wall.',
    hitsOppositeWall: true,
  },
};

export const LAYOUT_CENTERS: Record<LayoutPresetId, number[]> = {
  'panel-a': [1.655, 4.035, 6.415], // Baseline assumed 1.05 m margins + 1.17 m gaps
  'panel-b': [CLASSROOM_DATA.widthM / 6, CLASSROOM_DATA.widthM / 2, (5 * CLASSROOM_DATA.widthM) / 6], // [1.345, 4.035, 6.725]
  'panel-c': [1.655, 4.035, 6.415], // Same old centers with taller height
};

export function getLayoutCenters(layout: LayoutPresetId): number[] {
  return [...LAYOUT_CENTERS[layout]];
}

/**
 * Exact 3D extension of the unified radiant-strip geometric daylight score at horizontal
 * desk point (d, zPos) at sill height y = 1.00 m.
 *
 * Integrating the vertical glass strip from zStart = h * shadeBottomRatio to h:
 *   integral_{zStart}^{h} [ d * z / (D^2 + z^2)^2 ] dz
 *     = (d / (2 * D^2)) * [ 1 / (D^2 + zStart^2) - 1 / (D^2 + h^2) ]
 *
 * When zStart = 0 and zPos = 4.035 (room centerline), this reduces IDENTICALLY to
 * threeWindowCenterlineScore() in src/math/windowModel.ts.
 */
export function threeWindowScoreAtXZ(
  d: number,
  zPos: number,
  heightM: number,
  centersM: number[],
  shadeBottomRatio = 0,
  areaPerWindowM2: number = CLASSROOM_DATA.singleWindowAreaM2
): number {
  if (d <= 0.05 || heightM <= 0) return 0;
  const clampedShade = Math.max(0, Math.min(0.9, shadeBottomRatio));
  const widthM = areaPerWindowM2 / heightM;
  const zStart = heightM * clampedShade;

  let total = 0;
  for (let i = 0; i < centersM.length; i++) {
    const dx = centersM[i] - zPos;
    const dSq = d * d + dx * dx;
    const contrib =
      ((widthM * d) / 2) * (1 / (dSq + zStart * zStart) - 1 / (dSq + heightM * heightM));
    total += contrib;
  }
  return total;
}

/**
 * Exact derivative d/dh of one-window radiant-strip score when unshaded (or shaded bottom):
 * Used in the 3D HUD to demonstrate Quotient Rule positivity f'(h) > 0 live.
 */
export function derivativeAtRearPoint(d: number, heightM: number): number {
  const denom = d * d + heightM * heightM;
  return (d * d - heightM * heightM) / (denom * denom);
}

export interface GridFieldResult {
  nx: number;
  nz: number;
  values: Float32Array;
  maxValue: number;
  frontMean: number; // d in [0.5, 3.0]
  midMean: number; // d in [4.9, 6.9]
  rearMean: number; // d in [8.8, 11.8]
  rearMin: number;
  rearUniformity: number; // rearMin / rearMean
  rearGainVsBaselinePct: number;
  rearCenterGainVsBaselinePct: number;
  frontDropVsUnshadedPct: number;
  limitingAngleDeg: number;
  widthM: number;
  topM: number;
  framePerimeterM: number;
  frameChangePct: number;
  maxSideGapM: number;
}

export function evaluateClassroomGrid(
  params: Pick<Sim3DParams, 'heightM' | 'layout' | 'shadeBottomRatio'>,
  nx = 40,
  nz = 28
): GridFieldResult {
  const c = CLASSROOM_DATA;
  const h = params.heightM;
  const centers = getLayoutCenters(params.layout);
  const w = c.singleWindowAreaM2 / h;

  const baseCenters = LAYOUT_CENTERS['panel-a'];
  const baseH = c.windowHeightM;
  const values = new Float32Array(nx * nz);

  let maxValue = 0;
  let frontSum = 0;
  let frontCount = 0;
  let midSum = 0;
  let midCount = 0;
  let rearSum = 0;
  let rearCount = 0;
  let rearMin = Infinity;

  let baseRearSum = 0;
  let baseFrontSum = 0;
  let unshadedFrontSum = 0;

  for (let ix = 0; ix < nx; ix++) {
    // Sample from 0.35 m inside window wall to 11.65 m near opposite wall
    const d = 0.35 + (ix / (nx - 1)) * (c.lengthM - 0.5);
    const isFront = d >= 0.5 && d <= 3.0;
    const isMid = d >= 4.9 && d <= 6.9;
    const isRear = d >= 8.8;

    for (let iz = 0; iz < nz; iz++) {
      const zPos = 0.15 + (iz / (nz - 1)) * (c.widthM - 0.3);
      const val = threeWindowScoreAtXZ(d, zPos, h, centers, params.shadeBottomRatio, c.singleWindowAreaM2);
      values[ix * nz + iz] = val;
      if (val > maxValue) maxValue = val;

      if (isFront) {
        frontSum += val;
        frontCount++;
        baseFrontSum += threeWindowScoreAtXZ(d, zPos, h, centers, 0, c.singleWindowAreaM2);
      }
      if (isMid) {
        midSum += val;
        midCount++;
      }
      if (isRear) {
        rearSum += val;
        rearCount++;
        if (val < rearMin) rearMin = val;
        baseRearSum += threeWindowScoreAtXZ(d, zPos, baseH, baseCenters, 0, c.singleWindowAreaM2);
      }
    }
  }
  unshadedFrontSum = baseFrontSum;

  const frontMean = frontCount ? frontSum / frontCount : 0;
  const midMean = midCount ? midSum / midCount : 0;
  const rearMean = rearCount ? rearSum / rearCount : 0;
  const baseRearMean = rearCount ? baseRearSum / rearCount : 1;
  const unshadedFrontMean = frontCount ? unshadedFrontSum / frontCount : 1;

  const rearCenterBase = threeWindowScoreAtXZ(c.lengthM, c.widthM / 2, baseH, baseCenters, 0, c.singleWindowAreaM2);
  const rearCenterNow = threeWindowScoreAtXZ(
    c.lengthM,
    c.widthM / 2,
    h,
    centers,
    params.shadeBottomRatio,
    c.singleWindowAreaM2
  );

  const sideMargin = centers[0] - w / 2;
  const gap = centers[1] - centers[0] - w;
  const maxSideGapM = Math.max(sideMargin, gap / 2);

  const baseP = getExistingPerimeterM();
  const frameP = c.windowCount * 2 * (w + h);

  return {
    nx,
    nz,
    values,
    maxValue,
    frontMean,
    midMean,
    rearMean,
    rearMin: Number.isFinite(rearMin) ? rearMin : 0,
    rearUniformity: rearMean > 0 ? rearMin / rearMean : 0,
    rearGainVsBaselinePct: ((rearMean / baseRearMean) - 1) * 100,
    rearCenterGainVsBaselinePct: ((rearCenterNow / rearCenterBase) - 1) * 100,
    frontDropVsUnshadedPct: ((unshadedFrontMean - frontMean) / unshadedFrontMean) * 100,
    limitingAngleDeg: limitingRayAngleDeg(h, c.lengthM),
    widthM: w,
    topM: c.sillHeightM + h,
    framePerimeterM: frameP,
    frameChangePct: ((frameP - baseP) / baseP) * 100,
    maxSideGapM,
  };
}

/**
 * Returns a clean architectural color ramp [r, g, b] in 0..255 matching our navy→teal→amber palette.
 */
export function heatmapColorRgb(norm: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, norm));
  const stops: Array<[number, number, number, number]> = [
    [0.0, 19, 41, 68], // Deep Navy (dim rear corner)
    [0.24, 34, 88, 128], // Architectural Slate Blue
    [0.48, 42, 138, 145], // Cool Teal
    [0.72, 199, 143, 52], // Warm Amber
    [1.0, 255, 226, 138], // Bright Daylight Gold
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const u = (t - a[0]) / (b[0] - a[0]);
      return [
        Math.round(a[1] + (b[1] - a[1]) * u),
        Math.round(a[2] + (b[2] - a[2]) * u),
        Math.round(a[3] + (b[3] - a[3]) * u),
      ];
    }
  }
  return [255, 226, 138];
}
