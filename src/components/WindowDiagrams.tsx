import React from 'react';
import { CLASSROOM_DATA } from '../data/classroomData';
import { fOfH, getExistingPerimeterM, limitingRayAngleDeg } from '../math/windowModel';

interface WallCompareProps {
  proposedHeightM?: number;
  proposedCentersM?: number[];
  proposedLabel?: string;
}

/**
 * Exact-scale side-by-side West Wall elevation: Panel A (existing) vs Panel B/C (proposed).
 */
export const WallCompareDiagram: React.FC<WallCompareProps> = ({
  proposedHeightM = 2.69,
  proposedCentersM = [1.345, 4.035, 6.725],
  proposedLabel = 'Panel B · Proposed',
}) => {
  const c = CLASSROOM_DATA;
  const proposedWidthM = c.singleWindowAreaM2 / proposedHeightM;
  const oldCenters = [1.655, 4.035, 6.415];

  const vbW = 760;
  const vbH = 290;
  const panelW = 328;
  const wallH = (panelW / c.widthM) * c.heightM; // exact scale
  const scale = panelW / c.widthM;
  const baseY = 58;

  const drawPanel = (
    ox: number,
    title: string,
    sub: string,
    wM: number,
    hM: number,
    centers: number[],
    isProposed: boolean
  ) => {
    const topM = c.sillHeightM + hM;
    const fill = isProposed ? '#B6D9DC' : '#CBD6E2';
    const stroke = isProposed ? '#14535E' : '#3C546E';
    return (
      <g>
        <text x={ox} y={24} fontSize={12.5} fontWeight={700} fill={isProposed ? '#1E4068' : '#181E29'} fontFamily="DM Sans, sans-serif">
          {title}
        </text>
        <text x={ox} y={41} fontSize={10.5} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
          {sub}
        </text>

        {/* Wall outline */}
        <rect x={ox} y={baseY} width={panelW} height={wallH} fill="#FAFBFD" stroke="#181E29" strokeWidth={1.6} />

        {/* Equal bay dividers on proposed */}
        {isProposed &&
          proposedLabel.includes('Panel B') &&
          [1, 2].map((idx) => (
            <line
              key={idx}
              x1={ox + (c.widthM / 3) * idx * scale}
              y1={baseY}
              x2={ox + (c.widthM / 3) * idx * scale}
              y2={baseY + wallH}
              stroke="#94A3B8"
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          ))}

        {/* Sill line */}
        <line
          x1={ox}
          y1={baseY + (c.heightM - c.sillHeightM) * scale}
          x2={ox + panelW}
          y2={baseY + (c.heightM - c.sillHeightM) * scale}
          stroke="#CBD1DC"
          strokeWidth={1}
          strokeDasharray="3 3"
        />

        {/* Windows */}
        {centers.map((cxM, idx) => {
          const xPx = ox + (cxM - wM / 2) * scale;
          const yPx = baseY + (c.heightM - topM) * scale;
          const wPx = wM * scale;
          const hPx = hM * scale;
          return (
            <g key={idx}>
              <rect x={xPx} y={yPx} width={wPx} height={hPx} fill={fill} stroke={stroke} strokeWidth={1.6} />
              {/* Top lintel cap accent on proposed */}
              {isProposed && (
                <rect x={xPx} y={yPx} width={wPx} height={5} fill="#C77B1B" />
              )}
              <line x1={xPx} y1={yPx + hPx / 2} x2={xPx + wPx} y2={yPx + hPx / 2} stroke={stroke} strokeWidth={0.7} strokeOpacity={0.5} />
            </g>
          );
        })}

        {/* Bottom label */}
        <text x={ox + panelW / 2} y={baseY + wallH + 18} textAnchor="middle" fontSize={10.5} fill="#181E29" fontWeight={600} fontFamily="IBM Plex Mono, monospace">
          Top edge at {topM.toFixed(2)} m · Clearance {(c.heightM - topM).toFixed(2)} m
        </text>
        <text x={ox + panelW / 2} y={baseY + wallH + 34} textAnchor="middle" fontSize={9.5} fill="#5A6475" fontFamily="DM Sans, sans-serif">
          {isProposed
            ? `Glass area: 8.349 m² (unchanged) · Sill 1.00 m`
            : `Assumed 1.05 m margins (fits 8.07 m span)`}
        </text>
      </g>
    );
  };

  return (
    <figure className="w-full" data-testid="wall-compare-diagram">
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block"
        role="img"
        aria-label="West wall elevation comparing Panel A existing windows against taller proposed windows with identical glass area"
      >
        {drawPanel(
          28,
          'Panel A · Existing (Baseline)',
          '3 × (1.210 × 2.300 m)  ·  P = 21.06 m',
          c.windowWidthM,
          c.windowHeightM,
          oldCenters,
          false
        )}
        {drawPanel(
          404,
          proposedLabel,
          `3 × (${proposedWidthM.toFixed(3)} × ${proposedHeightM.toFixed(2)} m)  ·  P = ${(6 * (proposedWidthM + proposedHeightM)).toFixed(2)} m`,
          proposedWidthM,
          proposedHeightM,
          proposedCentersM,
          true
        )}
      </svg>
    </figure>
  );
};

