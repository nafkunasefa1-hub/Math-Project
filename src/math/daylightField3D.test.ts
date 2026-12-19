import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASSROOM_DATA } from '../data/classroomData';
import { threeWindowCenterlineScore } from './windowModel';
import {
  derivativeAtRearPoint,
  evaluateClassroomGrid,
  getLayoutCenters,
  SUN_PRESETS,
  threeWindowScoreAtXZ,
} from './daylightField3D';

test('3D daylight field matches unified 3-window centerline model identically', () => {
  const centerZ = CLASSROOM_DATA.widthM / 2;
  for (const layout of ['panel-a', 'panel-b', 'panel-c'] as const) {
    const centers = getLayoutCenters(layout);
    const h = layout === 'panel-a' ? 2.3 : 2.69;
    const expected = threeWindowCenterlineScore(11.8, h, centers);
    const actual = threeWindowScoreAtXZ(11.8, centerZ, h, centers, 0);
    assert.ok(Math.abs(actual - expected) < 1e-12, `${layout}: expected ${expected}, got ${actual}`);
  }
});

test('taller optimal window (2.69 m) strictly beats baseline (2.30 m) across rear row', () => {
  const base = evaluateClassroomGrid({ heightM: 2.3, layout: 'panel-a', shadeBottomRatio: 0 });
  const optB = evaluateClassroomGrid({ heightM: 2.69, layout: 'panel-b', shadeBottomRatio: 0 });

  assert.ok(optB.rearMean > base.rearMean);
  assert.ok(optB.rearGainVsBaselinePct > 12);
  assert.ok(Math.abs(optB.rearCenterGainVsBaselinePct - 13.88) < 0.05);
  assert.ok(derivativeAtRearPoint(11.8, 2.69) > 0);
});

test('Panel B equal bays give tighter max sideways gap and higher rear uniformity than Panel C', () => {
  const panelB = evaluateClassroomGrid({ heightM: 2.69, layout: 'panel-b', shadeBottomRatio: 0 });
  const panelC = evaluateClassroomGrid({ heightM: 2.69, layout: 'panel-c', shadeBottomRatio: 0 });

  assert.ok(panelB.maxSideGapM < panelC.maxSideGapM);
  assert.ok(panelB.rearUniformity > panelC.rearUniformity);
});

test('lower glare shade cuts front peak much more than rear daylight', () => {
  const unshaded = evaluateClassroomGrid({ heightM: 2.69, layout: 'panel-b', shadeBottomRatio: 0 });
  const shaded = evaluateClassroomGrid({ heightM: 2.69, layout: 'panel-b', shadeBottomRatio: 0.4 });

  const frontLossPct = (1 - shaded.frontMean / unshaded.frontMean) * 100;
  const rearLossPct = (1 - shaded.rearMean / unshaded.rearMean) * 100;
  assert.ok(frontLossPct > rearLossPct);
});

test('sun presets lower elevation from 2:18 PM to 5:48 PM and flag opposite-wall illumination', () => {
  assert.ok(SUN_PRESETS['1418'].elevationDeg > SUN_PRESETS['1600'].elevationDeg);
  assert.ok(SUN_PRESETS['1600'].elevationDeg > SUN_PRESETS['1748'].elevationDeg);
  assert.equal(SUN_PRESETS['1748'].hitsOppositeWall, true);
  assert.equal(SUN_PRESETS['1418'].hitsOppositeWall, false);
});
