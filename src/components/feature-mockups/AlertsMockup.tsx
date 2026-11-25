import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { MockupShell, PanelHeader, toneBg, toneText, type Tone } from './shared';

/*
 * Marketing mockup of threshold alerts. Acknowledge an alert to move it out of
 * the active list; "Restore example" brings them back.
 */

type Alert = { id: string; metric: string; machine: string; value: string; rule: string; tone: Tone; time: string };

const initialAlerts: Alert[] = [
  { id: 'oee', metric: 'OEE', machine: 'CNC-01', value: '34%', rule: 'Below 60%', tone: 'fault', time: '2m ago' },
  { id: 'down', metric: 'Downtime', machine: 'RB-01', value: '2h 12m', rule: 'Above 2h this shift', tone: 'idle', time: '18m ago' },
  { id: 'cycle', metric: 'Cycle time', machine: 'WS-03', value: '55s', rule: 'Above 48s', tone: 'idle', time: '1h ago' },
];

export default function AlertsMockup() {
  const [acked, setAcked] = useState<string[]>([]);
  const active = initialAlerts.filter((a) => !acked.includes(a.id));
  const done = initialAlerts.filter((a) => acked.includes(a.id));

  return (
    <MockupShell>
      <PanelHeader
        title="Alerts"
        subtitle="Press line"
        right={
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-3">
            <Bell className="w-3.5 h-3.5" />
            <span className="tabular-nums font-medium text-ink">{active.length}</span> active
          </span>
        }
      />

      <ul className="flex-1 min-h-0 flex flex-col justify-center gap-2 sm:gap-2.5">
        {active.map((a) => (
          <li key={a.id} className="rounded-xl border border-line bg-canvas shadow-sm px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-3">
            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${toneBg[a.tone]}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink truncate">
                {a.metric} <span className="font-normal text-ink-3">· {a.machine}</span>
              </p>
              <p className="text-xs text-ink-3 truncate">
                {a.rule} · {a.time}
              </p>
            </div>
            <span className={`text-base font-semibold tabular-nums flex-shrink-0 ${toneText[a.tone]}`}>{a.value}</span>
            <button
              type="button"
              onClick={() => setAcked((prev) => [...prev, a.id])}
              aria-label={`Acknowledge ${a.metric} alert for ${a.machine}`}
              className="inline-flex flex-shrink-0 items-center gap-1 rounded-lg border border-line-strong px-2 sm:px-2.5 py-1 text-xs font-medium text-ink hover:bg-surface cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span className="hidden sm:inline">Acknowledge</span>
            </button>
          </li>
        ))}

        {active.length === 0 && (
          <li className="text-center py-4">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-run">
              <Check className="w-4 h-4" strokeWidth={2.5} />
              All caught up
            </p>
          </li>
        )}

        {done.length > 0 && (
          <li className="flex items-center justify-between gap-3 px-1 pt-1 text-xs text-ink-3">
            <span>
              {done.length} acknowledged by you · {done.map((d) => d.metric).join(', ')}
            </span>
            <button type="button" onClick={() => setAcked([])} className="font-medium text-accent hover:text-accent-hover cursor-pointer">
              Restore example
            </button>
          </li>
        )}
      </ul>
    </MockupShell>
  );
}
