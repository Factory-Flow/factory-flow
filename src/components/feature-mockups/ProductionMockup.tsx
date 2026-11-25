import { useState } from 'react';
import { MockupShell, PanelHeader, ChartTooltip, ShiftAxis, clock, toneFor, toneText, SHIFT_START } from './shared';

/*
 * Marketing mockup of the Production panel (replaces /panel-production.png).
 * Half-hour buckets across the shift; totals and % of target are derived from them.
 * Hover (or focus) a bar to see that half hour.
 */

const BUCKET = 30; // minutes
const TARGET_PER_BUCKET = 36;

const good = [34, 35, 33, 36, 35, 28, 22, 34, 35, 36, 35, 34, 35, 36, 33, 35];
const bad = [1, 0, 2, 0, 1, 3, 1, 0, 1, 0, 0, 1, 0, 0, 2, 1];

const goodTotal = good.reduce((a, b) => a + b, 0);
const badTotal = bad.reduce((a, b) => a + b, 0);
const total = goodTotal + badTotal;
const expected = TARGET_PER_BUCKET * good.length;
const pct = Math.round((goodTotal / expected) * 100);
const SCALE = 42; // top of the bar chart

export default function ProductionMockup() {
  const [hover, setHover] = useState<number | null>(null);
  const t = toneFor(pct, 95, 80);

  return (
    <MockupShell>
      <PanelHeader title="Production" subtitle="Press 3" />

      {/* Totals */}
      <div>
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-semibold tabular-nums text-ink">{goodTotal.toLocaleString()}</span>
            <span className={`text-base md:text-lg font-semibold tabular-nums ${toneText[t]}`}>{pct}%</span>
          </div>
          <span className="text-sm md:text-base text-ink-3 tabular-nums">{expected.toLocaleString()} expected</span>
        </div>
        <div className="mt-2 flex h-2 rounded-full overflow-hidden bg-line">
          <div className="bg-ink-3/60" style={{ width: `${(goodTotal / expected) * 100}%` }} />
          <div className="bg-fault" style={{ width: `${(badTotal / expected) * 100}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-ink-3 tabular-nums">
          <span className="text-fault font-medium">{badTotal} bad parts</span> · {total.toLocaleString()} total
        </p>
      </div>

      {/* Half-hour bars */}
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="relative flex-1 min-h-0" onPointerLeave={() => setHover(null)}>
          {/* Target line */}
          <div
            className="absolute inset-x-0 border-t-[1.5px] border-dashed border-ink-3/70 pointer-events-none"
            style={{ bottom: `${(TARGET_PER_BUCKET / SCALE) * 100}%` }}
          >
            <span className="absolute right-0 -top-4 text-[11px] text-ink-3">Target {TARGET_PER_BUCKET} / 30 min</span>
          </div>

          <div className="absolute inset-0 flex items-end gap-1 sm:gap-1.5">
            {good.map((g, i) => {
              const active = hover === i;
              const dim = hover !== null && !active;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`${clock(SHIFT_START + i * BUCKET)}: ${g} good, ${bad[i]} bad`}
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="relative flex-1 h-full flex flex-col justify-end cursor-default focus-visible:outline-none group"
                >
                  <span
                    className={`w-full rounded-t-sm bg-fault transition-opacity ${dim ? 'opacity-30' : ''}`}
                    style={{ height: `${(bad[i] / SCALE) * 100}%` }}
                  />
                  <span
                    className={`w-full transition-all ${bad[i] ? '' : 'rounded-t-sm'} ${g >= TARGET_PER_BUCKET ? (active ? 'bg-run' : 'bg-run/75') : active ? 'bg-ink-3' : 'bg-ink-3/45'} ${dim ? 'opacity-40' : ''} group-focus-visible:ring-2 group-focus-visible:ring-accent/40`}
                    style={{ height: `${(g / SCALE) * 100}%` }}
                  />
                </button>
              );
            })}
          </div>

          {hover !== null && (
            <ChartTooltip leftPct={((hover + 0.5) / good.length) * 100} top={`${(1 - (good[hover] + bad[hover]) / SCALE) * 100}%`}>
              <p className="text-[11px] text-ink-3 tabular-nums">
                {clock(SHIFT_START + hover * BUCKET)} – {clock(SHIFT_START + (hover + 1) * BUCKET)}
              </p>
              <p className="text-sm font-semibold text-ink tabular-nums">
                {good[hover]} good
                {bad[hover] > 0 && <span className="text-fault font-medium"> · {bad[hover]} bad part{bad[hover] === 1 ? '' : 's'}</span>}
              </p>
              <p className={`text-xs tabular-nums ${good[hover] >= TARGET_PER_BUCKET ? 'text-run' : 'text-ink-3'}`}>
                {good[hover] >= TARGET_PER_BUCKET ? 'On target' : `${TARGET_PER_BUCKET - good[hover]} below target`}
              </p>
            </ChartTooltip>
          )}
        </div>
        <ShiftAxis className="mt-1.5" />
      </div>
    </MockupShell>
  );
}
