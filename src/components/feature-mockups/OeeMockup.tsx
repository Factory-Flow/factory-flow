import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MockupShell, PanelHeader, StatTile, RingGauge, ShiftAxis, clock, smoothPath, toneFor, toneText, toneVar, SHIFT_START } from './shared';

/*
 * Marketing mockup of the OEE panel (replaces /panel-oee.png).
 * Availability × Performance × Quality = OEE, computed per reading.
 * Hover (or arrow keys) on the chart shows that moment in the ring and tiles.
 */

const STEP = 20; // minutes between readings

const availability = [100, 100, 100, 100, 96, 92, 100, 100, 100, 100, 100, 94, 90, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100];
const performance = [62, 64, 66, 68, 67, 63, 60, 64, 66, 67, 68, 68, 66, 65, 66, 68, 69, 68, 67, 68, 68, 69, 68, 68, 68];
const quality = [92, 95, 96, 97, 97, 97, 97, 98, 97, 97, 97, 97, 97, 96, 97, 97, 97, 98, 97, 97, 97, 97, 97, 97, 97];
const overall = availability.map((a, i) => Math.round((a * performance[i] * quality[i]) / 10000));

const N = overall.length;
const avg = (xs: number[]) => Math.round(xs.reduce((s, v) => s + v, 0) / xs.length);

// OEE colour bands: world-class ≥ 85 %, acceptable ≥ 60 %.
const WORLD_CLASS = 85;
const MINIMUM = 60;
const tone = (v: number) => toneFor(v, WORLD_CLASS, MINIMUM);

const parts = [
  { name: 'Availability', data: availability, dash: '' },
  { name: 'Performance', data: performance, dash: '4 3' },
  { name: 'Quality', data: quality, dash: '1.5 2.5' },
];

// Chart geometry — the SVG scales uniformly.
const W = 600;
const H = 150;
const PAD = 6;
const px = (i: number) => (i / (N - 1)) * W;
const py = (v: number) => PAD + (1 - v / 100) * (H - PAD * 2);
const overallPath = smoothPath(overall.map((v, i) => [px(i), py(v)]));

function LegendLine({ dash }: { dash: string }) {
  return (
    <svg width="14" height="4" aria-hidden className="flex-shrink-0">
      <line x1="0" x2="14" y1="2" y2="2" stroke="var(--color-ink-3)" strokeWidth="2" strokeDasharray={dash || undefined} />
    </svg>
  );
}

export default function OeeMockup() {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const shown = hover ?? N - 1;
  const v = overall[shown];

  function pick(e: PointerEvent<SVGSVGElement>) {
    // Use the CTM: the SVG may be letterboxed when the panel is short.
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const i = Math.round((pt.matrixTransform(ctm.inverse()).x / W) * (N - 1));
    setHover(Math.max(0, Math.min(N - 1, i)));
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const d = e.key === 'ArrowRight' ? 1 : -1;
    setHover((h) => Math.max(0, Math.min(N - 1, (h ?? N - 1) + d)));
  }

  return (
    <MockupShell>
      <PanelHeader title="OEE" subtitle={hover === null ? 'Press line' : `Press line · ${clock(SHIFT_START + hover * STEP)}`} />

      {/* Ring + A / P / Q tiles */}
      <div className="flex items-center gap-3 md:gap-4">
        <RingGauge frac={v / 100} color={toneVar[tone(v)]} className="hidden sm:block w-[72px] h-[72px] md:w-20 md:h-20">
          <span className={`text-lg md:text-xl font-semibold tabular-nums ${toneText[tone(v)]}`}>{v}%</span>
          <span className="mt-0.5 text-[10px] text-ink-3 tabular-nums">avg {avg(overall)}%</span>
        </RingGauge>
        <div className="flex-1 grid grid-cols-3 gap-2">
          {parts.map((p) => {
            const pv = p.data[shown];
            return (
              <StatTile
                key={p.name}
                label={p.name}
                marker={<LegendLine dash={p.dash} />}
                value={`${pv}%`}
                tone={toneText[tone(pv)]}
                sub={`avg ${avg(p.data)}%`}
              />
            );
          })}
        </div>
      </div>

      {/* Trend */}
      <div
        tabIndex={0}
        role="group"
        aria-label="OEE over the shift. Use the left and right arrow keys to inspect readings."
        onKeyDown={onKeyDown}
        onBlur={() => setHover(null)}
        className="relative flex-1 min-h-0 flex flex-col justify-end rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto max-h-full overflow-visible cursor-crosshair touch-pan-y"
          aria-hidden
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setHover(null)}
        >
          <rect x="0" y="0" width={W} height={H} fill="transparent" />
          <line x1="0" x2={W} y1={py(0)} y2={py(0)} stroke="var(--color-line)" />

          {/* Thresholds */}
          <line x1="0" x2={W} y1={py(WORLD_CLASS)} y2={py(WORLD_CLASS)} stroke="var(--color-run)" strokeOpacity="0.6" strokeDasharray="5 5" />
          <line x1="0" x2={W} y1={py(MINIMUM)} y2={py(MINIMUM)} stroke="var(--color-fault)" strokeOpacity="0.5" strokeDasharray="5 5" />

          {/* Components (quiet) + OEE */}
          {parts.map((p) => (
            <path
              key={p.name}
              d={smoothPath(p.data.map((d, i) => [px(i), py(d)]))}
              fill="none"
              stroke="var(--color-ink-3)"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray={p.dash || undefined}
            />
          ))}
          <path d={overallPath} fill="none" stroke={toneVar[tone(avg(overall))]} strokeWidth="2.5" strokeLinecap="round" />

          {hover !== null && (
            <line x1={px(hover)} x2={px(hover)} y1={0} y2={py(0)} stroke="var(--color-ink-3)" strokeOpacity="0.5" strokeDasharray="3 3" />
          )}
          <circle cx={px(shown)} cy={py(v)} r="4.5" fill="var(--color-canvas)" stroke={toneVar[tone(v)]} strokeWidth="2.5" />
        </svg>
        <ShiftAxis className="mt-1.5" />
      </div>
    </MockupShell>
  );
}
