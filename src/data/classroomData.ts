export interface ClassroomDimensions {
  lengthM: number; // Depth away from West window wall
  widthM: number; // Window wall width (single-span reading)
  heightM: number; // Floor to ceiling
  reportedFloorAreaM2: number;
  reportedVolumeM3: number;
  exactVolumeM3: number;
  windowCount: number;
  windowWidthM: number;
  windowHeightM: number;
  sillHeightM: number;
  topHeightM: number;
  existingTopClearanceM: number;
  proposedTopClearanceM: number;
  gapBetweenWindowsM: number;
  leftMarginM: number;
  rightMarginM: number;
  assumedDrawingMarginM: number;
  glassType: string;
  singleWindowAreaM2: number;
  totalWindowAreaM2: number;
  wallAreaM2: number;
  wwrPercent: number;
  compassBearingDeg: number;
  orientation: string;
  sunExposure: string;
}

export interface GroupMember {
  number: number;
  name: string;
  id: string;
  role: string;
  timeSlot: string;
  durationSec: number;
  topicFocus: string;
}

export interface DaylightReading {
  position: string;
  distanceM: number;
  illuminanceLux: number;
}

export interface TimeSeriesReading {
  timeSec: number;
  illuminanceLux: number;
}

export interface DatasetStats {
  count: number;
  min: number;
  max: number;
  mean: number;
  median: number;
  stdDevSample: number;
  stdDevPopulation: number;
}

export const CLASSROOM_DATA: ClassroomDimensions = {
  lengthM: 11.8,
  widthM: 8.07,
  heightM: 4.19,
  reportedFloorAreaM2: 95.226,
  reportedVolumeM3: 399.5,
  exactVolumeM3: 399.0,
  windowCount: 3,
  windowWidthM: 1.21,
  windowHeightM: 2.3,
  sillHeightM: 1.0,
  topHeightM: 3.3,
  existingTopClearanceM: 0.89, // 4.19 - 3.30
  proposedTopClearanceM: 0.5, // Assumed structural beam/lintel allowance
  gapBetweenWindowsM: 1.17,
  leftMarginM: 1.1,
  rightMarginM: 1.1,
  assumedDrawingMarginM: 1.05, // Fits 3(1.21)+2(1.17)+2(1.05) = 8.07 m
  glassType: 'Transparent',
  singleWindowAreaM2: 2.783,
  totalWindowAreaM2: 8.349,
  wallAreaM2: 33.8133, // 8.07 * 4.19
  wwrPercent: 24.69,
  compassBearingDeg: 270,
  orientation: 'West',
  sunExposure: 'Direct afternoon sunlight reported',
};

export const PROJECT_INFO = {
  institution: 'Shaggar Institute of Technology',
  shortInstitution: 'SIT',
  course: 'Maths 1010: Calculus I',
  instructor: 'Professor Abdul Hassen',
  term: 'Fall 2026 (Quarter 1)',
  groupName: 'Group 15',
  projectNumber: 'Project 1',
  title: 'Optimizing the Design of Classroom Windows for Natural Lighting at SIT',
  shortTitle: 'Classroom Window Optimization',
  date: '18 December 2026',
  targetPresentationMinutes: 10,
};

export const GROUP_MEMBERS: GroupMember[] = [
  {
    number: 1,
    name: 'Nafkun Asefa Asmera',
    id: 'SIT-ST-2030-00013',
    role: 'Checked records, organized attendance & framed site problem',
    timeSlot: '0:00 – 2:00',
    durationSec: 120,
    topicFocus: 'Motivation, 11.80 × 8.07 × 4.19 m room, and horizontal wall check',
  },
  {
    number: 2,
    name: 'Tewodros Guja Finta',
    id: 'SIT-ST-2030-00173',
    role: 'Measured classroom, collected lux readings & reported progress',
    timeSlot: '2:00 – 4:00',
    durationSec: 120,
    topicFocus: '2:18 PM depth drop (89.7%) and 5:48 PM U-shaped walking log',
  },
  {
    number: 3,
    name: 'Daniel Meseret Chanie',
    id: 'SIT-ST-2030-00154',
    role: 'Measured classroom, collected lux readings & verified data limits',
    timeSlot: '4:00 – 6:00',
    durationSec: 120,
    topicFocus: 'Model setup: fixed glass area a = 2.783 m² & vertical strip integral',
  },
  {
    number: 4,
    name: 'Moibon Desalegn Kenate',
    id: 'SIT-ST-2030-00098',
    role: 'Checked math for mistakes & coordinated corrections',
    timeSlot: '6:00 – 8:00',
    durationSec: 120,
    topicFocus: 'Quotient Rule derivative, ceiling endpoint h = 2.69 m, and limiting rays',
  },
  {
    number: 5,
    name: 'Yared Teweldebirhan Weldu',
    id: 'SIT-ST-2030-00040',
    role: 'Proposed model structure & optimized equation parameters',
    timeSlot: '8:00 – 10:00',
    durationSec: 120,
    topicFocus: 'Panels A/B/C comparison, frame-cost trade-off, and SIT recommendations',
  },
];

