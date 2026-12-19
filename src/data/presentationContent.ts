import { GROUP_MEMBERS } from './classroomData';

export type SlideVisualKind =
  | 'title-photo'
  | 'wall-compare'
  | 'strip-diagram'
  | 'session1-chart'
  | 'session2-chart'
  | 'field-photo-compare'
  | 'derivative-curve'
  | 'limiting-ray'
  | 'panel-table'
  | 'frame-tradeoff'
  | 'methodology-flow'
  | 'recommendations-grid';

export interface SlideDefinition {
  id: string;
  slideNumber: number;
  kicker: string;
  title: string;
  subtitle?: string;
  speakerNumber: number; // 1–5 matching GROUP_MEMBERS
  durationSec: number;
  visualKind: SlideVisualKind;
  bullets: string[];
  heroMetric?: { value: string; label: string; sub?: string };
  formulaLines?: string[];
  speakerScript: string;
}

export function getSpeaker(num: number) {
  return GROUP_MEMBERS.find((m) => m.number === num) ?? GROUP_MEMBERS[0];
}

export function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const FULL_DECK_SLIDES: SlideDefinition[] = [
  {
    id: 'full-1',
    slideNumber: 1,
    kicker: 'Shaggar Institute of Technology  ·  Maths 1010: Calculus I',
    title: 'Optimizing the Design of Classroom Windows for Natural Lighting at SIT',
    subtitle: 'Group 15  ·  Professor Abdul Hassen  ·  Fall 2026 (Quarter 1)  ·  18 December 2026',
    speakerNumber: 1,
    durationSec: 40,
    visualKind: 'title-photo',
    bullets: [
      'Nafkun Asefa Asmera  (SIT-ST-2030-00013)',
      'Tewodros Guja Finta  (SIT-ST-2030-00173)',
      'Daniel Meseret Chanie  (SIT-ST-2030-00154)',
      'Moibon Desalegn Kenate  (SIT-ST-2030-00098)',
      'Yared Teweldebirhan Weldu  (SIT-ST-2030-00040)',
    ],
    speakerScript:
      'Good morning Professor Abdul Hassen and classmates. We are Group 15, and today we present one unified Calculus I model for optimizing classroom windows at SIT. All five of us will share the talk for two minutes each — ten minutes in total.',
  },
  {
    id: 'full-2',
    slideNumber: 2,
    kicker: '01  ·  Problem & Workflow',
    title: 'One Unified Model for Real Classroom Daylight',
    speakerNumber: 1,
    durationSec: 40,
    visualKind: 'methodology-flow',
    bullets: [
      'Front seats receive bright afternoon sun while back rows stay dim and rely on electric lights.',
      'We dropped generic simulated models and kept only one real classroom model built on Group 15’s measurements.',
      'Fixed glass area stays equal to the existing room (8.349 m²) so geometry — not extra glass — drives the result.',
    ],
    heroMetric: {
      value: '1 model',
      label: 'Fixed glass area (8.349 m²)',
      sub: 'Checked against frame cost & real wall limits',
    },
    speakerScript:
      'In deep classrooms, students near the windows get plenty of light while back desks sit in shadow. Earlier drafts floated around using different hypothetical rooms, so we threw those out and built every slide and report page around one single real model using our actual SIT measurements.',
  },
  {
    id: 'full-3',
    slideNumber: 3,
    kicker: '02  ·  Classroom Baseline',
    title: 'Existing West Wall: 11.80 × 8.07 × 4.19 m',
    speakerNumber: 1,
    durationSec: 40,
    visualKind: 'wall-compare',
    bullets: [
      'Three transparent West-facing (270°) windows, each 1.21 m wide × 2.30 m tall (2.783 m² each).',
      'Total glass area is 8.349 m² (24.69% of wall); sill is 1.00 m; top edge is 3.30 m (0.89 m below ceiling).',
      'Tape check: 2(1.10) + 3(1.21) + 2(1.17) = 8.17 m vs 8.07 m span — drawing A assumes 1.05 m side margins.',
    ],
    heroMetric: {
      value: '8.349 m²',
      label: 'Existing total glass area',
      sub: 'Frame perimeter: 21.06 m',
    },
    speakerScript:
      'Our room measures 11.80 meters deep, 8.07 meters wide along the West window wall, and 4.19 meters tall. It has three transparent 1.21 by 2.30 meter windows giving 8.349 square meters of glass. Notice our honest tape check: adding the individual horizontal segments gives 8.17 meters instead of 8.07, so we assumed 1.05-meter side margins and noted that we should remeasure before construction.',
  },
  {
    id: 'full-4',
    slideNumber: 4,
    kicker: '03  ·  Session 1 (2:18 p.m.)',
    title: 'Measured Light Fell 89.7% Across the Room',
    speakerNumber: 2,
    durationSec: 45,
    visualKind: 'session1-chart',
    bullets: [
      'Lights off, ~1 m sensor height, three fixed positions along the 11.80 m room depth.',
      'Dropped 280 lux in the first 5.90 m (390 → 110 lux) and 70 lux in the second half (110 → 40 lux).',
      'Rear-to-middle measured ratio is 40 / 110 = 36.4%; front is 9.75× brighter than the back.',
    ],
    heroMetric: {
      value: '390 → 40',
      label: 'Lux drop across 11.80 m',
      sub: '89.7% dimmer at the rear wall',
    },
    speakerScript:
      'Thanks Nafkun. At 2:18 p.m. with artificial lights turned off, our sensor read 390 lux beside the windows, 110 lux at the middle, and only 40 lux at the rear wall. That is an 89.7 percent drop — almost ten times dimmer at the back — showing why rear seating needs steeper high-angle light.',
  },
  {
    id: 'full-5',
    slideNumber: 5,
    kicker: '04  ·  Session 2 (5:48 p.m.)',
    title: 'Late-Afternoon Walk Showed a U-Shaped Dip',
    speakerNumber: 2,
    durationSec: 45,
    visualKind: 'session2-chart',
    bullets: [
      '23 readings taken ~1 second apart over 22.7 s while walking from the rear wall toward the windows.',
      'Low points of 29 lux occurred at 8.4, 9.4, and 10.5 s; peak of 71 lux occurred at 19.7 s.',
      'Summary stats: mean 43.78 lux, median 39 lux, sample SD 13.40 lux (time only — speed not recorded).',
    ],
    heroMetric: {
      value: '29 → 71',
      label: 'Late-day lux range (n = 23)',
      sub: 'Mean 43.78 · Median 39 · SD 13.40',
    },
    speakerScript:
      'Later at 5:48 p.m., we recorded 23 readings while walking from the opposite wall toward the windows. Because walking speed was not measured, we plot elapsed seconds rather than guessing meters. Light started around 38 lux, dipped to 29 lux in the middle, then jumped to 71 lux near the glass — matching our observation that low afternoon sun illuminated the opposite wall.',
  },
  {
    id: 'full-6',
    slideNumber: 6,
    kicker: '05  ·  Site Context & Measurement Honesty',
    title: 'Reference Photo & Smartphone Sensor Limits',
    speakerNumber: 2,
    durationSec: 30,
    visualKind: 'field-photo-compare',
    bullets: [
      'Photo shows SIT’s lecture hall with tall upper windows over smaller lower panes — kept separate from classroom math.',
      'Uncalibrated phone apps can read noticeably high (Rodriguez et al., 2025), so we compare trends rather than exact lux targets.',
      'Before any wall change, readings should be checked with a calibrated lux meter at marked desks.',
    ],
    speakerScript:
      'We included this photo from SIT’s lecture hall strictly as visual context for how stacked upper and lower windows look on campus, keeping its numbers out of the classroom equations. We also note from Rodriguez et al. 2025 that uncalibrated phone sensors can overestimate illuminance, so we treat our readings as reliable comparisons rather than lab standards.',
  },
  {
    id: 'full-7',
    slideNumber: 7,
    kicker: '06  ·  The Single Mathematical Model',
    title: 'Radiant Strip Model With Fixed Glass Area',
    speakerNumber: 3,
    durationSec: 60,
    visualKind: 'strip-diagram',
    bullets: [
      'Hold each window’s glass area constant at a = 1.21 × 2.30 = 2.783 m², so width w = a / h.',
      'Assume uniform sky brightness and a horizontal desk sensor at sill height (1.00 m), depth d > 0.',
      'Thin horizontal strip at height z adds inverse-square light 1/r² times projection factors (d/r)(z/r).',
    ],
    formulaLines: [
      'P(d, h) = w ∫₀ʰ  [ d·z / (d² + z²)² ] dz',
      '        = [ a / (2d) ] · [ h / (d² + h²) ]',
    ],
    speakerScript:
      'I am Daniel. To model light reaching a horizontal desk in the back of the room, we slice a window of fixed glass area a equals 2.783 square meters into thin horizontal strips at height z above the sill. Using the inverse-square law and the two angle factors d over r and z over r, the integral simplifies cleanly to a over 2d times h over d squared plus h squared.',
  },
  {
    id: 'full-8',
    slideNumber: 8,
    kicker: '07  ·  Quotient Rule Optimization',
    title: 'Derivative Stays Positive in the Back Half',
    speakerNumber: 3,
    durationSec: 60,
    visualKind: 'derivative-curve',
    bullets: [
      'At any fixed depth d, a / (2d) is positive, so maximizing P(d, h) reduces to maximizing f(h) = h / (d² + h²).',
      'Applying the Quotient Rule yields f′(h) = (d² − h²) / (d² + h²)².',
      'For back-half seats (d ≥ 5.90 m > h), d² − h² > 0 everywhere — taller, narrower windows always score higher.',
    ],
    formulaLines: [
      'f(h)  = h / (d² + h²)',
      "f'(h) = (d² − h²) / (d² + h²)²  >  0  when d > h",
    ],
    speakerScript:
      'Now comes the clean Calculus I step. At a fixed desk depth, a over 2d is just a constant, so we differentiate f of h equals h over d squared plus h squared using the Quotient Rule. That gives d squared minus h squared on top. Everywhere in the back half of the classroom — 5.90 meters and beyond — d is larger than h, so the derivative stays positive the whole way.',
  },
  {
    id: 'full-9',
    slideNumber: 9,
    kicker: '08  ·  Ceiling Endpoint & Limiting Rays',
    title: 'Optimal Height h = 2.69 m Raises Ray Angle to 12.84°',
    speakerNumber: 4,
    durationSec: 60,
    visualKind: 'limiting-ray',
    bullets: [
      'Because f′(h) > 0, the maximum occurs at the practical upper endpoint: h_max = 4.19 − 1.00 − 0.50 = 2.69 m.',
      'Fixed area gives width w = 2.783 / 2.69 = 1.035 m and raises the window top from 3.30 m to 3.69 m.',
      'Steeper limiting rays hit the rear 1.00 m desk height: θ rises from 11.03° to 12.84° (+15.40% 1-window rear score).',
    ],
    heroMetric: {
      value: '+15.40%',
      label: '1-window rear score gain',
      sub: '+11.54% at 5.90 m midpoint',
    },
    speakerScript:
      'Hello, I am Moibon. Because the derivative stays positive across our practical domain, the Extreme Value Theorem sends us straight to the upper wall limit. Leaving 50 centimeters for the concrete beam below the 4.19-meter ceiling gives height 2.69 meters and width 1.035 meters. That lifts the top edge to 3.69 meters and raises the limiting ray angle from 11.03 to 12.84 degrees — a 15.40 percent modeled gain for one window at the rear.',
  },
  {
    id: 'full-10',
    slideNumber: 10,
    kicker: '09  ·  Three-Window Extension (Panels A, B & C)',
    title: 'Panel B Balances Rear Gain and Even Wall Coverage',
    speakerNumber: 4,
    durationSec: 60,
    visualKind: 'panel-table',
    bullets: [
      'Panel B centers the 1.035 × 2.69 m windows in three equal 2.69 m bays (centers: 1.345, 4.035, 6.725 m).',
      'Panel B gives +13.88% modeled rear centerline gain and cuts max sideways gap to glass down to 0.828 m.',
      'Panel C (old centers) scores slightly higher on the centerline (+15.44%) but leaves wider 1.138 m wall gaps.',
      'Important distinction: existing rear-to-mid ratio is 13.9% (1-pane) / 15.8% (3-pane) vs 36.4% measured — different metric from +13.88% gain.',
    ],
    speakerScript:
      'Extending the same equation to all three panes on the centerline lets us compare layout choices fairly. Panel B places each 1.035 by 2.69 meter window at the center of an equal 2.69-meter wall bay, giving a 13.88 percent rear centerline gain while keeping the largest sideways distance to glass down to 0.828 meters. Panel C keeps old centers for a slightly higher centerline number, but leaves wider dark piers at the edges.',
  },
  {
    id: 'full-11',
    slideNumber: 11,
    kicker: '10  ·  Practical Cost Check (Same Model)',
    title: 'Equal Glass Area Still Raises Frame Perimeter by 6.1%',
    speakerNumber: 5,
    durationSec: 60,
    visualKind: 'frame-tradeoff',
    bullets: [
      'Existing three windows: 3 × 2(1.21 + 2.30) = 21.06 m total frame perimeter.',
      'Taller proposed windows: 3 × 2(1.035 + 2.69) = 22.35 m total frame perimeter (+1.29 m, or +6.1%).',
      'Trade-off note: keeping glass area fixed does NOT hold frame steel, sealant, or lintel work constant.',
    ],
    heroMetric: {
      value: '+1.29 m',
      label: 'Extra frame edge (+6.1%)',
      sub: '21.06 m existing → 22.35 m proposed',
    },
    speakerScript:
      'Hi, I am Yared. To be completely honest about construction costs inside this same model, we calculated the frame perimeter of the taller panes. Even though glass area stays identical at 8.349 square meters, narrowing and stretching the windows increases total frame edge from 21.06 to 22.35 meters — about 6.1 percent more framing and sealant. So SIT should weigh that small extra cost before ordering frames.',
  },
  {
    id: 'full-12',
    slideNumber: 12,
    kicker: '11  ·  Recommendations & Future Work',
    title: 'Next Steps Before Any Change to SIT Classrooms',
    speakerNumber: 5,
    durationSec: 60,
    visualKind: 'recommendations-grid',
    bullets: [
      'Remeasure the 8.07 m vs 8.17 m wall discrepancy and check the actual 0.50 m beam allowance.',
      'Test Panel A vs Panel B with 1:20 interchangeable scale-model panels under the same outdoor sky.',
      'Check a lower West-wall shade (Benya, 2001) to curb glare while leaving upper daylight glass clear.',
      'Repeat 4 p.m. observations with a calibrated lux meter (Rodriguez et al., 2025) at marked desk positions.',
    ],
    speakerScript:
      'To conclude, we recommend testing Panel B against the existing Panel A using simple 1-to-20 scale panels before spending money on full-size renovations, remeasuring that 10-centimeter wall discrepancy, and trying a lower shade on the West wall so the high glass stays open. Thank you to Professor Abdul Hassen and everyone listening — we welcome your questions.',
  },
];

