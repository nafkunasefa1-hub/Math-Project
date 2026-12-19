import React, { useState } from 'react';
import { SESSION_1_READINGS, SESSION_2_READINGS } from '../data/classroomData';
import { getSession1DropStats } from '../math/windowModel';

export const Session1Chart: React.FC = () => {
  const drop = getSession1DropStats(SESSION_1_READINGS);
  const vbW = 640;
  const vbH = 290;
  const padL = 56;
  const padR = 28;
  const padT = 34;
  const padB = 56;
  const pw = vbW - padL - padR;
  const ph = vbH - padT - padB;
  const maxLux = 450;

  const tx = (d: number) => padL + (d / 11.8) * (pw - 110) + 55;
  const ty = (lux: number) => padT + ph - (lux / maxLux) * ph;

  return (
    <figure className="w-full" data-testid="session1-chart">
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block"
        role="img"
        aria-label="2:18 PM illuminance across classroom depth showing drop from 390 to 110 to 40 lux"
      >
        {[0, 100, 200, 300, 400].map((v) => (
          <g key={v}>
            <line x1={padL} y1={ty(v)} x2={padL + pw} y2={ty(v)} stroke="#E2E5EC" strokeWidth={1} />
            <text x={padL - 8} y={ty(v) + 4} textAnchor="end" fontSize={10.5} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
              {v}
            </text>
          </g>
        ))}

        <line x1={padL} y1={padT} x2={padL} y2={padT + ph} stroke="#181E29" strokeWidth={1.5} />
        <line x1={padL} y1={padT + ph} x2={padL + pw} y2={padT + ph} stroke="#181E29" strokeWidth={1.5} />

        {/* Step-drop guide lines */}
        <path
          d={`M ${tx(0) + 34} ${ty(390)} L ${tx(5.9) - 34} ${ty(110)}`}
          stroke="#C77B1B"
          strokeWidth={1.8}
          strokeDasharray="5 4"
          fill="none"
        />
        <text
          x={(tx(0) + tx(5.9)) / 2 + 12}
          y={(ty(390) + ty(110)) / 2 - 8}
          textAnchor="middle"
          fontSize={10}
          fontWeight={600}
          fill="#9E5E0E"
          stroke="#FFFFFF"
          strokeWidth={4}
          paintOrder="stroke"
          fontFamily="IBM Plex Mono, monospace"
        >
          −{drop.firstHalfDropLux} lux
        </text>

        <path
          d={`M ${tx(5.9) + 34} ${ty(110)} L ${tx(11.8) - 34} ${ty(40)}`}
          stroke="#1E4068"
          strokeWidth={1.8}
          strokeDasharray="5 4"
          fill="none"
        />
        <text
          x={(tx(5.9) + tx(11.8)) / 2}
          y={(ty(110) + ty(40)) / 2 - 12}
          textAnchor="middle"
          fontSize={10}
          fontWeight={600}
          fill="#1E4068"
          stroke="#FFFFFF"
          strokeWidth={4}
          paintOrder="stroke"
          fontFamily="IBM Plex Mono, monospace"
        >
          −{drop.secondHalfDropLux} lux
        </text>

        {SESSION_1_READINGS.map((r) => {
          const cx = tx(r.distanceM);
          const barW = 68;
          const by = ty(r.illuminanceLux);
          const isWin = r.distanceM === 0;
          return (
            <g key={r.position}>
              <rect
                x={cx - barW / 2}
                y={by}
                width={barW}
                height={padT + ph - by}
                rx={2}
                fill={isWin ? 'rgba(199,123,27,0.28)' : 'rgba(30,64,104,0.22)'}
                stroke={isWin ? '#C77B1B' : '#1E4068'}
                strokeWidth={2}
              />
              <text
                x={cx}
                y={by - 10}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={600}
                fill="#181E29"
                stroke="#FFFFFF"
                strokeWidth={4}
                paintOrder="stroke"
                fontFamily="IBM Plex Mono, monospace"
              >
                {r.illuminanceLux} lux
              </text>
              <text x={cx} y={padT + ph + 18} textAnchor="middle" fontSize={10.5} fill="#181E29" fontFamily="DM Sans, sans-serif">
                {r.position}
              </text>
              <text x={cx} y={padT + ph + 33} textAnchor="middle" fontSize={9.5} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
                {r.distanceM.toFixed(2)} m
              </text>
            </g>
          );
        })}

        {/* Summary annotation inside upper-right open space */}
        <g transform={`translate(${padL + pw - 210}, ${padT + 4})`}>
          <rect x={0} y={0} width={204} height={46} rx={6} fill="#F7F8FA" stroke="#E2E5EC" strokeWidth={1} />
          <text x={12} y={19} fontSize={10.5} fontWeight={600} fill="#1E4068" fontFamily="IBM Plex Mono, monospace">
            Total drop: {drop.totalDropPercent.toFixed(1)}% ({drop.windowToRearRatio}×)
          </text>
          <text x={12} y={35} fontSize={9.5} fill="#5A6475" fontFamily="DM Sans, sans-serif">
            Rear ÷ middle = {drop.measuredRearToMidPercent.toFixed(1)}% measured
          </text>
        </g>

        <text
          x={15}
          y={padT + ph / 2}
          transform={`rotate(-90 15 ${padT + ph / 2})`}
          textAnchor="middle"
          fontSize={10.5}
          fill="#5A6475"
          fontFamily="DM Sans, sans-serif"
        >
          Illuminance (lux)
        </text>
      </svg>
    </figure>
  );
};

