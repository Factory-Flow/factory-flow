import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MockupShell, PanelHeader, StatTile, Segmented, RingGauge, ChartTooltip } from './shared';

/*
 * Marketing mockup of the Cycle Time panel (replaces /panel-cycle-time.png).
 * Coded so it stays crisp at any size and its numbers tell one consistent story:
 * a CNC with a 42 s expected cycle that drifts slow mid-shift, then recovers.
 * Trend / Distribution toggle: the distribution view folds in the Cycle Time
 * Distribution card (histogram by running / minor stop / major stop).
 */

const TARGET = 42; // s
const WARN = 48; // s — above this the line turns orange
const SCALE_MAX = 60; // s — top of the ring gauge

// Cycle times across a shift (one point every 20 min, 6 AM → 2 PM).
const samples = [
  44, 43, 45, 44, 43, 44, 46, 45, 47, 51, 55, 53, 49, 46, 44, 43, 44, 45, 43, 42, 44, 43, 45, 44, 44,
];

const current = samples[samples.length - 1];
const avg = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
const min = Math.min(...samples);
const max = Math.max(...samples);

// Chart geometry (viewBox units; the SVG scales uniformly, so nothing distorts).
const W = 600;
const H = 150;
const PAD_T = 10;
const PAD_B = 26;
const Y_MIN = 36;
const Y_MAX = 58;
const x = (i: number) => (i / (samples.length - 1)) * W;
const y = (v: number) => PAD_T + (1 - (v - Y_MIN) / (Y_MAX - Y_MIN)) * (H - PAD_T - PAD_B);

