import { useState } from 'react';
import { MockupShell, PanelHeader, ChartTooltip, ShiftAxis, clock, duration, toneBg, toneText, SHIFT_START, SHIFT_LEN, type Tone } from './shared';

/*
 * Marketing mockup of the line view: machine state across the shift for each
 * line. Switch lines; hover a segment for its state and time range.
 */

type Machine = { name: string; segments: [number, Tone][] }; // [minutes, state]

const lines: Record<string, Machine[]> = {
  'Line 1': [
    { name: 'CNC-01', segments: [[200, 'run'], [24, 'idle'], [170, 'run'], [18, 'fault'], [68, 'run']] },
    { name: 'CNC-02', segments: [[144, 'run'], [58, 'idle'], [278, 'run']] },
    { name: 'RB-01', segments: [[290, 'run'], [38, 'idle'], [152, 'run']] },
    { name: 'WS-03', segments: [[96, 'fault'], [240, 'run'], [48, 'idle'], [96, 'run']] },
    { name: 'PK-02', segments: [[264, 'run'], [72, 'idle'], [106, 'run'], [38, 'idle']] },
  ],
  'Line 2': [
    { name: 'PR-01', segments: [[330, 'run'], [20, 'idle'], [130, 'run']] },
    { name: 'PR-02', segments: [[120, 'run'], [45, 'fault'], [315, 'run']] },
    { name: 'WD-01', segments: [[210, 'run'], [30, 'idle'], [180, 'run'], [60, 'idle']] },
    { name: 'AS-04', segments: [[400, 'run'], [80, 'idle']] },
  ],
};

const stateLabel: Record<Tone, string> = { run: 'Running', idle: 'Idle', fault: 'Fault' };
const badge: Record<Tone, string> = { run: 'bg-run/10 text-run', idle: 'bg-idle/10 text-idle', fault: 'bg-fault/10 text-fault' };

const uptime = (m: Machine) => Math.round((m.segments.reduce((s, [w, t]) => s + (t === 'run' ? w : 0), 0) / SHIFT_LEN) * 100);
const lineUptime = (ms: Machine[]) => Math.round(ms.reduce((s, m) => s + uptime(m), 0) / ms.length);

export default function LineViewMockup() {
  const names = Object.keys(lines);
  const [line, setLine] = useState(names[0]);
  const [hover, setHover] = useState<{ row: number; seg: number } | null>(null);
  const machines = lines[line];

  return (
    <MockupShell>
      <PanelHeader
        title="Line view"
        subtitle="Today"
        right={
          <span className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-xs" role="tablist" aria-label="Production line">
            {names.map((n) => (
              <button
                key={n}
                type="button"
                role="tab"
                aria-selected={line === n}
                onClick={() => {
                  setLine(n);
                  setHover(null);
                }}
                className={`rounded-md px-2.5 py-1 cursor-pointer transition-colors ${line === n ? 'bg-canvas font-medium text-ink shadow-sm' : 'text-ink-3 hover:text-ink'}`}
              >
                {n}
              </button>
            ))}
          </span>
        }
      />

      <div className="flex items-center justify-between text-xs">
        <span className="text-ink-3">
          {line} uptime <span className={`font-semibold tabular-nums ${toneText[lineUptime(machines) >= 85 ? 'run' : 'idle']}`}>{lineUptime(machines)}%</span>
        </span>
        <span className="hidden sm:flex items-center gap-3 text-ink-3">
          {(['run', 'idle', 'fault'] as const).map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${toneBg[t]}`} />
              {stateLabel[t]}
            </span>
          ))}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5 sm:gap-3">
        {machines.map((m, row) => {
          const current = m.segments[m.segments.length - 1][1];
          let offset = 0;
          return (
            <div key={m.name} className={row >= 3 ? 'hidden sm:block' : ''}>
              <div className="flex items-center gap-2.5 mb-1">
                <span className="text-sm font-medium text-ink w-14">{m.name}</span>
                <span className={`text-[11px] font-medium px-1.5 py-0.5 rounded ${badge[current]}`}>{stateLabel[current]}</span>
                <span className="ml-auto text-xs tabular-nums text-ink-3">{uptime(m)}% uptime</span>
              </div>
              <div className="relative flex h-3 sm:h-3.5 rounded overflow-visible gap-px" onPointerLeave={() => setHover(null)}>
                {m.segments.map(([w, t], seg) => {
                  const start = offset;
                  offset += w;
                  const active = hover?.row === row && hover.seg === seg;
                  const dim = hover !== null && !active;
                  return (
                    <button
                      key={seg}
                      type="button"
                      aria-label={`${m.name} ${stateLabel[t]} ${clock(SHIFT_START + start)} to ${clock(SHIFT_START + start + w)}`}
                      onPointerEnter={() => setHover({ row, seg })}
                      onFocus={() => setHover({ row, seg })}
                      onBlur={() => setHover(null)}
                      className={`h-full cursor-default transition-opacity first:rounded-l last:rounded-r focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${toneBg[t]} ${dim ? 'opacity-35' : 'opacity-85'}`}
                      style={{ width: `${(w / SHIFT_LEN) * 100}%` }}
                    />
                  );
                })}
                {hover?.row === row &&
                  (() => {
                    const segs = m.segments;
                    const start = segs.slice(0, hover.seg).reduce((s, [w]) => s + w, 0);
                    const [w, t] = segs[hover.seg];
                    return (
                      <ChartTooltip leftPct={((start + w / 2) / SHIFT_LEN) * 100}>
                        <p className={`text-xs font-semibold ${toneText[t]}`}>{stateLabel[t]}</p>
                        <p className="text-sm font-semibold text-ink tabular-nums">{duration(w)}</p>
                        <p className="text-[11px] text-ink-3 tabular-nums">
                          {clock(SHIFT_START + start)} – {clock(SHIFT_START + start + w)}
                        </p>
                      </ChartTooltip>
                    );
                  })()}
              </div>
            </div>
          );
        })}
      </div>

      <ShiftAxis />
    </MockupShell>
  );
}
