import React from 'react';
import { Download } from 'lucide-react';
import {
  CLASSROOM_DATA,
  FIELD_OBSERVATIONS,
  LECTURE_HALL_CONTEXT,
  SESSION_1_META,
  SESSION_1_READINGS,
  SESSION_2_META,
  SESSION_2_READINGS,
} from '../data/classroomData';
import { getSession2Stats, verifyHorizontalWall } from '../math/windowModel';
import { exportSession2Csv } from '../utils/exportGenerators';
import { Session1Chart, Session2Chart } from './DataCharts';

export const DataView: React.FC = () => {
  const stats = getSession2Stats(SESSION_2_READINGS);
  const wallCheck = verifyHorizontalWall();
  const exactVolume = CLASSROOM_DATA.lengthM * CLASSROOM_DATA.widthM * CLASSROOM_DATA.heightM;

  return (
    <div className="space-y-10 animate-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E5E0E] mb-1">18 December 2026 Field Survey</p>
          <h1 className="text-3xl font-semibold text-[#181E29]">Measured Classroom Data & Observations</h1>
          <p className="text-sm text-[#5A6475] mt-1">
            All numbers below are from Group 15’s actual measurements. No synthetic readings are mixed in.
          </p>
        </div>
        <button
          type="button"
          onClick={exportSession2Csv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#181E29] bg-white border border-[#CBD1DC] rounded-lg hover:bg-[#EDF2F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download 5:48 PM CSV
        </button>
      </div>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2E5EC] rounded-xl p-6">
          <div className="mb-3">
            <p className="text-xs font-mono text-[#5A6475]">{SESSION_1_META.label} · {SESSION_1_META.approxTime}</p>
            <h2 className="text-lg font-semibold text-[#181E29]">Steep daylight drop across room depth</h2>
            <p className="text-xs text-[#5A6475] mt-0.5">
              Lights off · ~1 m height · 390 lux (window) to 40 lux (opposite wall).
            </p>
          </div>
          <Session1Chart />
        </div>

        <div className="bg-white border border-[#E2E5EC] rounded-xl p-6">
          <div className="mb-3">
            <p className="text-xs font-mono text-[#5A6475]">{SESSION_2_META.label} · {SESSION_2_META.approxTime}</p>
            <h2 className="text-lg font-semibold text-[#181E29]">Late-afternoon U-shaped light pattern</h2>
            <p className="text-xs text-[#5A6475] mt-0.5">
              23 readings, ~1 s apart walking opposite wall → windows (hover points for exact values).
            </p>
          </div>
          <Session2Chart />
        </div>
      </section>

      {/* Stats + Raw Readings Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E2E5EC] rounded-xl p-6">
            <h3 className="text-base font-semibold text-[#181E29] mb-4">5:48 PM dataset statistics</h3>
            <dl className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <dt className="text-xs text-[#5A6475]">Readings (n)</dt>
                <dd className="text-xl font-mono font-semibold text-[#181E29] tabular-nums">{stats.count}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A6475]">Minimum / Maximum</dt>
                <dd className="text-xl font-mono font-semibold text-[#181E29] tabular-nums">{stats.min} / {stats.max} lux</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A6475]">Mean</dt>
                <dd className="text-xl font-mono font-semibold text-[#1E4068] tabular-nums">{stats.mean.toFixed(2)} lux</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A6475]">Median</dt>
                <dd className="text-xl font-mono font-semibold text-[#181E29] tabular-nums">{stats.median} lux</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A6475]">Std. deviation (sample)</dt>
                <dd className="text-xl font-mono font-semibold text-[#181E29] tabular-nums">{stats.stdDevSample.toFixed(2)} lux</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5A6475]">Std. deviation (pop.)</dt>
                <dd className="text-xl font-mono font-semibold text-[#5A6475] tabular-nums">{stats.stdDevPopulation.toFixed(2)} lux</dd>
              </div>
            </dl>
            <p className="text-xs text-[#5A6475] mt-4 pt-3 border-t border-[#E2E5EC] leading-relaxed">
              {SESSION_2_META.note}
            </p>
          </div>

          <div className="bg-white border border-[#E2E5EC] rounded-xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#181E29]">Honest arithmetic & field checks</h3>
            <p className="text-sm text-[#5A6475] leading-relaxed">
              Adding each horizontal wall segment separately (<span className="font-mono text-[#181E29]">1.10+1.21+1.17+1.21+1.17+1.21+1.10</span>) totals{' '}
              <span className="font-mono font-semibold text-[#9E5E0E]">{wallCheck.sumM.toFixed(2)} m</span>, which is{' '}
              <span className="font-mono">{wallCheck.differenceM.toFixed(2)} m</span> above the single-span wall reading of{' '}
              <span className="font-mono">8.07 m</span>. We flag this openly as a tape-measure tolerance.
            </p>
            <p className="text-sm text-[#5A6475] leading-relaxed">
              Exact product volume is <span className="font-mono text-[#181E29]">11.80 × 8.07 × 4.19 = {exactVolume.toFixed(2)} m³</span>{' '}
              (field note rounded to <span className="font-mono">399.50 m³</span>). All optimization formulas use the exact window area <span className="font-mono text-[#181E29]">3 × 1.21 × 2.30 = 8.349 m²</span>.
            </p>
          </div>

          <div className="bg-white border border-[#E2E5EC] rounded-xl p-6">
            <h3 className="text-base font-semibold text-[#181E29] mb-3">Team observations (to verify further)</h3>
            <ul className="space-y-2.5 text-sm text-[#5A6475] leading-relaxed">
              {FIELD_OBSERVATIONS.map((obs) => (
                <li key={obs} className="pl-3.5 relative before:content-[''] before:w-1.5 before:h-1.5 before:rounded-full before:bg-[#C77B1B] before:absolute before:left-0 before:top-2">
                  {obs}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Raw Tables */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E5EC] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E5EC] bg-[#F7F8FA]">
              <h3 className="text-sm font-semibold text-[#181E29]">Session 1 raw table (2:18 PM)</h3>
            </div>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E5EC] text-xs font-medium text-[#5A6475]">
                  <th className="py-2.5 px-5">Position</th>
                  <th className="py-2.5 px-5 text-right">Distance from window</th>
                  <th className="py-2.5 px-5 text-right">Illuminance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5EC]">
                {SESSION_1_READINGS.map((r) => (
                  <tr key={r.position}>
                    <td className="py-2.5 px-5 font-medium text-[#181E29]">{r.position}</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{r.distanceM.toFixed(2)} m</td>
                    <td className="py-2.5 px-5 text-right font-mono font-semibold tabular-nums">{r.illuminanceLux} lux</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#E2E5EC] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E5EC] bg-[#F7F8FA] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#181E29]">Session 2 raw table (5:48 PM · 23 readings)</h3>
              <span className="text-xs font-mono text-[#5A6475]">Opposite wall → window</span>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="sticky top-0 bg-white border-b border-[#E2E5EC] text-xs font-medium text-[#5A6475]">
                  <tr>
                    <th className="py-2.5 px-5">#</th>
                    <th className="py-2.5 px-5 text-right">Elapsed time (s)</th>
                    <th className="py-2.5 px-5 text-right">Illuminance (lux)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5EC]">
                  {SESSION_2_READINGS.map((r, i) => (
                    <tr
                      key={r.timeSec}
                      className={
                        r.illuminanceLux === 29 || r.illuminanceLux === 71
                          ? 'bg-[#FDF5E9]/70'
                          : ''
                      }
                    >
                      <td className="py-2 px-5 font-mono text-xs text-[#5A6475] tabular-nums">{i + 1}</td>
                      <td className="py-2 px-5 text-right font-mono tabular-nums">{r.timeSec.toFixed(1)}</td>
                      <td className="py-2 px-5 text-right font-mono font-medium tabular-nums">
                        {r.illuminanceLux}
                        {r.illuminanceLux === 29 && <span className="text-[10px] text-[#9E5E0E] ml-2">min</span>}
                        {r.illuminanceLux === 71 && <span className="text-[10px] text-[#9E5E0E] ml-2">max</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Separate Supplementary Evidence Photos */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-medium text-[#5A6475] mb-1">Kept separate from classroom equations</p>
          <h2 className="text-2xl font-semibold text-[#181E29]">{LECTURE_HALL_CONTEXT.title}</h2>
          <p className="text-sm text-[#5A6475] mt-1 max-w-3xl">{LECTURE_HALL_CONTEXT.note}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <figure className="bg-white border border-[#E2E5EC] rounded-xl overflow-hidden flex flex-col">
            <img
              src={LECTURE_HALL_CONTEXT.photoPath}
              alt="SIT lecture hall showing vertical stacks of tall upper windows and lower smaller windows"
              referrerPolicy="no-referrer"
              className="w-full h-72 object-cover"
            />
            <figcaption className="p-4 text-xs text-[#5A6475] leading-relaxed">
              <strong className="text-[#181E29]">SIT lecture hall window wall:</strong> Seven vertical bays with tall upper panes and lower operable windows — real inspiration for combining high daylight glass with eye-level vents.
            </figcaption>
          </figure>

          <figure className="bg-white border border-[#E2E5EC] rounded-xl overflow-hidden flex flex-col">
            <img
              src={LECTURE_HALL_CONTEXT.notebookPath}
              alt="Handwritten afternoon lux measurement notebook sheet from Group 15 field work"
              referrerPolicy="no-referrer"
              className="w-full h-72 object-cover"
            />
            <figcaption className="p-4 text-xs text-[#5A6475] leading-relaxed">
              <strong className="text-[#181E29]">Handwritten afternoon notebook sheet:</strong> Rough spot readings recorded on paper (left/right edges 1,280–1,870 lux; middle aisle 575–685 lux; left-to-right sweep 618–2,310 lux).
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
};