/** Smooth line through the points (Catmull-Rom → cubic Bézier). */
function smoothPath(values: number[]) {
  const pts = values.map((v, i) => [x(i), y(v)] as const);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

const line = smoothPath(samples);
const area = `${line} L${W},${H - PAD_B} L0,${H - PAD_B} Z`;
const GREEN = 'var(--color-run)';
const ORANGE = 'var(--color-idle)';

/** 6:00 AM + 20 min per sample, in 12-hour time. */
function timeAt(i: number) {
  const m = 6 * 60 + i * 20;
  const h24 = Math.floor(m / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

const pctOver = Math.round(((avg - TARGET) / TARGET) * 100);

/* ---- Distribution ------------------------------------------------------ */

type Zone = 'run' | 'minor' | 'major';
const zones: Record<Zone, { label: string; bg: string; bar: string; text: string }> = {
  run: { label: 'Running', bg: 'bg-run/[0.06]', bar: 'bg-run', text: 'text-run' },
  minor: { label: 'Minor stop', bg: 'bg-idle/[0.07]', bar: 'bg-idle', text: 'text-idle' },
  major: { label: 'Major stop', bg: 'bg-fault/[0.07]', bar: 'bg-fault', text: 'text-fault' },
};

// Every cycle this shift, bucketed. Cycles that include a stop land in the stop zones.
const bins: { label: string; n: number; zone: Zone }[] = [
  { label: '36–40s', n: 18, zone: 'run' },
  { label: '40–44s', n: 142, zone: 'run' },
  { label: '44–48s', n: 96, zone: 'run' },
  { label: '48–52s', n: 38, zone: 'run' },
  { label: '52–56s', n: 17, zone: 'run' },
  { label: '56–60s', n: 9, zone: 'run' },
  { label: '1–2m', n: 5, zone: 'minor' },
  { label: '2–3m', n: 2, zone: 'minor' },
  { label: '3m+', n: 2, zone: 'major' },
];
const binMax = Math.max(...bins.map((b) => b.n));
const cycles = bins.reduce((s, b) => s + b.n, 0);

function Distribution() {
  const [hover, setHover] = useState<number | null>(null);
  const zoneSpans = (Object.keys(zones) as Zone[])
    .map((z) => ({ z, first: bins.findIndex((b) => b.zone === z), count: bins.filter((b) => b.zone === z).length }))
    .filter((s) => s.count > 0);

  return (
    <>
      <div className="relative flex-1 min-h-0 flex flex-col" onPointerLeave={() => setHover(null)}>
        {/* Zone bands */}
        <div className="absolute inset-x-0 top-0 bottom-5 flex pointer-events-none">
          {zoneSpans.map(({ z, count }) => (
            <div key={z} className={`${zones[z].bg} border-l border-canvas first:border-l-0`} style={{ width: `${(count / bins.length) * 100}%` }}>
              <span className={`block px-1.5 pt-1 text-[11px] font-medium ${zones[z].text}`}>{zones[z].label}</span>
            </div>
          ))}
        </div>

        <div className="relative h-36 sm:h-auto sm:flex-1 min-h-0 flex items-end gap-1 sm:gap-1.5 px-1 pt-6">
          {bins.map((b, i) => (
            <button
              key={b.label}
              type="button"
              aria-label={`${b.label}: ${b.n} cycles`}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="relative flex-1 h-full flex items-end cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-t-sm"
            >
              <span
                className={`w-full rounded-t-sm transition-opacity ${zones[b.zone].bar} ${hover !== null && hover !== i ? 'opacity-35' : 'opacity-85'}`}
                style={{ height: `max(3px, ${(b.n / binMax) * 100}%)` }}
              />
            </button>
          ))}
          {hover !== null && (
            <ChartTooltip leftPct={((hover + 0.5) / bins.length) * 100} top={`${(1 - bins[hover].n / binMax) * 100}%`}>
              <p className="text-[11px] text-ink-3">{bins[hover].label}</p>
              <p className="text-sm font-semibold text-ink tabular-nums">
                {bins[hover].n} cycles <span className="text-xs font-normal text-ink-3">· {Math.round((bins[hover].n / cycles) * 100)}%</span>
              </p>
            </ChartTooltip>
          )}
        </div>
        <div className="flex gap-1 sm:gap-1.5 px-1 mt-1.5 h-3.5">
          {bins.map((b) => (
            <span key={b.label} className="flex-1 text-center text-[10px] sm:text-[11px] text-ink-3 tabular-nums whitespace-nowrap">
              {b.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <StatTile label="Median" value="44s" sub="+5% vs expected" />
        <StatTile label="Best 10%" value="40s" />
        <StatTile label="Slowest 10%" value="52s" className="hidden sm:block" />
        <StatTile label="Consistency" value="Steady" tone="text-run" sub="±9%" className="hidden sm:block" />
      </div>
    </>
  );
}

/* ---- Trend ------------------------------------------------------------- */

function Trend() {
  const ticks = ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM'];
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [tip, setTip] = useState<{ left: number; top: number; width: number } | null>(null);

  // Position the HTML tooltip over the hovered point (the SVG may be letterboxed, so use its CTM).
  useLayoutEffect(() => {
    const svg = svgRef.current;
    const wrap = wrapRef.current;
    if (hover === null || !svg || !wrap) {
      setTip(null);
      return;
    }
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = x(hover);
    pt.y = y(samples[hover]);
    const p = pt.matrixTransform(ctm);
    const r = wrap.getBoundingClientRect();
    setTip({ left: p.x - r.left, top: p.y - r.top, width: r.width });
  }, [hover]);

  function indexFromPointer(e: PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const local = pt.matrixTransform(ctm.inverse());
    const i = Math.round((local.x / W) * (samples.length - 1));
    return Math.max(0, Math.min(samples.length - 1, i));
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const d = e.key === 'ArrowRight' ? 1 : -1;
    setHover((h) => Math.max(0, Math.min(samples.length - 1, (h ?? samples.length - 1) + d)));
  }

  const shown = hover ?? samples.length - 1;
  const value = samples[shown];
  const delta = value - TARGET;
  const hot = value > WARN;

  // Keep the tooltip inside the panel near the edges.
  const tipAlign = !tip ? '' : tip.left < 80 ? 'translate-x-0' : tip.left > tip.width - 80 ? '-translate-x-full' : '-translate-x-1/2';

  return (
    <>
      {/* Ring + tiles */}
      <div className="flex items-center gap-3 md:gap-4">
        <RingGauge frac={value / SCALE_MAX} color={hot ? ORANGE : GREEN} className="hidden sm:block w-[72px] h-[72px] md:w-20 md:h-20">
          <span className={`text-lg md:text-xl font-semibold tabular-nums ${hot ? 'text-idle' : 'text-run'}`}>{value}s</span>
          <span className="mt-0.5 text-[10px] text-ink-3">{hover === null ? 'now' : timeAt(hover)}</span>
        </RingGauge>
        <div className="flex-1 grid grid-cols-3 gap-2">
          <StatTile label="Average" value={`${avg}s`} tone={avg > WARN ? 'text-idle' : 'text-run'} sub="this shift" />
          <StatTile label="Expected" value={`${TARGET}s`} sub={`avg +${pctOver}%`} />
          <StatTile label="Range" value={`${min}–${max}s`} tone="text-idle" sub="fastest–slowest" />
        </div>
      </div>

      {/* Trend — hover, drag, or focus + arrow keys to inspect readings */}
      <div
        ref={wrapRef}
        tabIndex={0}
        role="group"
        aria-label="Cycle time over the shift. Use the left and right arrow keys to inspect readings."
        onKeyDown={onKeyDown}
        onBlur={() => setHover(null)}
        className="relative flex-1 min-h-0 flex items-end rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto max-h-full overflow-visible cursor-crosshair touch-pan-y"
          aria-hidden
          onPointerMove={(e) => setHover(indexFromPointer(e))}
          onPointerDown={(e) => setHover(indexFromPointer(e))}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="ct-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={GREEN} stopOpacity="0.14" />
              <stop offset="100%" stopColor={GREEN} stopOpacity="0" />
            </linearGradient>
            <clipPath id="ct-below-warn">
              <rect x="0" y={y(WARN)} width={W} height={H} />
            </clipPath>
            <clipPath id="ct-above-warn">
              <rect x="0" y="0" width={W} height={y(WARN)} />
            </clipPath>
          </defs>

          {/* Hit area so the whole chart responds, not just the line */}
          <rect x="0" y="0" width={W} height={H} fill="transparent" />

          {/* Baseline */}
          <line x1="0" x2={W} y1={H - PAD_B} y2={H - PAD_B} stroke="var(--color-line)" />

          {/* Area + line (green under the warning level, orange above it) */}
          <path d={area} fill="url(#ct-fill)" />
          <path d={line} fill="none" stroke={GREEN} strokeWidth="2.5" strokeLinecap="round" clipPath="url(#ct-below-warn)" />
          <path d={line} fill="none" stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round" clipPath="url(#ct-above-warn)" />

          {/* Target */}
          <line x1="0" x2={W} y1={y(TARGET)} y2={y(TARGET)} stroke="var(--color-ink-3)" strokeWidth="1.5" strokeDasharray="5 5" />
          <text x={W} y={y(TARGET) + 14} textAnchor="end" fontSize="11" fill="var(--color-ink-3)">
            Expected {TARGET}s
          </text>

          {hover === null ? (
            <>
              {/* Peak marker */}
              <circle cx={x(10)} cy={y(samples[10])} r="4" fill={ORANGE} />
              {/* Current point */}
              <circle cx={x(samples.length - 1)} cy={y(current)} r="4" fill="var(--color-canvas)" stroke={GREEN} strokeWidth="2" />
            </>
          ) : (
            <>
              {/* Crosshair + hovered point */}
              <line x1={x(hover)} x2={x(hover)} y1={PAD_T - 4} y2={H - PAD_B} stroke="var(--color-ink-3)" strokeOpacity="0.5" strokeDasharray="3 3" />
              <circle cx={x(hover)} cy={y(value)} r="5" fill="var(--color-canvas)" stroke={hot ? ORANGE : GREEN} strokeWidth="2.5" />
            </>
          )}

          {/* Time axis */}
          {ticks.map((t, i) => (
            <text
              key={t}
              x={(i / (ticks.length - 1)) * W}
              y={H - 6}
              textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}
              fontSize="11"
              fill="var(--color-ink-3)"
            >
              {t}
            </text>
          ))}
        </svg>

        {/* Tooltip */}
        {hover !== null && tip && (
          <div
            aria-live="polite"
            className={`pointer-events-none absolute z-10 -translate-y-full -mt-3 rounded-lg border border-line bg-canvas px-3 py-2 shadow-lg whitespace-nowrap ${tipAlign}`}
            style={{ left: tip.left, top: tip.top - 10 }}
          >
            <p className="text-[11px] text-ink-3 tabular-nums">{timeAt(hover)}</p>
            <p className="text-sm font-semibold text-ink tabular-nums">
              {value}s{' '}
              <span className={`text-xs font-medium ${delta > 0 ? (hot ? 'text-idle' : 'text-ink-3') : 'text-run'}`}>
                {delta === 0 ? 'as expected' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)}s vs expected`}
              </span>
            </p>
          </div>
        )}
      </div>
    </>
  );
}

export default function CycleTimeMockup() {
  const [view, setView] = useState<'trend' | 'dist'>('trend');
  return (
    <MockupShell>
      <PanelHeader
        title="Cycle Time"
        subtitle="CNC-01"
        right={
          <Segmented
            label="Cycle time view"
            value={view}
            onChange={setView}
            options={[
              { id: 'trend', label: 'Trend' },
              { id: 'dist', label: 'Distribution' },
            ]}
          />
        }
      />
      {view === 'trend' ? <Trend /> : <Distribution />}
    </MockupShell>
  );
}