export const Session2Chart: React.FC = () => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const vbW = 640;
  const vbH = 290;
  const padL = 52;
  const padR = 24;
  const padT = 30;
  const padB = 52;
  const pw = vbW - padL - padR;
  const ph = vbH - padT - padB;
  const minLux = 20;
  const maxLux = 80;
  const maxT = 23.2;

  const tx = (t: number) => padL + (t / maxT) * pw;
  const ty = (lux: number) => padT + ph - ((lux - minLux) / (maxLux - minLux)) * ph;

  const lineD = SESSION_2_READINGS.map(
    (r, i) => `${i === 0 ? 'M' : 'L'} ${tx(r.timeSec).toFixed(1)} ${ty(r.illuminanceLux).toFixed(1)}`
  ).join(' ');
  const active = hoveredIdx !== null ? SESSION_2_READINGS[hoveredIdx] : null;

  return (
    <figure className="w-full" data-testid="session2-chart">
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block"
        role="img"
        aria-label="5:48 PM time-series plot showing U-shaped lux readings from 38 down to 29 and up to 71 lux"
      >
        {[20, 30, 40, 50, 60, 70, 80].map((v) => (
          <g key={v}>
            <line x1={padL} y1={ty(v)} x2={padL + pw} y2={ty(v)} stroke="#E2E5EC" strokeWidth={1} />
            <text x={padL - 8} y={ty(v) + 4} textAnchor="end" fontSize={10.5} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
              {v}
            </text>
          </g>
        ))}

        {/* Highlight lowest dip (29 lux plateau) */}
        <rect x={tx(8.0)} y={padT} width={tx(10.9) - tx(8.0)} height={ph} fill="rgba(199,123,27,0.12)" />
        <text x={tx(9.45)} y={padT + 15} textAnchor="middle" fontSize={9.5} fill="#9E5E0E" fontWeight={600} fontFamily="DM Sans, sans-serif">
          Min zone: 29 lux
        </text>

        <line x1={padL} y1={padT} x2={padL} y2={padT + ph} stroke="#181E29" strokeWidth={1.5} />
        <line x1={padL} y1={padT + ph} x2={padL + pw} y2={padT + ph} stroke="#181E29" strokeWidth={1.5} />

        <path d={lineD} fill="none" stroke="#1E4068" strokeWidth={2.3} />

        {SESSION_2_READINGS.map((r, i) => {
          const isExtreme = r.illuminanceLux === 29 || r.illuminanceLux === 71;
          const isHovered = hoveredIdx === i;
          return (
            <circle
              key={r.timeSec}
              cx={tx(r.timeSec)}
              cy={ty(r.illuminanceLux)}
              r={isHovered ? 6.5 : isExtreme ? 4.8 : 3.5}
              fill={isExtreme || isHovered ? '#C77B1B' : '#1E4068'}
              stroke="#FFFFFF"
              strokeWidth={1.5}
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          );
        })}

        <text x={tx(19.7) - 10} y={ty(71) - 10} textAnchor="end" fontSize={10} fill="#9E5E0E" fontWeight={600} fontFamily="IBM Plex Mono, monospace">
          Peak 71 lux (19.7 s)
        </text>

        {active && (
          <g>
            <rect x={padL + 10} y={padT + 8} width={154} height={26} rx={4} fill="#181E29" />
            <text x={padL + 87} y={padT + 25} textAnchor="middle" fontSize={10.5} fill="#FFFFFF" fontFamily="IBM Plex Mono, monospace">
              t = {active.timeSec.toFixed(1)} s → {active.illuminanceLux} lux
            </text>
          </g>
        )}

        {[0, 5, 10, 15, 20].map((t) => (
          <text key={t} x={tx(t)} y={padT + ph + 18} textAnchor="middle" fontSize={10} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
            {t} s
          </text>
        ))}
        <text x={padL + pw / 2} y={vbH - 10} textAnchor="middle" fontSize={10.5} fill="#181E29" fontFamily="DM Sans, sans-serif">
          Elapsed time (s) — walking from opposite wall toward windows
        </text>
        <text
          x={15}
          y={padT + ph / 2}
          transform={`rotate(-90 15 ${padT + ph / 2})`}
          textAnchor="middle"
          fontSize={10.5}
          fill="#5A6475"
          fontFamily="DM Sans, sans-serif"
        >
          Illuminance (lux)
        </text>
      </svg>
    </figure>
  );
};
