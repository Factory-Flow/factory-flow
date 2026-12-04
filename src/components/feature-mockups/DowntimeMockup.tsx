import { useState } from 'react';
import { MockupShell, PanelHeader, StatTile, ShiftAxis, clock, duration, SHIFT_START, SHIFT_LEN } from './shared';

/*
 * Marketing mockup of the Downtime panel (replaces /panel-downtime.png).
 * Every stop on the shift timeline rolls up into the category totals and
 * "parts missed" (stop time ÷ target cycle time).
 * Hover a category to highlight its stops; hover a stop for its time, length and parts missed.
 */

const TARGET_CYCLE_S = 96;

type Category = 'minor' | 'major' | 'shift';

const categories: Record<Category, { label: string; bar: string }> = {
  minor: { label: 'Minor stop', bar: 'bg-idle' },
  major: { label: 'Major stop', bar: 'bg-fault' },
  shift: { label: 'Shift change', bar: 'bg-ink-3' },
};

// start = minutes after 6:00 AM. Stops are categorised automatically, including shift changes.
const stops: { cat: Category; start: number; len: number }[] = [
  { cat: 'shift', start: 0, len: 6 },
  { cat: 'minor', start: 100, len: 3 },
  { cat: 'major', start: 185, len: 14 },
  { cat: 'minor', start: 255, len: 2 },
  { cat: 'minor', start: 318, len: 4 },
  { cat: 'minor', start: 362, len: 3 },
  { cat: 'major', start: 410, len: 9 },
  { cat: 'minor', start: 448, len: 2 },
];

// Same chrome as the Showcase product frame — this tab draws its own cards.
const card = 'rounded-2xl border border-line-strong bg-canvas shadow-xl shadow-ink/10';

const partsFor = (min: number) => Math.round((min * 60) / TARGET_CYCLE_S);
const totalMin = stops.reduce((s, x) => s + x.len, 0);
const byCat = (Object.keys(categories) as Category[]).map((cat) => {
  const min = stops.filter((s) => s.cat === cat).reduce((s, x) => s + x.len, 0);
  return { cat, min, parts: partsFor(min) };
});
const maxCatMin = Math.max(...byCat.map((c) => c.min));

// Stops card: shift changes / breaks are excluded from MTBF and MTTR.
const unplanned = stops.filter((s) => s.cat !== 'shift');
const runMin = SHIFT_LEN - totalMin;
const mtbf = Math.round(runMin / unplanned.length);
const mttr = Math.round(unplanned.reduce((s, x) => s + x.len, 0) / unplanned.length);
const longestRun = Math.max(
  ...stops.map((s, i) => (stops[i + 1]?.start ?? SHIFT_LEN) - (s.start + s.len)),
);
const perHour = (unplanned.length / (SHIFT_LEN / 60)).toFixed(1);

export default function DowntimeMockup() {
  const [activeCat, setActiveCat] = useState<Category | null>(null);
  const [hoverStop, setHoverStop] = useState<number | null>(null);
  const focusCat = hoverStop !== null ? stops[hoverStop].cat : activeCat;

  return (
    <div className="h-full flex flex-col gap-3 md:gap-4">
      {/* Status — its own card above the panel, like the machine page */}
      <div className={`${card} px-4 sm:px-5 py-3`}>
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-sm font-medium text-ink whitespace-nowrap">Press 3 Status</p>
          <span className="hidden sm:flex items-center gap-3 text-[11px] text-ink-3">
            <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-run" />Running</span>
            {(Object.keys(categories) as Category[]).map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5"><span className={`w-2 h-2 rounded-full ${categories[c].bar}`} />{categories[c].label}</span>
            ))}
          </span>
        </div>
        <div className="relative h-3.5 rounded bg-run/75" onPointerLeave={() => setHoverStop(null)}>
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
                className={`absolute inset-y-0 cursor-default transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${categories[s.cat].bar} ${dim ? 'opacity-25' : ''}`}
                style={{ left: `${(s.start / SHIFT_LEN) * 100}%`, width: `max(3px, ${(s.len / SHIFT_LEN) * 100}%)` }}
              />
            );
          })}
          {/* Tooltip opens below — the bar sits at the top of the panel */}
          {hoverStop !== null &&
            (() => {
              const s = stops[hoverStop];
              const left = ((s.start + s.len / 2) / SHIFT_LEN) * 100;
              const align = left < 18 ? 'translate-x-0' : left > 82 ? '-translate-x-full' : '-translate-x-1/2';
              return (
                <div
                  aria-live="polite"
                  className={`pointer-events-none absolute z-20 top-full mt-2 rounded-lg border border-line bg-canvas px-3 py-2 shadow-lg whitespace-nowrap ${align}`}
                  style={{ left: `${left}%` }}
                >
                  <p className="text-[11px] text-ink-3 tabular-nums">
                    {clock(SHIFT_START + s.start)} · {duration(s.len)}
                  </p>
                  <p className="text-sm font-semibold text-ink">{categories[s.cat].label}</p>
                  <p className="text-xs text-ink-3">~{partsFor(s.len)} parts missed</p>
                </div>
              );
            })()}
        </div>
        <ShiftAxis className="mt-1" />
      </div>

      <div className={`${card} flex-1 min-h-0 overflow-hidden`}>
        <MockupShell>
          <PanelHeader title="Downtime & Stops" subtitle="Press 3 · Today" />

          <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4 md:gap-6 content-center">
            <div className="flex flex-col gap-2.5 md:gap-3 min-w-0">
              {/* Totals */}
              <div className="flex items-end justify-between gap-4 pb-2.5 border-b border-line">
                <div>
                  <p className="text-2xl md:text-3xl font-semibold tabular-nums text-ink">{duration(totalMin)}</p>
                  <p className="text-xs text-ink-3">total</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl md:text-3xl font-semibold tabular-nums text-fault">~{partsFor(totalMin)}</p>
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
                        <span className={`block h-full rounded-full ${categories[cat].bar}`} style={{ width: `${(min / maxCatMin) * 100}%` }} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stops (side column, hidden on the smallest screens) */}
            <div className="hidden sm:grid grid-cols-2 gap-2 content-start">
              {[
                { label: 'Stops', value: `${unplanned.length}`, sub: `${perHour} per hour` },
                { label: 'Between stops', value: duration(mtbf), sub: 'MTBF' },
                { label: 'Avg stop', value: duration(mttr), sub: 'MTTR' },
                { label: 'Longest run', value: duration(longestRun), sub: 'without a stop' },
              ].map((t) => (
                <StatTile key={t.label} label={t.label} value={t.value} sub={t.sub} />
              ))}
            </div>
          </div>
        </MockupShell>
      </div>
    </div>
  );
}
