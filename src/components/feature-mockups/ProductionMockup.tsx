import { useState } from 'react';
import { MockupShell, PanelHeader, Segmented, ChartTooltip, ShiftAxis, clock, toneText, SHIFT_START } from './shared';

/*
 * Marketing mockup of the Production panel (replaces /panel-production.png).
 * The shift is in progress: half-hour buckets so far, a projection to the end
 * of the shift, and the rate needed to hit the target. Scrap rate folds in
 * from the Scrap Rate card.
 * Toggle Per bucket / Cumulative; hover a bar or the line for that half hour.
 */

const BUCKET = 30; // minutes
const BUCKETS = 16; // 8-hour shift
const TARGET_PER_BUCKET = 36;

// Buckets completed so far (shift is at 11:30 AM).
const good = [34, 35, 33, 36, 35, 28, 22, 34, 35, 36, 35];
const bad = [1, 0, 2, 0, 1, 3, 1, 0, 1, 0, 0];

const done = good.length;
const goodTotal = good.reduce((a, b) => a + b, 0);
const badTotal = bad.reduce((a, b) => a + b, 0);
const expected = TARGET_PER_BUCKET * BUCKETS;
const pct = Math.round((goodTotal / expected) * 100);
const onPace = Math.round((goodTotal / done) * BUCKETS);
const hoursLeft = ((BUCKETS - done) * BUCKET) / 60;
const needPerHour = Math.ceil((expected - goodTotal) / hoursLeft);
const needSecPerPart = Math.floor(3600 / needPerHour);
const scrapRate = ((badTotal / (goodTotal + badTotal)) * 100).toFixed(1);
const paceOk = onPace >= expected;

const cumulative = good.reduce<number[]>((acc, g) => [...acc, (acc[acc.length - 1] ?? 0) + g], []);

/* ---- Cumulative chart -------------------------------------------------- */

const W = 600;
const H = 150;
const PAD = 6;
const Y_MAX = 600;
const cx = (b: number) => (b / BUCKETS) * W; // b = buckets elapsed
const cy = (v: number) => PAD + (1 - v / Y_MAX) * (H - PAD * 2);

function Cumulative({ hover, setHover }: { hover: number | null; setHover: (i: number | null) => void }) {
  const actual = [`M${cx(0)},${cy(0)}`, ...cumulative.map((v, i) => `L${cx(i + 1)},${cy(v)}`)].join(' ');
  return (
    <div className="relative flex-1 min-h-0 flex flex-col justify-end">
      <div className="flex items-center justify-end gap-3 text-[11px] text-ink-3 mb-1">
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-ink" />Actual</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 border-t-[1.5px] border-dashed border-ink-3" />Expected</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 border-t-[1.5px] border-dotted border-idle" />Projected</span>
      </div>
      <div className="relative h-28 sm:h-auto sm:flex-1 min-h-0" onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden>
          {[0, 300, 600].map((t) => (
            <line key={t} x1="0" x2={W} y1={cy(t)} y2={cy(t)} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={cx(0)} y1={cy(0)} x2={cx(BUCKETS)} y2={cy(expected)} stroke="var(--color-ink-3)" strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
          <line x1={cx(done)} y1={cy(goodTotal)} x2={cx(BUCKETS)} y2={cy(onPace)} stroke="var(--color-idle)" strokeWidth="2" strokeDasharray="1.5 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={actual} fill="none" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {[300, 600].map((t) => (
          <span key={t} className="absolute left-0.5 text-[11px] text-ink-3 tabular-nums pointer-events-none" style={{ top: `calc(${(cy(t) / H) * 100}% + 2px)` }}>
            {t}
          </span>
        ))}
        {/* Point drawn in HTML so it stays round on the stretched SVG */}
        <span
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none ${hover !== null ? 'w-3 h-3 bg-canvas border-[2.5px] border-ink' : 'w-2.5 h-2.5 bg-ink'}`}
          style={{
            left: `${(cx(hover !== null ? hover + 1 : done) / W) * 100}%`,
            top: `${(cy(hover !== null ? cumulative[hover] : goodTotal) / H) * 100}%`,
          }}
        />
        {/* Hit areas, one per completed bucket */}
        <div className="absolute inset-0 flex">
          {cumulative.map((v, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${clock(SHIFT_START + (i + 1) * BUCKET)}: ${v} parts, ${TARGET_PER_BUCKET * (i + 1)} expected`}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="h-full cursor-default focus-visible:outline-none"
              style={{ width: `${100 / BUCKETS}%` }}
            />
          ))}
        </div>
        {hover !== null && (
          <ChartTooltip leftPct={((hover + 1) / BUCKETS) * 100} top={`${(cy(cumulative[hover]) / H) * 100}%`}>
            <p className="text-[11px] text-ink-3 tabular-nums">By {clock(SHIFT_START + (hover + 1) * BUCKET)}</p>
            <p className="text-sm font-semibold text-ink tabular-nums">
              {cumulative[hover]} parts <span className="text-xs font-normal text-ink-3">/ {TARGET_PER_BUCKET * (hover + 1)} expected</span>
            </p>
          </ChartTooltip>
        )}
      </div>
    </div>
  );
}