/**
 * Radiant strip geometry diagram (horizontal glass strip at height z above sill, ray r = sqrt(d^2+z^2)).
 */
export const RadiantStripDiagram: React.FC = () => {
  return (
    <figure className="w-full" data-testid="radiant-strip-diagram">
      <svg
        viewBox="0 0 680 230"
        className="w-full h-auto block"
        role="img"
        aria-label="Diagram of a thin horizontal glass strip at height z illuminating a horizontal desk sensor at distance d"
      >
        {/* Floor / Sill reference */}
        <line x1={76} y1={182} x2={610} y2={182} stroke="#CBD1DC" strokeWidth={1.5} strokeDasharray="5 4" />
        <text x={32} y={186} fontSize={10.5} fill="#5A6475" fontFamily="DM Sans, sans-serif">Sill (1.00 m)</text>

        {/* Window vertical opening */}
        <rect x={100} y={40} width={16} height={142} fill="#DCE8F4" stroke="#1E4068" strokeWidth={1.6} />
        <rect x={100} y={76} width={16} height={14} fill="#C77B1B" />
        <text x={126} y={70} fontSize={11} fontWeight={600} fill="#9E5E0E" fontFamily="DM Sans, sans-serif">
          Thin glass strip (width w, dz)
        </text>

        {/* Height z arrow */}
        <line x1={86} y1={83} x2={86} y2={182} stroke="#1E4068" strokeWidth={1.5} />
        <polygon points="86,83 82,91 90,91" fill="#1E4068" />
        <polygon points="86,182 82,174 90,174" fill="#1E4068" />
        <text x={76} y={136} textAnchor="end" fontSize={11.5} fontWeight={600} fill="#1E4068" fontFamily="IBM Plex Mono, monospace">
          z
        </text>

        {/* Height h bracket on left */}
        <line x1={54} y1={40} x2={54} y2={182} stroke="#5A6475" strokeWidth={1} />
        <line x1={48} y1={40} x2={60} y2={40} stroke="#5A6475" strokeWidth={1} />
        <line x1={48} y1={182} x2={60} y2={182} stroke="#5A6475" strokeWidth={1} />
        <text x={42} y={115} textAnchor="end" fontSize={10.5} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">h</text>

        {/* Ray */}
        <line x1={116} y1={83} x2={560} y2={182} stroke="#C77B1B" strokeWidth={2.4} />
        <text x={346} y={114} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#9E5E0E" fontFamily="IBM Plex Mono, monospace">
          r = √(d² + z²)
        </text>

        {/* Projection angle arc */}
        <text x={480} y={162} fontSize={9.8} fill="#5A6475" fontFamily="DM Sans, sans-serif">
          cos α = z / r  (desk)
        </text>
        <text x={132} y={102} fontSize={9.8} fill="#5A6475" fontFamily="DM Sans, sans-serif">
          cos β = d / r  (pane)
        </text>

        {/* Distance d label */}
        <text x={338} y={202} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#181E29" fontFamily="IBM Plex Mono, monospace">
          d = horizontal depth from window wall (5.90 m or 11.80 m)
        </text>

        {/* Horizontal desk sensor */}
        <circle cx={560} cy={182} r={6} fill="#181E29" />
        <line x1={536} y1={182} x2={584} y2={182} stroke="#181E29" strokeWidth={3} />
        <text x={560} y={150} textAnchor="middle" fontSize={11} fontWeight={600} fill="#181E29" fontFamily="DM Sans, sans-serif">
          Horizontal sensor
        </text>
      </svg>
    </figure>
  );
};