export const CONDENSED_DECK_SLIDES: SlideDefinition[] = [
  {
    ...FULL_DECK_SLIDES[0],
    id: 'cond-1',
    slideNumber: 1,
    durationSec: 40,
    kicker: 'Title Slide  ·  Shaggar Institute of Technology',
    speakerScript:
      'Good morning Professor Abdul Hassen and classmates. We are Group 15 presenting one unified Calculus I optimization model for classroom windows at SIT. This 6-slide version matches the cover plus five content slides format, paced for exactly ten minutes.',
  },
  {
    ...FULL_DECK_SLIDES[2],
    id: 'cond-2',
    slideNumber: 2,
    kicker: 'Slide 1 of 5  ·  Room Baseline & Tape Check',
    title: 'Real SIT West Wall: 11.80 × 8.07 × 4.19 m (8.349 m² Glass)',
    durationSec: 80,
    speakerNumber: 1,
    speakerScript:
      'I am Nafkun. We dropped earlier simulated rooms and used one real dataset: 11.80 meters deep, 8.07 meters wide, and 4.19 meters tall with three 1.21 by 2.30 meter West-facing windows totaling 8.349 square meters of glass. Our tape check caught an 8.17 versus 8.07 meter sum difference, so we flag remeasurement before building.',
  },
  {
    ...FULL_DECK_SLIDES[3],
    id: 'cond-3',
    slideNumber: 3,
    kicker: 'Slide 2 of 5  ·  Daylight Field Data',
    title: '89.7% Afternoon Drop & Late-Day U-Shaped Walk',
    durationSec: 120,
    speakerNumber: 2,
    bullets: [
      '2:18 p.m. fixed sites (lights off): 390 lux (0 m) → 110 lux (5.90 m) → 40 lux (11.80 m) — 89.7% drop.',
      '5:48 p.m. walk (23 timed readings, 22.7 s): dip to 29 lux mid-walk, peak 71 lux at 19.7 s (mean 43.78, SD 13.40).',
      'Walking speed was unrecorded and phone sensors are uncalibrated (Rodriguez et al., 2025).',
    ],
    speakerScript:
      'I am Tewodros. At 2:18 p.m., light fell 89.7 percent from 390 lux by the window to 40 lux at the back wall. At 5:48 p.m., 23 timed readings dipped to 29 lux before rising to 71 lux near the glass, matching our sighting of low sun lighting the opposite wall. Because smartphone lux sensors can read high, we treat these strictly as relative patterns.',
  },
  {
    ...FULL_DECK_SLIDES[6],
    id: 'cond-4',
    slideNumber: 4,
    kicker: 'Slide 3 of 5  ·  The Single Calculus I Model',
    title: 'Radiant Strip Integral & Fixed Area (a = 2.783 m²)',
    durationSec: 120,
    speakerNumber: 3,
    speakerScript:
      'I am Daniel. Holding each pane fixed at 2.783 square meters gives width w equals a over h. Integrating thin horizontal glass strips using the inverse-square law produces P(d, h) equals a over 2d times h over d squared plus h squared — one clean geometric formula used across every slide and report table.',
  },
  {
    ...FULL_DECK_SLIDES[7],
    id: 'cond-5',
    slideNumber: 5,
    kicker: 'Slide 4 of 5  ·  Derivative & Optimal Endpoint',
    title: 'Quotient Rule Picks h = 2.69 m, w = 1.035 m (Top 3.69 m)',
    durationSec: 120,
    speakerNumber: 4,
    bullets: [
      "f'(h) = (d² − h²) / (d² + h²)² stays strictly positive for back-half desks (d ≥ 5.90 m > h).",
      'With 0.50 m ceiling beam allowance, h_max = 4.19 − 1.00 − 0.50 = 2.69 m (w = 1.035 m).',
      'Limiting ray rises 11.03° → 12.84° (+15.40% 1-window rear gain; +11.54% midpoint).',
    ],
    formulaLines: [
      "f'(h) = (d² − h²) / (d² + h²)² > 0  ⇒  Endpoint h = 2.69 m",
      'Top = 3.69 m  ·  θ: 11.03° → 12.84°  ·  Frame: 21.06 → 22.35 m',
    ],
    speakerScript:
      'I am Moibon. Differentiating with the Quotient Rule puts d squared minus h squared in the numerator, which stays positive everywhere in the back half of the classroom. So by the Extreme Value Theorem, the optimum is the upper limit h equals 2.69 meters, width 1.035 meters, lifting the top edge to 3.69 meters and ray angle from 11.03 to 12.84 degrees.',
  },
  {
    ...FULL_DECK_SLIDES[9],
    id: 'cond-6',
    slideNumber: 6,
    kicker: 'Slide 5 of 5  ·  Panels A/B/C, Cost & Next Steps',
    title: 'Panel B Balanced Design & Practical Recommendations',
    durationSec: 120,
    speakerNumber: 5,
    bullets: [
      'Panel B (equal 2.69 m bays): +13.88% rear centerline gain, 0.828 m max side gap (vs Panel C’s 1.138 m).',
      'Cost check: frame perimeter rises from 21.06 m to 22.35 m (+1.29 m, +6.1%) despite equal glass area.',
      'Next steps: remeasure 8.07 vs 8.17 m wall, test 1:20 scale panels, and add a lower West-wall glare shade.',
    ],
    speakerScript:
      'I am Yared. Centering the taller windows in three equal 2.69-meter bays — Panel B — gives a 13.88 percent rear centerline gain with much smaller side gaps than old spacing. Frame length rises 6.1 percent, so SIT should confirm beam clearances, remeasure the wall span, test 1-to-20 scale panels, and trial lower glare shades. Thank you to Professor Abdul Hassen — we welcome questions.',
  },
];