/* ---- Per-bucket bars --------------------------------------------------- */

const SCALE = 42; // top of the bar chart

function PerBucket({ hover, setHover }: { hover: number | null; setHover: (i: number | null) => void }) {
  return (
    <div className="relative h-28 sm:h-auto sm:flex-1 min-h-0" onPointerLeave={() => setHover(null)}>
      <div
        className="absolute inset-x-0 border-t-[1.5px] border-dashed border-ink-3/70 pointer-events-none"
        style={{ bottom: `${(TARGET_PER_BUCKET / SCALE) * 100}%` }}
      >
        <span className="absolute right-0 -top-4 text-[11px] text-ink-3">Expected {TARGET_PER_BUCKET} / 30 min</span>
      </div>

      <div className="absolute inset-0 flex items-end gap-1 sm:gap-1.5">
        {Array.from({ length: BUCKETS }, (_, i) => {
          if (i >= done) return <span key={i} className="flex-1 h-full border-b border-line" />;
          const g = good[i];
          const active = hover === i;
          const dim = hover !== null && !active;
          return (
            <button
              key={i}
              type="button"
              aria-label={`${clock(SHIFT_START + i * BUCKET)}: ${g} good, ${bad[i]} scrap`}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="relative flex-1 h-full flex flex-col justify-end cursor-default focus-visible:outline-none group"
            >
              <span className={`w-full rounded-t-sm bg-fault transition-opacity ${dim ? 'opacity-30' : ''}`} style={{ height: `${(bad[i] / SCALE) * 100}%` }} />
              <span
                className={`w-full transition-all ${bad[i] ? '' : 'rounded-t-sm'} ${g >= TARGET_PER_BUCKET ? (active ? 'bg-run' : 'bg-run/75') : active ? 'bg-ink-3' : 'bg-ink-3/45'} ${dim ? 'opacity-40' : ''} group-focus-visible:ring-2 group-focus-visible:ring-accent/40`}
                style={{ height: `${(g / SCALE) * 100}%` }}
              />
            </button>
          );
        })}
      </div>

      {hover !== null && (
        <ChartTooltip leftPct={((hover + 0.5) / BUCKETS) * 100} top={`${(1 - (good[hover] + bad[hover]) / SCALE) * 100}%`}>
          <p className="text-[11px] text-ink-3 tabular-nums">
            {clock(SHIFT_START + hover * BUCKET)} – {clock(SHIFT_START + (hover + 1) * BUCKET)}
          </p>
          <p className="text-sm font-semibold text-ink tabular-nums">
            {good[hover]} good
            {bad[hover] > 0 && <span className="text-fault font-medium"> · {bad[hover]} scrap</span>}
          </p>
          <p className={`text-xs tabular-nums ${good[hover] >= TARGET_PER_BUCKET ? 'text-run' : 'text-ink-3'}`}>
            {good[hover] >= TARGET_PER_BUCKET ? 'On target' : `${TARGET_PER_BUCKET - good[hover]} below expected`}
          </p>
        </ChartTooltip>
      )}
    </div>
  );
}

export default function ProductionMockup() {
  const [view, setView] = useState<'bucket' | 'cumulative'>('cumulative');
  const [hover, setHover] = useState<number | null>(null);

  return (
    <MockupShell>
      <PanelHeader
        title="Production"
        subtitle="Press 3"
        right={
          <Segmented
            label="Production view"
            value={view}
            onChange={(v) => {
              setView(v);
              setHover(null);
            }}
            options={[
              { id: 'bucket', label: 'Per bucket' },
              { id: 'cumulative', label: 'Cumulative' },
            ]}
          />
        }
      />

      {/* Totals */}
      <div>
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-semibold tabular-nums text-ink">{goodTotal.toLocaleString()}</span>
            <span className="text-base md:text-lg font-semibold tabular-nums text-idle">{pct}%</span>
          </div>
          <span className="text-sm md:text-base text-ink-3 tabular-nums">{expected.toLocaleString()} expected</span>
        </div>
        {/* Actual so far, then projected to end of shift */}
        <div className="mt-2 flex h-2 rounded-full overflow-hidden bg-line">
          <div className="bg-ink-2" style={{ width: `${(goodTotal / expected) * 100}%` }} />
          <div className="bg-idle/35" style={{ width: `${((onPace - goodTotal) / expected) * 100}%` }} />
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-3 tabular-nums">
          <span className={`inline-flex items-center gap-1.5 font-medium ${toneText[paceOk ? 'run' : 'idle']}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${paceOk ? 'bg-run' : 'bg-idle'}`} />
            On pace for {onPace}
          </span>
          <span>
            Need {needPerHour}/hr ({needSecPerPart}s/part)
          </span>
          <span className="hidden sm:inline">
            Scrap <span className="font-medium text-ink">{scrapRate}%</span> · {badTotal} parts
          </span>
        </p>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        {view === 'cumulative' ? <Cumulative hover={hover} setHover={setHover} /> : <PerBucket hover={hover} setHover={setHover} />}
        <ShiftAxis className="mt-1.5" />
      </div>
    </MockupShell>
  );
}
