import { useState } from 'react';
import { MockupShell, PanelHeader, Segmented, ChartTooltip, toneFor, toneText, type Tone } from './shared';

/*
 * Marketing mockup of the Weekly Pattern and Shifts panels.
 * Weekly: OEE by hour and weekday over the last month — darker is better.
 * Shifts: the same machine compared shift against shift.
 */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOUR_TICKS = ['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p'];

/** Average OEE for weekday d (0 = Mon) and hour h, or null when the machine doesn't run. */
function oeeAt(d: number, h: number): number | null {
  if (d === 6) return null;
  if (d === 5) return h >= 6 && h < 14 ? 58 + (((h * 3) % 5) - 2) : null;
  let v = h >= 6 && h < 14 ? 76 : h >= 14 && h < 22 ? 67 : 54;
  if (h === 6 || h === 14 || h === 22) v -= 11; // first hour after a shift change
  if (h === 11 || h === 19 || h === 2) v -= 6; // breaks
  if (d === 0 && h >= 6 && h < 9) v -= 8; // Monday start-up
  if (d === 4 && h >= 14) v -= 6; // Friday afternoon
  v += ((d * 7 + h * 13) % 7) - 3;
  return v;
}

const grid = DAYS.map((_, d) => Array.from({ length: 24 }, (_, h) => oeeAt(d, h)));
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`;
const LO = 40;
const HI = 82;
const shade = (v: number) => 0.12 + 0.88 * Math.max(0, Math.min(1, (v - LO) / (HI - LO)));
/** Mix the run colour into the canvas, so cells stay opaque (and outlines stay crisp). */
const cellColor = (v: number) => `color-mix(in srgb, var(--color-run) ${Math.round(shade(v) * 100)}%, var(--color-canvas))`;

function Weekly() {
  const [hover, setHover] = useState<{ d: number; h: number } | null>(null);
  const hv = hover ? grid[hover.d][hover.h] : null;

  return (
    <>
      <div className="relative flex-1 min-h-0 flex flex-col justify-center" onPointerLeave={() => setHover(null)}>
        <div className="relative">
        <div className="grid gap-[3px]" style={{ gridTemplateColumns: 'auto repeat(24, minmax(0, 1fr))' }}>
          {grid.map((row, d) => (
            <div key={DAYS[d]} className="contents">
              <span className="pr-2 text-[11px] text-ink-3 leading-none self-center">{DAYS[d]}</span>
              {row.map((v, h) => (
                <span
                  key={h}
                  onPointerEnter={() => setHover({ d, h })}
                  className={`h-4 sm:h-5 md:h-6 rounded-[3px] transition-[outline] ${v === null ? 'bg-line/60' : ''} ${
                    hover?.d === d && hover.h === h ? 'outline-2 outline-ink outline-offset-1' : ''
                  }`}
                  style={v === null ? undefined : { backgroundColor: cellColor(v) }}
                />
              ))}
            </div>
          ))}
          <span />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} className="pt-1 text-[10px] sm:text-[11px] text-ink-3 leading-none">
              {h % 3 === 0 ? HOUR_TICKS[h / 3] : ''}
            </span>
          ))}
        </div>

        {hover && (
          <ChartTooltip leftPct={((hover.h + 0.5) / 24) * 100} top={`${(hover.d / 7.5) * 100}%`}>
            <p className="text-[11px] text-ink-3">
              {DAYS[hover.d]} · {hourLabel(hover.h)} – {hourLabel((hover.h + 1) % 24)}
            </p>
            <p className="text-sm font-semibold text-ink tabular-nums">{hv === null ? 'Not running' : `OEE ${hv}%`}</p>
          </ChartTooltip>
        )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-ink-3">
        <span>
          Best: <span className="font-medium text-ink">day shift, 8–11 AM</span> · Worst:{' '}
          <span className="font-medium text-ink">first hour after a shift change</span>
        </span>
        <span className="hidden sm:inline-flex items-center gap-1.5">
          Lower
          {[45, 58, 70, 80].map((v) => (
            <span key={v} className="w-3 h-3 rounded-[3px]" style={{ backgroundColor: cellColor(v) }} />
          ))}
          Higher OEE
        </span>
      </div>
    </>
  );
}

const shifts: { name: string; hours: string; oee: number; parts: number; downtime: number; scrap: string }[] = [
  { name: 'Day', hours: '6 AM – 2 PM', oee: 74, parts: 286, downtime: 31, scrap: '0.9%' },
  { name: 'Swing', hours: '2 PM – 10 PM', oee: 66, parts: 255, downtime: 48, scrap: '1.4%' },
  { name: 'Night', hours: '10 PM – 6 AM', oee: 54, parts: 208, downtime: 74, scrap: '2.1%' },
];
const tone = (v: number): Tone => toneFor(v, 85, 60);

function Shifts() {
  return (
    <>
      <div className="flex-1 min-h-0 flex flex-col justify-center">
        <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)_repeat(3,minmax(0,1fr))] items-center gap-x-3 sm:gap-x-4 text-sm">
          <span />
          <span className="text-[11px] text-ink-3 pb-2">OEE</span>
          <span className="text-[11px] text-ink-3 pb-2 text-right">Parts</span>
          <span className="text-[11px] text-ink-3 pb-2 text-right">Downtime</span>
          <span className="text-[11px] text-ink-3 pb-2 text-right">Scrap</span>
          {shifts.map((s) => (
            <div key={s.name} className="contents">
              <span className="py-2.5 border-t border-line">
                <span className="block font-medium text-ink">{s.name}</span>
                <span className="block text-[11px] text-ink-3 truncate">{s.hours}</span>
              </span>
              <span className="py-2.5 border-t border-line flex items-center gap-2 h-full">
                <span className="flex-1 h-2 rounded-full bg-line overflow-hidden">
                  <span className={`block h-full rounded-full ${tone(s.oee) === 'run' ? 'bg-run' : tone(s.oee) === 'idle' ? 'bg-idle' : 'bg-fault'}`} style={{ width: `${s.oee}%` }} />
                </span>
                <span className={`w-9 text-right font-semibold tabular-nums ${toneText[tone(s.oee)]}`}>{s.oee}%</span>
              </span>
              <span className="py-2.5 border-t border-line h-full flex items-center justify-end tabular-nums text-ink">{s.parts}</span>
              <span className="py-2.5 border-t border-line h-full flex items-center justify-end tabular-nums text-ink">{s.downtime}m</span>
              <span className="py-2.5 border-t border-line h-full flex items-center justify-end tabular-nums text-ink">{s.scrap}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-ink-3">
        Night shift loses <span className="font-medium text-ink">{(shifts[2].downtime / shifts[0].downtime).toFixed(1)}×</span> more time to stops than day
        shift. Averages over the last 4 weeks.
      </p>
    </>
  );
}

export default function PatternsMockup() {
  const [view, setView] = useState<'weekly' | 'shifts'>('weekly');
  return (
    <MockupShell>
      <PanelHeader
        title={view === 'weekly' ? 'Weekly Pattern' : 'Shifts'}
        subtitle="Press 3 · Last month"
        right={
          <Segmented
            label="Pattern view"
            value={view}
            onChange={setView}
            options={[
              { id: 'weekly', label: 'Weekly' },
              { id: 'shifts', label: 'Shifts' },
            ]}
          />
        }
      />
      {view === 'weekly' ? <Weekly /> : <Shifts />}
    </MockupShell>
  );
}