interface DerivativeCurveProps {
  activeHeightM?: number;
  maxHeightM?: number;
}

/**
 * Interactive normalized curve of f(h) / f(2.30) at rear wall (11.80 m) and midpoint (5.90 m).
 */
export const DerivativeCurveDiagram: React.FC<DerivativeCurveProps> = ({
  activeHeightM = 2.69,
  maxHeightM = 2.69,
}) => {
  const vbW = 660;
  const vbH = 270;
  const padL = 56;
  const padR = 26;
  const padT = 32;
  const padB = 50;
  const pw = vbW - padL - padR;
  const ph = vbH - padT - padB;

  const hMin = 1.5;
  const hMaxPlot = 3.0;
  const yMin = -35;
  const yMax = 30;

  const tx = (h: number) => padL + ((h - hMin) / (hMaxPlot - hMin)) * pw;
  const ty = (pct: number) => padT + ph - ((pct - yMin) / (yMax - yMin)) * ph;

  const buildPath = (d: number) => {
    const base = fOfH(d, 2.3);
    return Array.from({ length: 61 })
      .map((_, i) => {
        const h = hMin + (i / 60) * (maxHeightM - hMin);
        const pct = (fOfH(d, h) / base - 1) * 100;
        return `${i === 0 ? 'M' : 'L'} ${tx(h).toFixed(1)} ${ty(pct).toFixed(1)}`;
      })
      .join(' ');
  };

  const rearPct = (fOfH(11.8, activeHeightM) / fOfH(11.8, 2.3) - 1) * 100;
  const midPct = (fOfH(5.9, activeHeightM) / fOfH(5.9, 2.3) - 1) * 100;
  const optPct = (fOfH(11.8, maxHeightM) / fOfH(11.8, 2.3) - 1) * 100;

  return (
    <figure className="w-full" data-testid="derivative-curve-diagram">
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block"
        role="img"
        aria-label="Normalized daylight score change versus window height showing strictly rising curve up to ceiling limit"
      >
        {/* Infeasible ceiling zone */}
        <rect x={tx(maxHeightM)} y={padT} width={padL + pw - tx(maxHeightM)} height={ph} fill="rgba(180,35,24,0.06)" />
        <line x1={tx(maxHeightM)} y1={padT} x2={tx(maxHeightM)} y2={padT + ph} stroke="#B42318" strokeWidth={1.5} strokeDasharray="4 4" />
        <text x={Math.min(tx(maxHeightM) + 6, padL + pw - 96)} y={padT + 14} fontSize={9.5} fill="#B42318" fontWeight={600} fontFamily="DM Sans, sans-serif">
          h_max = {maxHeightM.toFixed(2)} m
        </text>

        {/* Horizontal grid */}
        {[-30, -15, 0, 15, 30].map((v) => (
          <g key={v}>
            <line x1={padL} y1={ty(v)} x2={padL + pw} y2={ty(v)} stroke={v === 0 ? '#94A3B8' : '#E2E5EC'} strokeWidth={v === 0 ? 1.2 : 1} strokeDasharray={v === 0 ? '4 4' : undefined} />
            <text x={padL - 8} y={ty(v) + 4} textAnchor="end" fontSize={10} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
              {v > 0 ? `+${v}%` : `${v}%`}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={padT + ph} stroke="#181E29" strokeWidth={1.4} />
        <line x1={padL} y1={padT + ph} x2={padL + pw} y2={padT + ph} stroke="#181E29" strokeWidth={1.4} />

        {/* Curves */}
        <path d={buildPath(5.9)} fill="none" stroke="#1E4068" strokeWidth={2.2} strokeDasharray="6 4" />
        <path d={buildPath(11.8)} fill="none" stroke="#C77B1B" strokeWidth={2.6} />

        {/* Baseline h = 2.30 marker */}
        <circle cx={tx(2.3)} cy={ty(0)} r={4} fill="#FFFFFF" stroke="#5A6475" strokeWidth={1.6} />
        <text x={tx(2.3)} y={ty(0) + 18} textAnchor="middle" fontSize={9.5} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
          Base 2.30 m
        </text>

        {/* Active slider marker on rear curve */}
        <circle cx={tx(activeHeightM)} cy={ty(rearPct)} r={6} fill="#C77B1B" stroke="#FFFFFF" strokeWidth={2} />
        <circle cx={tx(activeHeightM)} cy={ty(midPct)} r={4.5} fill="#1E4068" stroke="#FFFFFF" strokeWidth={1.6} />

        {/* Endpoint label (placed cleanly above/left to avoid crossing ceiling line) */}
        <text
          x={tx(activeHeightM) - 8}
          y={ty(rearPct) - 10}
          textAnchor="end"
          fontSize={10}
          fontWeight={600}
          fill="#9E5E0E"
          stroke="#FFFFFF"
          strokeWidth={4}
          paintOrder="stroke"
          fontFamily="IBM Plex Mono, monospace"
        >
          Rear {rearPct >= 0 ? `+${rearPct.toFixed(1)}%` : `${rearPct.toFixed(1)}%`}
        </text>

        {/* Legend inside open upper-left space */}
        <g transform={`translate(${padL + 12}, ${padT + 8})`}>
          <line x1={0} y1={6} x2={22} y2={6} stroke="#C77B1B" strokeWidth={2.6} />
          <text x={28} y={10} fontSize={10} fill="#181E29" fontFamily="DM Sans, sans-serif">Rear desk (11.80 m)</text>
          <line x1={0} y1={22} x2={22} y2={22} stroke="#1E4068" strokeWidth={2.2} strokeDasharray="5 3" />
          <text x={28} y={26} fontSize={10} fill="#181E29" fontFamily="DM Sans, sans-serif">Middle desk (5.90 m)</text>
        </g>

        {/* X ticks */}
        {[1.5, 1.8, 2.1, 2.4, 2.7, 3.0].map((h) => (
          <text key={h} x={tx(h)} y={padT + ph + 17} textAnchor="middle" fontSize={10} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
            {h.toFixed(1)} m
          </text>
        ))}
        <text x={padL + pw / 2} y={vbH - 10} textAnchor="middle" fontSize={10.5} fill="#181E29" fontFamily="DM Sans, sans-serif">
          Window height h (m) — width coupled by w = 2.783 / h · Opt endpoint: +{optPct.toFixed(1)}%
        </text>
      </svg>
    </figure>
  );
};

interface LimitingRayProps {
  proposedHeightM?: number;
}

/**
 * Limiting rays from top of West window to rear 1.00 m desk height across 11.80 m depth.
 */
export const LimitingRayDiagram: React.FC<LimitingRayProps> = ({ proposedHeightM = 2.69 }) => {
  const c = CLASSROOM_DATA;
  const vbW = 680;
  const vbH = 225;
  const xL = 70;
  const xR = 626;
  const yTop = 26;
  const yBot = 176;
  const yForH = (z: number) => yBot - ((z - 0.5) / 3.85) * (yBot - yTop);

  const ySill = yForH(1.0);
  const yBaseTop = yForH(c.topHeightM);
  const yPropTop = yForH(c.sillHeightM + proposedHeightM);
  const thetaBase = limitingRayAngleDeg(c.windowHeightM, c.lengthM);
  const thetaProp = limitingRayAngleDeg(proposedHeightM, c.lengthM);

  return (
    <figure className="w-full" data-testid="limiting-ray-diagram">
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block"
        role="img"
        aria-label="Cross section showing limiting daylight rays reaching the rear wall at 1.00 m desk height"
      >
        {/* Room box */}
        <rect x={xL} y={yTop} width={xR - xL} height={yBot - yTop} fill="#F7F8FA" stroke="#181E29" strokeWidth={1.5} />

        {/* Added angle wedge */}
        <polygon points={`${xL},${yBaseTop} ${xL},${yPropTop} ${xR},${ySill}`} fill="rgba(199,123,27,0.22)" />

        {/* Measurement height line */}
        <line x1={xL} y1={ySill} x2={xR} y2={ySill} stroke="#CBD1DC" strokeWidth={1.1} strokeDasharray="4 4" />

        {/* Existing ray */}
        <line x1={xL} y1={yBaseTop} x2={xR} y2={ySill} stroke="#1E4068" strokeWidth={2.2} />
        {/* Proposed ray */}
        <line x1={xL} y1={yPropTop} x2={xR} y2={ySill} stroke="#C77B1B" strokeWidth={2.4} />

        {/* Rear point */}
        <circle cx={xR} cy={ySill} r={5} fill="#181E29" />
        <text x={xR - 10} y={ySill + 16} textAnchor="end" fontSize={10} fill="#181E29" fontWeight={600} fontFamily="DM Sans, sans-serif">
          Rear desk (1.00 m)
        </text>

        {/* Left height labels */}
        <text x={xL - 8} y={yPropTop + 4} textAnchor="end" fontSize={10} fill="#9E5E0E" fontWeight={600} fontFamily="IBM Plex Mono, monospace">
          {(c.sillHeightM + proposedHeightM).toFixed(2)} m
        </text>
        <text x={xL - 8} y={yBaseTop + 6} textAnchor="end" fontSize={10} fill="#1E4068" fontWeight={600} fontFamily="IBM Plex Mono, monospace">
          3.30 m
        </text>
        <text x={xL - 8} y={ySill + 4} textAnchor="end" fontSize={10} fill="#5A6475" fontFamily="IBM Plex Mono, monospace">
          1.00 m
        </text>

        {/* Angle callout tags */}
        <text x={xL + 224} y={yPropTop + 22} fontSize={10.5} fill="#9E5E0E" fontWeight={600} stroke="#F7F8FA" strokeWidth={3} paintOrder="stroke" fontFamily="IBM Plex Mono, monospace">
          Proposed limit: {thetaProp.toFixed(2)}°
        </text>
        <text x={xL + 115} y={yBaseTop + 68} fontSize={10.5} fill="#1E4068" fontWeight={600} stroke="#F7F8FA" strokeWidth={3} paintOrder="stroke" fontFamily="IBM Plex Mono, monospace">
          Existing limit: {thetaBase.toFixed(2)}°
        </text>

        {/* Headers & depth span */}
        <text x={xL} y={18} fontSize={10.5} fontWeight={600} fill="#181E29" fontFamily="DM Sans, sans-serif">West windows</text>
        <text x={xR} y={18} textAnchor="end" fontSize={10.5} fontWeight={600} fill="#181E29" fontFamily="DM Sans, sans-serif">Opposite wall</text>

        <line x1={xL} y1={194} x2={xR} y2={194} stroke="#5A6475" strokeWidth={1.1} />
        <text x={(xL + xR) / 2} y={210} textAnchor="middle" fontSize={10.5} fill="#181E29" fontFamily="IBM Plex Mono, monospace">
          Classroom depth = 11.80 m  (tan θ = h / 11.80)
        </text>
      </svg>
    </figure>
  );
};

/**
 * Horizontal comparison bar chart for total aluminum frame perimeter inside the same model.
 */
export const FrameTradeoffBarDiagram: React.FC<{ activeHeightM?: number }> = ({ activeHeightM = 2.69 }) => {
  const baseP = getExistingPerimeterM(); // 21.06 m
  const activeW = CLASSROOM_DATA.singleWindowAreaM2 / activeHeightM;
  const activeP = 6 * (activeW + activeHeightM);
  const rows = [
    { label: 'Panel A · Existing (1.210 × 2.30 m)', p: baseP, color: '#5A6475' },
    { label: 'Check · 0.60 m clear (1.075 × 2.59 m)', p: 21.99, color: '#1E4068' },
    {
      label:
        Math.abs(activeHeightM - 2.69) < 0.01
          ? 'Panel B · Proposed (1.035 × 2.69 m)'
          : `Active design (${activeW.toFixed(3)} × ${activeHeightM.toFixed(2)} m)`,
      p: activeP,
      color: '#C77B1B',
    },
  ];
  const maxP = 26;

  return (
    <div className="space-y-3" data-testid="frame-tradeoff-diagram">
      {rows.map((r) => {
        const diff = r.p - baseP;
        const pct = (diff / baseP) * 100;
        return (
          <div key={r.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="font-medium text-[#181E29]">{r.label}</span>
              <span className="font-mono font-semibold text-[#181E29] tabular-nums shrink-0">
                {r.p.toFixed(2)} m{' '}
                {Math.abs(diff) >= 0.01 ? (
                  <span className={diff > 0 ? 'text-[#9E5E0E]' : 'text-[#1E6B4F]'}>
                    ({diff > 0 ? '+' : ''}{pct.toFixed(1)}%)
                  </span>
                ) : (
                  <span className="text-[#5A6475]">(base)</span>
                )}
              </span>
            </div>
            <div className="h-5 bg-[#EDF2F8] rounded overflow-hidden">
              <div
                className="h-full rounded transition-all duration-200"
                style={{ width: `${Math.min(100, (r.p / maxP) * 100)}%`, backgroundColor: r.color }}
              />
            </div>
          </div>
        );
      })}
      <p className="text-[11px] text-[#5A6475] pt-1">
        Same glass area (8.349 m²) in every bar — perimeter measures total frame metal and sealant edge: 3 × 2(w + h).
      </p>
    </div>
  );
};

/**
 * 4-step workflow diagram matching SIT Outline Section VI and unified single model.
 */
export const MethodologyFlowDiagram: React.FC = () => {
  const steps = [
    { num: '01', title: 'Measure Real Room', body: '11.80 × 8.07 × 4.19 m room, 3 West panes, 2:18 & 5:48 PM lux surveys.' },
    { num: '02', title: 'Check Data Honestly', body: 'Flag 8.17 vs 8.07 m tape sum, phone sensor limits & separate photos.' },
    { num: '03', title: 'Unified Strip Model', body: 'Hold a = 2.783 m² fixed (w = a/h). Apply Quotient Rule to f(h).' },
    { num: '04', title: 'Compare & Verify', body: 'Panel B (equal bays), frame perimeter (+6.1%), 1:20 scale test.' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" data-testid="methodology-flow-diagram">
      {steps.map((s) => (
        <div key={s.num} className="bg-white border border-[#E2E5EC] rounded-xl p-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-[#C77B1B]">{s.num}</span>
            <span className="h-1 flex-1 ml-2.5 rounded bg-[#EDF2F8]" />
          </div>
          <h4 className="text-sm font-semibold text-[#181E29]">{s.title}</h4>
          <p className="text-xs text-[#5A6475] leading-relaxed">{s.body}</p>
        </div>
      ))}
    </div>
  );
};