export const REPORT_PROSE = {
  abstract: [
    'This study examines whether three West-facing classroom windows at Shaggar Institute of Technology (SIT) can distribute more natural daylight to the back half of a room without increasing total glass area. On 18 December 2026, Group 15 measured a real classroom (11.80 × 8.07 × 4.19 m) with three transparent windows (1.21 × 2.30 m each, 8.349 m² total) and recorded illuminance at roughly 1 m above the floor with lights off. At 2:18 p.m., readings fell 89.7% from 390 lux near the windows to 110 lux at 5.90 m and 40 lux at 11.80 m. A 5:48 p.m. walk yielded 23 readings between 29 and 71 lux (mean 43.78, SD 13.40), indexed by elapsed time because walking speed was unrecorded.',
    'Rather than mixing different hypothetical models, this report uses one unified radiant-strip geometric model holding glass area constant at a = 2.783 m² per window (w = a/h). Applying the Quotient Rule yields f′(h) = (d² − h²)/(d² + h²)², which stays positive across the entire back half (d ≥ 5.90 m > h). With a fixed 1.00 m sill and an assumed 0.50 m top structural clearance, the optimal opening is h = 2.69 m and w = 1.035 m (top edge 3.69 m). One-window modeled contribution rises +11.54% at 5.90 m and +15.40% at 11.80 m. Extending the same model across three equal wall bays (Panel B) yields a +13.88% rear centerline gain with 0.828 m max sideways distance, while total frame perimeter increases modestly from 21.06 m to 22.35 m (+6.1%).',
  ],
  motivation: [
    'Walking from the front to the back of a deep West-facing classroom passes through two equal 5.90 m stretches. At 2:18 p.m., light fell 280 lux across the first stretch and 70 lux across the second — leaving the window row 9.75 times brighter than the rear wall. A single room average hides how uneven seating conditions really are.',
    'Later that afternoon, a phone moved from the rear wall toward the windows registered less light before registering more, matching our visual impression of a brightly lit opposite wall. That raises two practical questions: can reshaping the same glass area send steeper light toward horizontal desks in the back, and why do afternoon wall reflections change the room pattern? The first question defines our unified Calculus I optimization model; the second guides our future measurement plan.',
  ],
  applications: [
    'Because existing windows cover 24.69% of the 8.07 × 4.19 m West wall, SIT facilities teams could evaluate redistributing that exact glass area into taller, narrower bays before ordering new aluminum frames. Raising the top edge from 3.30 m to 3.69 m sends steeper limiting rays (11.03° → 12.84°) toward rear desks where students copy from the board.',
    'Just as important, window orientation and shading shape classroom comfort (Benya, 2001). On West-facing walls hit by direct afternoon sun, a lower shade that leaves the upper glass clear can reduce glare while keeping deeper daylight active. Before modifying any full-size classroom wall, SIT should confirm structural lintels, ventilation openings, and the +1.29 m frame-perimeter increase.',
  ],
  methodologyIntro:
    'With artificial lights off and the sensor held roughly 1 m above the floor, Group 15 collected two daylight datasets on 18 December 2026: three fixed depths at 2:18 p.m. and a 23-reading walking sequence over 22.7 s at 5:48 p.m. We kept all measurements grounded in one classroom and dropped an earlier simulated 10 × 8 m model completely.',
  honestChecks:
    'Field-check integrity note: adding the reported wall segments 2(1.10) + 3(1.21) + 2(1.17) totals 8.17 m, which is 0.10 m above the single-span 8.07 m reading. To fit 8.07 m cleanly, our baseline drawing (Panel A) keeps the 1.17 m gaps and assumes 1.05 m side margins. Exact room volume is 11.80 × 8.07 × 4.19 = 399.00 m³ (compared with the rounded estimate of 399.50 m³). Separate lecture-hall photos and handwritten notes are excluded from all equations.',
  futureWork: [
    'Repeat the afternoon survey around 4:00 p.m. at marked desk positions on both clear and cloudy days, keeping the sensor strictly level and recording outdoor light simultaneously. Always verify smartphone apps against a calibrated reference lux meter, since uncalibrated phone readings can deviate substantially (Rodriguez et al., 2025).',
    'Build simple 1:20 interchangeable cardboard wall panels matching Panel A (1.210 × 2.300 m) and Panel B (1.035 × 2.690 m) and test them side by side under the same outdoor sky. Verify rear desk readings directly — a darker midpoint alone can inflate rear-to-middle ratios — and gather local unit costs for aluminum framing and cooling before scaling up.',
  ],
  conclusion: [
    'Using one consistent Calculus I model with fixed glass area (8.349 m²), 1.00 m sill height, and 0.50 m top clearance, the Quotient Rule proves that taller, narrower windows always score higher for horizontal desks in the back half of SIT’s 11.80 m classroom. The optimal practical opening is 2.69 m tall by 1.035 m wide (top at 3.69 m, limiting ray angle 12.84°).',
    'Centering these three panes in equal 2.69 m wall bays (Panel B) yields a +13.88% modeled rear centerline gain and trims the largest sideways distance to glass to 0.828 m, at a modest +1.29 m (+6.1%) increase in frame perimeter (21.06 m → 22.35 m). Remeasuring the 8.07 m wall span and testing 1:20 scale panels are the smart, low-cost next steps before any renovation.',
  ],
  acknowledgment:
    'Group 15 thanks Professor Abdul Hassen at Shaggar Institute of Technology for the Maths 1010: Calculus I project brief and feedback. We also appreciate our classmates who kept clear sightlines during afternoon readings and every group member who measured, checked equations, spotted discrepancies, and helped refine our unified model.',
};
