import { useState } from 'react';
import { MockupShell, PanelHeader, ChartTooltip, ShiftAxis, clock, duration, SHIFT_START, SHIFT_LEN } from './shared';

/*
 * Marketing mockup of the Downtime panel (replaces /panel-downtime.png).
 * Every stop on the shift timeline rolls up into the category totals and
 * "parts missed" (stop time ÷ target cycle time).
 * Hover a category to highlight its stops; hover a stop for its time, length and parts missed.
 */

const TARGET_CYCLE_S = 96;

type Category = 'idle' | 'major' | 'shift' | 'minor';

const categories: Record<Category, { label: string; bar: string; dot: string }> = {
  idle: { label: 'Idle', bar: 'bg-accent', dot: 'bg-accent' },
  major: { label: 'Major stop', bar: 'bg-fault', dot: 'bg-fault' },
  shift: { label: 'Shift change', bar: 'bg-ink-3', dot: 'bg-ink-3' },
  minor: { label: 'Minor stop', bar: 'bg-idle', dot: 'bg-idle' },
};

// start = minutes after 6:00 AM. Stops are categorised automatically, including shift changes.
const stops: { cat: Category; start: number; len: number }[] = [
  { cat: 'shift', start: 0, len: 6 },
  { cat: 'minor', start: 100, len: 1 },
  { cat: 'major', start: 185, len: 7 },
  { cat: 'minor', start: 255, len: 1 },
  { cat: 'idle', start: 330, len: 8 },
  { cat: 'idle', start: 360, len: 13 },
  { cat: 'major', start: 410, len: 5 },
  { cat: 'minor', start: 440, len: 1 },
];

const partsFor = (min: number) => Math.round((min * 60) / TARGET_CYCLE_S);
const totalMin = stops.reduce((s, x) => s + x.len, 0);
const byCat = (Object.keys(categories) as Category[]).map((cat) => {
  const min = stops.filter((s) => s.cat === cat).reduce((s, x) => s + x.len, 0);
  return { cat, min, parts: partsFor(min) };
});

export default function DowntimeMockup() {
  const [activeCat, setActiveCat] = useState<Category | null>(null);
  const [hoverStop, setHoverStop] = useState<number | null>(null);
  const focusCat = hoverStop !== null ? stops[hoverStop].cat : activeCat;

  return (
    <MockupShell>
      <PanelHeader title="Downtime" subtitle="Press 3 · Today" />

      {/* Totals */}
      <div className="flex items-end justify-between gap-4 pb-2.5 border-b border-line">
        <div>
          <p className="text-3xl font-semibold tabular-nums text-ink">{duration(totalMin)}</p>
          <p className="text-xs text-ink-3">total downtime</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-semibold tabular-nums text-fault">~{partsFor(totalMin)}</p>
          <p className="text-xs text-ink-3">parts missed</p>
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-0.5" onPointerLeave={() => setActiveCat(null)}>
        {byCat.map(({ cat, min, parts }) => {
          const dim = focusCat !== null && focusCat !== cat;
          return (
            <button
              key={cat}
              type="button"
              onPointerEnter={() => setActiveCat(cat)}
              onFocus={() => setActiveCat(cat)}
              onBlur={() => setActiveCat(null)}
              className={`w-full text-left rounded-md px-1.5 py-0.5 -mx-1.5 transition-opacity cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${dim ? 'opacity-40' : ''}`}
            >
              <span className="flex items-center justify-between text-sm">
                <span className="text-ink-2">{categories[cat].label}</span>
                <span className="tabular-nums">
                  <span className="text-fault">~{parts} parts</span>
                  <span className="ml-3 text-ink-3">{duration(min)}</span>
                </span>
              </span>
              <span className="mt-1 block h-1.5 rounded-full bg-line overflow-hidden">
                <span className={`block h-full rounded-full ${categories[cat].bar}`} style={{ width: `${(min / totalMin) * 100}%` }} />
              </span>
            </button>
          );
        })}
      </div>

      {/* Shift timeline (hidden on the smallest screens to keep the panel readable) */}
      <div className="hidden sm:block mt-auto">
        <p className="text-[11px] uppercase tracking-wider text-ink-3 mb-1.5">Stops this shift</p>
        <div className="relative h-6 rounded-md bg-surface border border-line" onPointerLeave={() => setHoverStop(null)}>
          {stops.map((s, i) => {
            const dim = focusCat !== null && focusCat !== s.cat;
            return (
              <button
                key={i}
                type="button"
                aria-label={`${categories[s.cat].label} at ${clock(SHIFT_START + s.start)}, ${duration(s.len)}`}
                onPointerEnter={() => setHoverStop(i)}
                onFocus={() => setHoverStop(i)}
                onBlur={() => setHoverStop(null)}
                className={`absolute inset-y-0.5 rounded-sm cursor-default transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${categories[s.cat].bar} ${dim ? 'opacity-20' : ''}`}
                style={{ left: `${(s.start / SHIFT_LEN) * 100}%`, width: `max(4px, ${(s.len / SHIFT_LEN) * 100}%)` }}
              />
            );
          })}
          {hoverStop !== null && (
            <ChartTooltip leftPct={((stops[hoverStop].start + stops[hoverStop].len / 2) / SHIFT_LEN) * 100}>
              <p className="text-[11px] text-ink-3 tabular-nums">
                {clock(SHIFT_START + stops[hoverStop].start)} · {duration(stops[hoverStop].len)}
              </p>
              <p className="text-sm font-semibold text-ink">{categories[stops[hoverStop].cat].label}</p>
              <p className="text-xs text-ink-3">~{partsFor(stops[hoverStop].len)} parts missed</p>
            </ChartTooltip>
          )}
        </div>
        <ShiftAxis className="mt-1" />
      </div>
    </MockupShell>
  );
}