export const SESSION_1_META = {
  label: 'Session 1 · Mid-Afternoon',
  date: '18 December 2026',
  approxTime: '2:18 p.m.',
  measurementHeight: 'Approximately 1 m above floor',
  artificialLights: 'Off',
  direction: 'Fixed sites across classroom depth (west wall to opposite wall)',
};

export const SESSION_1_READINGS: DaylightReading[] = [
  { position: 'Near window', distanceM: 0, illuminanceLux: 390 },
  { position: 'Middle', distanceM: 5.9, illuminanceLux: 110 },
  { position: 'Opposite end', distanceM: 11.8, illuminanceLux: 40 },
];

export const SESSION_2_META = {
  label: 'Session 2 · Late Afternoon',
  date: '18 December 2026',
  approxTime: '5:48 p.m.',
  measurementHeight: 'Approximately 1 m above floor',
  artificialLights: 'Off',
  interval: 'Approximately 1 second',
  direction: 'Walking from opposite wall toward the west windows',
  note: 'Walking speed was not recorded, so these 23 values are plotted against elapsed time (s) rather than distance (m).',
};

export const SESSION_2_READINGS: TimeSeriesReading[] = [
  { timeSec: 0.0, illuminanceLux: 38 },
  { timeSec: 1.2, illuminanceLux: 38 },
  { timeSec: 2.3, illuminanceLux: 39 },
  { timeSec: 3.3, illuminanceLux: 39 },
  { timeSec: 4.3, illuminanceLux: 37 },
  { timeSec: 5.4, illuminanceLux: 34 },
  { timeSec: 6.4, illuminanceLux: 30 },
  { timeSec: 7.4, illuminanceLux: 30 },
  { timeSec: 8.4, illuminanceLux: 29 },
  { timeSec: 9.4, illuminanceLux: 29 },
  { timeSec: 10.5, illuminanceLux: 29 },
  { timeSec: 11.5, illuminanceLux: 36 },
  { timeSec: 12.5, illuminanceLux: 37 },
  { timeSec: 13.5, illuminanceLux: 40 },
  { timeSec: 14.5, illuminanceLux: 44 },
  { timeSec: 15.6, illuminanceLux: 48 },
  { timeSec: 16.6, illuminanceLux: 51 },
  { timeSec: 17.6, illuminanceLux: 53 },
  { timeSec: 18.7, illuminanceLux: 58 },
  { timeSec: 19.7, illuminanceLux: 71 },
  { timeSec: 20.7, illuminanceLux: 64 },
  { timeSec: 21.7, illuminanceLux: 66 },
  { timeSec: 22.7, illuminanceLux: 67 },
];

export const FIELD_OBSERVATIONS = [
  'Before roughly 4:00 p.m., measured light fell steeply across the room — dropping 280 lux in the first 5.90 m and 70 lux in the second 5.90 m (89.7% total drop).',
  'After roughly 4:00 p.m., readings dipped from 38–39 lux near the opposite wall down to 29 lux in the middle of the walk (8.4, 9.4, and 10.5 s), then rose to 71 lux at 19.7 s.',
  'The opposite wall appeared evenly lit by low-angle direct afternoon sunlight rather than just one bright patch, suggesting reflections and sun angle shift the room profile.',
  'A smartphone app is convenient for spotting trends, though uncalibrated phone sensors can differ noticeably from reference lux meters (Rodriguez et al., 2025).',
];

