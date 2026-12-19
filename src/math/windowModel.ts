import {
  CLASSROOM_DATA,
  type DatasetStats,
  type DaylightReading,
  type TimeSeriesReading,
} from '../data/classroomData';

export interface PanelLayout {
  id: 'panel-a' | 'panel-b' | 'panel-c' | 'panel-mid';
  code: string;
  name: string;
  description: string;
  clearanceM: number;
  heightM: number;
  widthM: number;
  topM: number;
  centersM: number[];
  sideMarginM: number;
  gapM: number;
  maxSidewaysDistanceM: number;
  limitingAngleDeg: number;
  totalAreaM2: number;
  totalPerimeterM: number;
  frameChangeM: number;
  frameChangePercent: number;
  oneWindowMidGainPercent: number;
  oneWindowRearGainPercent: number;
  centerlineRearGainPercent: number;
  rearToMidRatioOneWinPercent: number;
  rearToMidRatioThreeWinPercent: number;
}

export interface WindowEval {
  clearanceM: number;
  heightM: number;
  widthM: number;
  sillM: number;
  topM: number;
  singleAreaM2: number;
  totalAreaM2: number;
  totalPerimeterM: number;
  frameChangeM: number;
  frameChangePercent: number;
  limitingAngleDeg: number;
  scoreMid: number;
  scoreRear: number;
  midGainPercent: number;
  rearGainPercent: number;
  derivativeAtMid: number;
  derivativeAtRear: number;
  rearToMidRatioPercent: number;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function verifyHorizontalWall(): {
  sumM: number;
  expectedM: number;
  differenceM: number;
  matches: boolean;
} {
  const c = CLASSROOM_DATA;
  const sumM =
    c.leftMarginM +
    c.windowCount * c.windowWidthM +
    (c.windowCount - 1) * c.gapBetweenWindowsM +
    c.rightMarginM;
  const differenceM = Math.abs(sumM - c.widthM);
  return {
    sumM: round3(sumM),
    expectedM: c.widthM,
    differenceM: round3(differenceM),
    matches: differenceM < 0.005,
  };
}

/**
 * Core ONE-WINDOW radiant-strip geometric daylight score at depth d and sill height.
 *
 *   P(d, h) = w * integral_0^h [ d*z / (d^2 + z^2)^2 ] dz
 *           = [ w * h^2 ] / [ 2d * (d^2 + h^2) ]
 *           = [ a / (2d) ] * [ h / (d^2 + h^2) ]
 */
export function singleWindowScore(d: number, h: number, a: number = CLASSROOM_DATA.singleWindowAreaM2): number {
  if (d <= 0 || h <= 0) return 0;
  return (a / (2 * d)) * (h / (d * d + h * h));
}

/**
 * Reduced objective f(h) = h / (d^2 + h^2) and its Quotient Rule derivative:
 *   f'(h) = (d^2 - h^2) / (d^2 + h^2)^2
 */
export function fOfH(d: number, h: number): number {
  return h / (d * d + h * h);
}

export function fPrimeOfH(d: number, h: number): number {
  const denom = d * d + h * h;
  return (d * d - h * h) / (denom * denom);
}

/**
 * Three-window centerline score at horizontal desk position x0 = wallWidth / 2 = 4.035 m,
 * accounting for the sideways offset dx = |x_center - x0| of each pane via D_eff = sqrt(d^2 + dx^2).
 */
export function threeWindowCenterlineScore(
  d: number,
  h: number,
  centersM: number[],
  sensorXM: number = CLASSROOM_DATA.widthM / 2,
  a: number = CLASSROOM_DATA.singleWindowAreaM2
): number {
  const w = a / h;
  return centersM.reduce((sum, cx) => {
    const dx = cx - sensorXM;
    const dSq = d * d + dx * dx;
    const r = Math.sqrt(dSq);
    // Horizontal illuminance from a vertical pane aligned at lateral offset dx:
    // projected normal uses d / sqrt(d^2 + dx^2 + z^2), vertical uses z / sqrt(...)
    const contrib = (w * d * h * h) / (2 * dSq * (dSq + h * h));
    return sum + (r > 0 ? contrib : 0);
  }, 0);
}

export function limitingRayAngleDeg(heightM: number, depthM: number = CLASSROOM_DATA.lengthM): number {
  return (Math.atan(heightM / depthM) * 180) / Math.PI;
}

export function getExistingPerimeterM(): number {
  const c = CLASSROOM_DATA;
  return round2(c.windowCount * 2 * (c.windowWidthM + c.windowHeightM)); // 21.06 m
}

export function getMaxHeightForClearance(clearanceM: number): number {
  const c = CLASSROOM_DATA;
  return Math.max(0.5, c.heightM - c.sillHeightM - clearanceM);
}

export function evaluateHeight(heightM: number): WindowEval {
  const c = CLASSROOM_DATA;
  const a = c.singleWindowAreaM2; // 2.783 m^2
  const w = a / heightM;
  const baseH = c.windowHeightM; // 2.30 m
  const baseP = c.windowCount * 2 * (c.windowWidthM + baseH); // 21.06 m
  const totalP = c.windowCount * 2 * (w + heightM);

  const midD = c.lengthM / 2; // 5.90 m
  const rearD = c.lengthM; // 11.80 m

  const baseMid = singleWindowScore(midD, baseH, a);
  const baseRear = singleWindowScore(rearD, baseH, a);
  const scoreMid = singleWindowScore(midD, heightM, a);
  const scoreRear = singleWindowScore(rearD, heightM, a);

  const clearanceM = c.heightM - c.sillHeightM - heightM;
  const frameChangeM = totalP - baseP;

  return {
    clearanceM: round2(clearanceM),
    heightM: round2(heightM),
    widthM: round3(w),
    sillM: c.sillHeightM,
    topM: round2(c.sillHeightM + heightM),
    singleAreaM2: a,
    totalAreaM2: c.totalWindowAreaM2,
    totalPerimeterM: round2(totalP),
    frameChangeM: round2(frameChangeM),
    frameChangePercent: round2((frameChangeM / baseP) * 100),
    limitingAngleDeg: round2(limitingRayAngleDeg(heightM, rearD)),
    scoreMid,
    scoreRear,
    midGainPercent: round2(((scoreMid / baseMid) - 1) * 100),
    rearGainPercent: round2(((scoreRear / baseRear) - 1) * 100),
    derivativeAtMid: fPrimeOfH(midD, heightM),
    derivativeAtRear: fPrimeOfH(rearD, heightM),
    rearToMidRatioPercent: round2((scoreRear / scoreMid) * 100),
  };
}

/**
 * Computes exact side-by-side comparison for:
 *  - Panel A: Existing 3 windows (1.210 x 2.300 m, assumed 1.05 m margins + 1.17 m gaps)
 *  - Intermediate: 0.60 m top clearance (1.075 x 2.590 m)
 *  - Panel B (Recommended Balanced): 0.50 m top clearance (1.035 x 2.690 m), equal 2.69 m wall bays
 *  - Panel C (Old Centers): 0.50 m top clearance (1.035 x 2.690 m) at existing inferred centers
 */
export function getPanelLayouts(): PanelLayout[] {
  const c = CLASSROOM_DATA;
  const a = c.singleWindowAreaM2;
  const rearD = c.lengthM; // 11.80 m
  const midD = c.lengthM / 2; // 5.90 m

  // Existing inferred centers assuming 1.05 m margins and 1.17 m gaps:
  // Center 1: 1.05 + 1.21/2 = 1.655
  // Center 2: 1.655 + 1.21 + 1.17 = 4.035 (wall center!)
  // Center 3: 4.035 + 1.21 + 1.17 = 6.415
  const oldCenters = [1.655, 4.035, 6.415];
  // Equal 2.69 m bays across 8.07 m wall:
  const equalBayCenters = [c.widthM / 6, c.widthM / 2, (5 * c.widthM) / 6]; // [1.345, 4.035, 6.725]

  const baseRear3 = threeWindowCenterlineScore(rearD, c.windowHeightM, oldCenters, c.widthM / 2, a);
  const baseMid3 = threeWindowCenterlineScore(midD, c.windowHeightM, oldCenters, c.widthM / 2, a);
  const baseP = getExistingPerimeterM();

  const makePanel = (
    id: PanelLayout['id'],
    code: string,
    name: string,
    description: string,
    heightM: number,
    centersM: number[]
  ): PanelLayout => {
    const widthM = a / heightM;
    const ev = evaluateHeight(heightM);
    const totalP = c.windowCount * 2 * (widthM + heightM);
    const sideMarginM = centersM[0] - widthM / 2;
    const gapM = centersM[1] - centersM[0] - widthM;
    const maxSidewaysDistanceM = Math.max(sideMarginM, gapM / 2);

    const rear3 = threeWindowCenterlineScore(rearD, heightM, centersM, c.widthM / 2, a);
    const mid3 = threeWindowCenterlineScore(midD, heightM, centersM, c.widthM / 2, a);

    return {
      id,
      code,
      name,
      description,
      clearanceM: round2(c.heightM - c.sillHeightM - heightM),
      heightM: round2(heightM),
      widthM: round3(widthM),
      topM: round2(c.sillHeightM + heightM),
      centersM: centersM.map(round3),
      sideMarginM: round3(sideMarginM),
      gapM: round3(gapM),
      maxSidewaysDistanceM: round3(maxSidewaysDistanceM),
      limitingAngleDeg: round2(limitingRayAngleDeg(heightM, rearD)),
      totalAreaM2: c.totalWindowAreaM2,
      totalPerimeterM: round2(totalP),
      frameChangeM: round2(totalP - baseP),
      frameChangePercent: round2(((totalP - baseP) / baseP) * 100),
      oneWindowMidGainPercent: ev.midGainPercent,
      oneWindowRearGainPercent: ev.rearGainPercent,
      centerlineRearGainPercent: round2(((rear3 / baseRear3) - 1) * 100),
      rearToMidRatioOneWinPercent: ev.rearToMidRatioPercent,
      rearToMidRatioThreeWinPercent: round2((rear3 / mid3) * 100),
    };
  };

  void baseMid3;

  return [
    makePanel(
      'panel-a',
      'Panel A',
      'Existing Layout (Baseline)',
      'Measured 1.210 × 2.300 m panes with assumed 1.05 m margins so the 8.07 m span fits.',
      2.3,
      oldCenters
    ),
    makePanel(
      'panel-mid',
      '0.60 m',
      'Intermediate (0.60 m clearance)',
      'Check row: raises top edge to 3.59 m while keeping the 0.60 m beam allowance.',
      2.59,
      equalBayCenters
    ),
    makePanel(
      'panel-b',
      'Panel B',
      'Proposed Equal Bays (Recommended)',
      'Optimal h = 2.69 m centered in three equal 2.69 m wall bays for even horizontal wall coverage.',
      2.69,
      equalBayCenters
    ),
    makePanel(
      'panel-c',
      'Panel C',
      'Proposed at Old Centers',
      'Same 1.035 × 2.690 m panes kept at the existing inferred centers (higher centerline score, wider side gaps).',
      2.69,
      oldCenters
    ),
  ];
}

export function getSensitivityTable(): WindowEval[] {
  const heights = [1.8, 2.0, 2.3, 2.45, 2.59, 2.69, 2.8];
  return heights.map((h) => evaluateHeight(h));
}

export function computeStats(values: number[]): DatasetStats {
  const n = values.length;
  if (n === 0) {
    return { count: 0, min: 0, max: 0, mean: 0, median: 0, stdDevSample: 0, stdDevPopulation: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const sqDiff = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const stdDevPopulation = Math.sqrt(sqDiff / n);
  const stdDevSample = n > 1 ? Math.sqrt(sqDiff / (n - 1)) : 0;

  return {
    count: n,
    min: sorted[0],
    max: sorted[n - 1],
    mean: round2(mean),
    median: round2(median),
    stdDevSample: round2(stdDevSample),
    stdDevPopulation: round2(stdDevPopulation),
  };
}

export function getSession2Stats(readings: TimeSeriesReading[]): DatasetStats {
  return computeStats(readings.map((r) => r.illuminanceLux));
}

export function getSession1DropStats(readings: DaylightReading[]) {
  const near = readings[0].illuminanceLux;
  const mid = readings[1].illuminanceLux;
  const rear = readings[2].illuminanceLux;
  return {
    firstHalfDropLux: near - mid,
    secondHalfDropLux: mid - rear,
    totalDropPercent: round2(((near - rear) / near) * 100),
    windowToRearRatio: round2(near / rear),
    measuredRearToMidPercent: round2((rear / mid) * 100),
  };
}
