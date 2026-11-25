import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MockupShell, PanelHeader, MiniLabel, clock, smoothPath, toneFor, toneText, toneVar, SHIFT_START } from './shared';

/*
 * Marketing mockup of the OEE panel (replaces /panel-oee.png).
 * Availability × Performance × Quality = Overall, computed per reading.
 * Hover (or arrow keys) on any trend shows that moment across all four rows.
 */

const STEP = 20; // minutes between readings

const availability = [100, 100, 100, 100, 96, 92, 100, 100, 100, 100, 100, 94, 90, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100];
const performance = [62, 64, 66, 68, 67, 63, 60, 64, 66, 67, 68, 68, 66, 65, 66, 68, 69, 68, 67, 68, 68, 69, 68, 68, 68];
const quality = [92, 95, 96, 97, 97, 97, 97, 98, 97, 97, 97, 97, 97, 96, 97, 97, 97, 98, 97, 97, 97, 97, 97, 97, 97];
const overall = availability.map((a, i) => Math.round((a * performance[i] * quality[i]) / 10000));

const N = overall.length;
const avg = (xs: number[]) => Math.round(xs.reduce((s, v) => s + v, 0) / xs.length);

const rows = [
  { name: 'Overall', data: overall, main: true },
  { name: 'Availability', data: availability },
  { name: 'Performance', data: performance },
  { name: 'Quality', data: quality },
];

// OEE colour bands: world-class ≥ 85 %, acceptable ≥ 60 %.
const tone = (v: number) => toneFor(v, 85, 60);

function MiniRing({ value }: { value: number }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 md:w-9 md:h-9 flex-shrink-0 -rotate-90" aria-hidden>
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--color-line)" strokeWidth="4" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke={toneVar[tone(value)]}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${(c * value) / 100} ${c}`}
        className="transition-[stroke-dasharray] duration-200"
      />
    </svg>
  );
}

const SW = 200;
const SH = 40;

function Sparkline({
  data,
  hover,
  onHover,
}: {
  data: number[];
  hover: number | null;
  onHover: (i: number | null) => void;
}) {
  const lo = Math.min(...data) - 4;
  const hi = 100;
  const px = (i: number) => (i / (N - 1)) * SW;
  const py = (v: number) => 4 + (1 - (v - lo) / (hi - lo)) * (SH - 8);
  const d = smoothPath(data.map((v, i) => [px(i), py(v)]));
  const shown = hover ?? N - 1;

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (N - 1));
    onHover(Math.max(0, Math.min(N - 1, i)));
  };

  return (
    <div
      className="relative flex-1 min-w-0 h-9 cursor-crosshair touch-pan-y"
      onPointerMove={pick}
      onPointerDown={pick}
      onPointerLeave={() => onHover(null)}
    >
      <svg viewBox={`0 0 ${SW} ${SH}`} preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden>
        <path d={d} fill="none" stroke={toneVar[tone(data[N - 1])]} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        {hover !== null && (
          <line x1={px(hover)} x2={px(hover)} y1="-6" y2={SH + 6} stroke="var(--color-ink-3)" strokeOpacity="0.5" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {/* Point drawn in HTML so it stays round despite the stretched SVG */}
      <span
        className="absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-canvas border-2 pointer-events-none"
        style={{ left: `${(shown / (N - 1)) * 100}%`, top: `${(py(data[shown]) / SH) * 100}%`, borderColor: toneVar[tone(data[shown])] }}
      />
    </div>
  );
}

export default function OeeMockup() {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? N - 1;

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const d = e.key === 'ArrowRight' ? 1 : -1;
    setHover((h) => Math.max(0, Math.min(N - 1, (h ?? N - 1) + d)));
  }

  return (
    <MockupShell>
      <PanelHeader title="OEE" subtitle="Press line" />

      <div
        tabIndex={0}
        role="group"
        aria-label="OEE over the shift. Use the left and right arrow keys to inspect readings."
        onKeyDown={onKeyDown}
        onBlur={() => setHover(null)}
        className="flex-1 min-h-0 flex flex-col justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
      >
        {/* Column headings */}
        <div className="flex items-center gap-3 md:gap-4 pb-2">
          <span className="hidden sm:block w-9 flex-shrink-0" />
          <span className="w-24 md:w-28 flex-shrink-0" />
          <MiniLabel className="w-16 flex-shrink-0">{hover === null ? 'Current' : clock(SHIFT_START + hover * STEP)}</MiniLabel>
          <MiniLabel className="hidden sm:block w-16 flex-shrink-0">Average</MiniLabel>
          <MiniLabel className="flex-1 min-w-0 text-right">6 AM – 2 PM</MiniLabel>
        </div>

        {rows.map((row) => {
          const v = row.data[shown];
          const a = avg(row.data);
          return (
            <div
              key={row.name}
              className={`flex items-center gap-3 md:gap-4 py-2 ${row.main ? 'border-b border-line pb-3 mb-1' : ''}`}
            >
              <span className="hidden sm:block">
                <MiniRing value={v} />
              </span>
              <span className={`w-24 md:w-28 flex-shrink-0 text-sm ${row.main ? 'font-semibold text-ink' : 'text-ink-2'}`}>{row.name}</span>
              <span className={`w-16 flex-shrink-0 tabular-nums font-semibold ${row.main ? 'text-lg md:text-xl' : 'text-base'} ${toneText[tone(v)]}`}>
                {v}%
              </span>
              <span className={`hidden sm:block w-16 flex-shrink-0 tabular-nums font-semibold text-base ${toneText[tone(a)]}`}>{a}%</span>
              <Sparkline data={row.data} hover={hover} onHover={setHover} />
            </div>
          );
        })}
      </div>
    </MockupShell>
  );
}