export const LECTURE_HALL_CONTEXT = {
  title: 'Separate Supplementary Photo: SIT Lecture Hall & Field Notes',
  note: 'Shown solely for visual context on how stacked windows look at SIT. Rough notebook readings and lecture hall observations are NOT mixed into the 11.80 × 8.07 m classroom model equations.',
  photoPath: '/assets/aistudio/image_7a630a2c.png',
  notebookPath: '/assets/aistudio/image_e1747f27.png',
};

export const MODEL_ASSUMPTIONS = [
  {
    title: 'Fixed glass area per window',
    detail: 'All three west windows keep their measured glass area a = 1.21 × 2.30 = 2.783 m² (total A = 8.349 m², 24.69% of the wall), so width is tied to height by w = a / h.',
  },
  {
    title: 'Fixed 1.00 m sill & structural clearance',
    detail: 'Sill height stays at 1.00 m (matching sensor height). Allowing 0.50 m above the opening for structural beam/lintel space sets h_max = 4.19 − 1.00 − 0.50 = 2.69 m.',
  },
  {
    title: 'Uniform sky brightness (no direct sun)',
    detail: 'The geometric score assumes an evenly bright sky to compare window shapes fairly. It isolates geometry from afternoon sun angle, reflections, and wall color.',
  },
  {
    title: 'Horizontal desk sensor at sill height',
    detail: 'Light hitting a horizontal desk surface receives the inverse-square factor 1/r² multiplied by projection factors d/r and z/r, undefined right at the window wall (d = 0).',
  },
  {
    title: 'Single-model cost check (frame perimeter)',
    detail: 'Rather than switching to a separate model, we compute the exact frame perimeter 6(w + h) for the taller design (22.35 m vs. 21.06 m, +6.1%) to note the practical cost trade-off.',
  },
  {
    title: 'Why the simulated 10×8 m model was rejected',
    detail: 'An earlier generic draft assumed a hypothetical 10 m × 8 m × 3.2 m room with invented parameters (100, 0.12, 2.5). We dropped it completely so every number comes from Group 15’s actual room.',
  },
];

export const PRACTICAL_RECOMMENDATIONS = [
  {
    heading: '1. Test taller, narrower bays (1.035 × 2.69 m)',
    metric: '+13.88% rear score',
    detail: 'Keeping glass area fixed at 8.349 m² and raising the top edge from 3.30 m to 3.69 m lifts the limiting ray angle from 11.03° to 12.84°, sending steeper light toward back desks.',
  },
  {
    heading: '2. Center panes evenly across the 8.07 m wall',
    metric: '0.828 m max side gap',
    detail: 'Panel B centers each opening in an equal 2.69 m bay (centers at 1.345, 4.035, 6.725 m), trimming the worst sideways distance to glass compared with old spacing (1.138 m).',
  },
  {
    heading: '3. Add a lower glare shade on the 270° West wall',
    metric: 'Protects upper glass',
    detail: 'Following Benya (2001), test a lower blind or shade that blocks harsh direct afternoon glare on the board while leaving the top portion of each window clear for deep daylight.',
  },
  {
    heading: '4. Check frame budget (+1.29 m) before building',
    metric: '21.06 → 22.35 m',
    detail: 'Even with equal glass area, taller narrower frames use +6.1% more perimeter metal and sealant. Verify wall lintels, ventilation area, and unit pricing before modifying any room.',
  },
];

export const APA_REFERENCES = [
  {
    citation:
      'Benya, J. R. (2001). Lighting for schools. National Clearinghouse for Educational Facilities.',
    url: 'https://betterbuildingssolutioncenter.energy.gov/sites/default/files/attachments/lighting.pdf',
  },
  {
    citation:
      'Pharr, M. (2003). Radiometry II [Lecture slides]. Stanford University.',
    url: 'https://graphics.stanford.edu/courses/cs348b-03/lectures/radiometry-2.pdf',
  },
  {
    citation:
      'Rodriguez, R. G., Paviglianiti, V., Dumit, C., & Pattini, A. (2025). Dos & don’ts in measuring illuminance with smartphones. Ergonomics in Design: The Quarterly of Human Factors Applications, 33(3), 126–134.',
    url: 'https://doi.org/10.1177/10648046241263631',
  },
];
