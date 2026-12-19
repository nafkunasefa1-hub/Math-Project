import test from 'node:test';
import assert from 'node:assert/strict';
import {
  verifyHorizontalWall,
  evaluateHeight,
  getPanelLayouts,
  fPrimeOfH,
  computeStats,
  getSession1DropStats,
  getExistingPerimeterM,
} from './windowModel';
import {
  CLASSROOM_DATA,
  GROUP_MEMBERS,
  PROJECT_INFO,
  SESSION_1_READINGS,
  SESSION_2_READINGS,
} from '../data/classroomData';
import { CONDENSED_DECK_SLIDES, FULL_DECK_SLIDES } from '../data/presentationContent';

test('horizontal wall segment sum reveals exact 0.10 m difference (8.17 m vs 8.07 m)', () => {
  const res = verifyHorizontalWall();
  assert.equal(res.sumM, 8.17);
  assert.equal(res.expectedM, 8.07);
  assert.equal(res.differenceM, 0.1);
  assert.equal(res.matches, false);
});

test('existing baseline matches SIT-APA-Report values exactly', () => {
  const base = evaluateHeight(CLASSROOM_DATA.windowHeightM);
  assert.equal(base.totalAreaM2, 8.349);
  assert.equal(getExistingPerimeterM(), 21.06);
  assert.equal(base.clearanceM, 0.89);
  assert.equal(base.topM, 3.3);
  assert.equal(base.limitingAngleDeg, 11.03);
  assert.equal(base.rearToMidRatioPercent, 13.87);
});

test('intermediate 0.60 m clearance (h = 2.59 m) matches Table 2 (+8.76% mid, +11.51% rear)', () => {
  const midOpt = evaluateHeight(2.59);
  assert.ok(Math.abs(midOpt.widthM - 1.075) < 0.002);
  assert.equal(midOpt.midGainPercent, 8.76);
  assert.equal(midOpt.rearGainPercent, 11.51);
});

test('proposed 0.50 m clearance (h = 2.69 m) matches Table 2 (+11.54% mid, +15.40% rear, 12.84 deg)', () => {
  const opt = evaluateHeight(2.69);
  assert.ok(Math.abs(opt.widthM - 1.035) < 0.002);
  assert.equal(opt.topM, 3.69);
  assert.equal(opt.limitingAngleDeg, 12.84);
  assert.equal(opt.midGainPercent, 11.54);
  assert.equal(opt.rearGainPercent, 15.4);
  assert.equal(opt.totalPerimeterM, 22.35);
  // Derivative f'(h) > 0 in back half of classroom (d >= 5.90 m > h)
  assert.ok(fPrimeOfH(5.9, 2.69) > 0);
  assert.ok(fPrimeOfH(11.8, 2.69) > 0);
});

test('Panel A, Panel B, and Panel C centerline scores and sideways distances match audit', () => {
  const panels = getPanelLayouts();
  const panelA = panels.find((p) => p.id === 'panel-a')!;
  const panelB = panels.find((p) => p.id === 'panel-b')!;
  const panelC = panels.find((p) => p.id === 'panel-c')!;

  assert.equal(panelA.rearToMidRatioThreeWinPercent, 15.77);
  assert.deepEqual(panelB.centersM, [1.345, 4.035, 6.725]);
  assert.equal(panelB.sideMarginM, 0.828);
  assert.equal(panelB.gapM, 1.655);
  assert.equal(panelB.maxSidewaysDistanceM, 0.828);
  assert.ok(Math.abs(panelB.centerlineRearGainPercent - 13.93) < 0.15);

  assert.deepEqual(panelC.centersM, [1.655, 4.035, 6.415]);
  assert.equal(panelC.maxSidewaysDistanceM, 1.138);
  assert.ok(Math.abs(panelC.centerlineRearGainPercent - 15.49) < 0.15);
  assert.ok(panelC.centerlineRearGainPercent > panelB.centerlineRearGainPercent);
});

test('Session 1 and Session 2 field statistics match exact recorded readings', () => {
  const s1 = getSession1DropStats(SESSION_1_READINGS);
  assert.equal(s1.firstHalfDropLux, 280);
  assert.equal(s1.secondHalfDropLux, 70);
  assert.equal(s1.totalDropPercent, 89.74);
  assert.equal(s1.windowToRearRatio, 9.75);
  assert.equal(s1.measuredRearToMidPercent, 36.36);

  const s2 = computeStats(SESSION_2_READINGS.map((r) => r.illuminanceLux));
  assert.equal(s2.count, 23);
  assert.equal(s2.min, 29);
  assert.equal(s2.max, 71);
  assert.equal(s2.mean, 43.78);
  assert.equal(s2.median, 39);
  assert.equal(s2.stdDevSample, 13.4);
});

test('Group 15 has 5 members summing to exactly 10 minutes (600 s)', () => {
  assert.equal(GROUP_MEMBERS.length, 5);
  const totalSec = GROUP_MEMBERS.reduce((s, m) => s + m.durationSec, 0);
  assert.equal(totalSec, PROJECT_INFO.targetPresentationMinutes * 60);
});

test('both 12-slide and 6-slide decks total 600 s with exactly 120 s per speaker', () => {
  for (const [label, deck] of [
    ['FULL_DECK_SLIDES', FULL_DECK_SLIDES],
    ['CONDENSED_DECK_SLIDES', CONDENSED_DECK_SLIDES],
  ] as const) {
    const total = deck.reduce((sum, s) => sum + s.durationSec, 0);
    assert.equal(total, 600, `${label} total should be 600 s`);
    for (let speaker = 1; speaker <= 5; speaker++) {
      const speakerSec = deck
        .filter((s) => s.speakerNumber === speaker)
        .reduce((sum, s) => sum + s.durationSec, 0);
      assert.equal(speakerSec, 120, `${label} speaker ${speaker} should have 120 s`);
    }
  }
});

