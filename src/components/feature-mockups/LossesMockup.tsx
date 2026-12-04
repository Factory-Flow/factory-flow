import { useState } from 'react';
import { MockupShell, PanelHeader, hatch } from './shared';

/*
 * Marketing mockup of the Losses panel: a waterfall from planned parts down to
 * good parts, so every missing part is attributed to a cause.
 * Same Press 3 shift as the Downtime mockup (43m of stops at a 96 s cycle ≈ 27 parts).
 * Hover a row to see what it means.
 */

const PLANNED = 300; // 480 min ÷ 96 s
const DOWNTIME = 27;
const SLOW = 31;
const OTHER = 3;
const PRODUCED = PLANNED - DOWNTIME - SLOW - OTHER;
const SCRAP = 4;
const GOOD = PRODUCED - SCRAP;

type Row = {
  label: string;
  value: number;
  from: number;
  to: number;
  kind: 'planned' | 'loss' | 'total' | 'scrap' | 'good';
  bar: string;
  detail: string;
  strong?: boolean;
};

const rows: Row[] = [
  { label: 'Planned', value: PLANNED, from: 0, to: PLANNED, kind: 'planned', bar: '', detail: '8h shift ÷ 96s expected cycle', strong: true },
  { label: 'Downtime', value: -DOWNTIME, from: PLANNED - DOWNTIME, to: PLANNED, kind: 'loss', bar: 'bg-fault', detail: '43m of stops, from Downtime & Stops' },
  { label: 'Slow cycles', value: -SLOW, from: PLANNED - DOWNTIME - SLOW, to: PLANNED - DOWNTIME, kind: 'loss', bar: 'bg-idle', detail: 'Running, but slower than the 96s expected cycle' },
  { label: 'Other', value: -OTHER, from: PRODUCED, to: PRODUCED + OTHER, kind: 'loss', bar: 'bg-ink-3', detail: 'Short gaps too small to count as a stop' },
  { label: 'Produced', value: PRODUCED, from: 0, to: PRODUCED, kind: 'total', bar: 'bg-ink-3/45', detail: 'Parts counted this shift', strong: true },
  { label: 'Scrap', value: -SCRAP, from: GOOD, to: PRODUCED, kind: 'scrap', bar: '', detail: 'Parts rejected at the station' },
  { label: 'Good', value: GOOD, from: 0, to: GOOD, kind: 'good', bar: 'bg-run', detail: 'Produced minus scrap', strong: true },
];

const pctX = (v: number) => `${(v / PLANNED) * 100}%`;

export default function LossesMockup() {
  const [hover, setHover] = useState<number | null>(null);

  return (
    <MockupShell>
      <PanelHeader title="Losses" subtitle="Press 3 · Today" />

      <div className="flex items-end justify-between gap-4 pb-2.5 border-b border-line">
        <div>
          <p className="text-3xl font-semibold tabular-nums text-ink">{PLANNED - GOOD}</p>
          <p className="text-xs text-ink-3">parts short of plan</p>
        </div>
        <p className="text-sm text-ink-3 tabular-nums">
          {Math.round((GOOD / PLANNED) * 100)}% of {PLANNED} planned
        </p>
      </div>

      <div className="flex-1 min-h-0 flex flex-col justify-center gap-1 sm:gap-1.5" onPointerLeave={() => setHover(null)}>
        {rows.map((r, i) => {
          const dim = hover !== null && hover !== i;
          return (
            <button
              key={r.label}
              type="button"
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className={`flex items-center gap-3 rounded-md py-0.5 text-left cursor-default transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${dim ? 'opacity-40' : ''}`}
            >
              <span className={`w-20 sm:w-24 flex-shrink-0 text-sm ${r.strong ? 'text-ink font-medium' : 'text-ink-2'}`}>{r.label}</span>
              <span className="relative flex-1 h-3">
                {/* Plan line */}
                <span className="absolute -inset-y-1 right-0 border-r border-dashed border-ink-3/50" />
                <span
                  className={`absolute inset-y-0 rounded-sm ${r.bar} ${r.kind === 'planned' ? 'border border-ink-3/40' : ''}`}
                  style={{
                    left: pctX(r.from),
                    width: `max(2px, ${pctX(r.to - r.from)})`,
                    ...(r.kind === 'planned' ? hatch('var(--color-line-strong)') : r.kind === 'scrap' ? hatch('var(--color-fault)') : {}),
                  }}
                />
              </span>
              <span className="w-20 sm:w-24 flex-shrink-0 text-right text-sm tabular-nums">
                <span className={r.strong ? 'font-semibold text-ink' : 'text-ink-2'}>
                  {r.value < 0 ? `−${-r.value}` : r.value}
                </span>
                <span className="text-xs text-ink-3"> parts</span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="hidden sm:block text-xs text-ink-3 min-h-4" aria-live="polite">
        {hover === null ? (
          'Every missing part, traced to a cause.'
        ) : (
          <>
            <span className="font-medium text-ink">{rows[hover].label}:</span> {rows[hover].detail}
          </>
        )}
      </p>
    </MockupShell>
  );
}
