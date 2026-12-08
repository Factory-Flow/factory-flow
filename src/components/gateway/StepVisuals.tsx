import { ArrowRight, CircleCheck, Check, Lock, Unplug, Ban, Hash, Link2, Calculator, Type, GripVertical, ChevronDown, ChevronRight, ChevronsDownUp, ArrowUp, ArrowDown, Copy, Trash2, Plus, Plug, Download as DownloadIcon, SlidersHorizontal, ListChecks } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import FactoryFlowMark from '../compare/FactoryFlowMark';
import FloatingPanel from '../FloatingPanel';

/* ---------------------------------------------------------------------------
 * Worked example, split across steps 2–4: one raw MQTT payload becoming a
 * clean part count.
 * ------------------------------------------------------------------------- */

function Mono({ children }: { children: ReactNode }) {
  return <code className="font-mono text-xs text-ink bg-surface border border-line rounded px-1.5 py-0.5 whitespace-nowrap">{children}</code>;
}

function CardLabel({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">{children}</p>;
}

/* Conversion list mockup — mirrors the in-app conversion editor.
 * Interactive: expand/collapse, reorder, duplicate, delete, add, edit the regex,
 * switch counter size. Every "after" value is recomputed from the raw payload. */

const RAW_PAYLOAD = 'count=1,234 pcs;state=RUN';
const DEFAULT_PATTERN = 'count=([\\d,]+)';

type StepType = 'regex' | 'number' | 'rollover';
type StepState = { id: number; type: StepType; open: boolean };
type StepValue = { ok: true; v: string | number } | { ok: false; error: string; upstream?: boolean };

const stepMeta: Record<StepType, { name: string; icon: typeof Calculator }> = {
  regex: { name: 'Regex extract', icon: Type },
  number: { name: 'Extract number', icon: Type },
  rollover: { name: 'Counter rollover', icon: Calculator },
};

const initialSteps: StepState[] = [
  { id: 1, type: 'regex', open: true },
  { id: 2, type: 'number', open: false },
  { id: 3, type: 'rollover', open: true },
];

function runStep(type: StepType, input: StepValue, pattern: string): StepValue {
  if (!input.ok) return { ok: false, error: '—', upstream: true };
  const v = input.v;
  switch (type) {
    case 'regex': {
      let re: RegExp;
      try {
        re = new RegExp(pattern);
      } catch {
        return { ok: false, error: 'Invalid pattern' };
      }
      const m = String(v).match(re);
      if (!m) return { ok: false, error: 'No match' };
      return { ok: true, v: m[1] ?? m[0] };
    }
    case 'number': {
      if (typeof v === 'number') return input;
      const cleaned = v.replace(/[^\d.-]/g, '');
      const n = Number(cleaned);
      return cleaned && !Number.isNaN(n) ? { ok: true, v: n } : { ok: false, error: 'No number found' };
    }
    case 'rollover':
      return typeof v === 'number' ? { ok: true, v } : { ok: false, error: 'Expected a number' };
  }
}

function ValuePill({ value }: { value: StepValue }) {
  if (!value.ok) {
    return (
      <span className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold ${value.upstream ? 'bg-surface text-ink-3' : 'bg-fault/10 text-fault'}`}>
        {value.error}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-xs font-semibold text-ink">
      {typeof value.v === 'string' ? `"${value.v}"` : value.v}
    </span>
  );
}

const iconBtn =
  'p-1 rounded-md text-ink-3 hover:text-ink hover:bg-canvas transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-ink-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

export function ConversionExample() {
  const [steps, setSteps] = useState<StepState[]>(initialSteps);
  const [pattern, setPattern] = useState(DEFAULT_PATTERN);
  const [bits, setBits] = useState<16 | 32>(16);
  const [menuOpen, setMenuOpen] = useState(false);
  const nextId = useRef(initialSteps.length + 1);

  const dirty =
    pattern !== DEFAULT_PATTERN ||
    bits !== 16 ||
    steps.length !== initialSteps.length ||
    steps.some((st, i) => st.type !== initialSteps[i].type || st.open !== initialSteps[i].open);

  // Recompute the pipeline.
  const values: StepValue[] = [];
  let current: StepValue = { ok: true, v: RAW_PAYLOAD };
  for (const st of steps) {
    current = runStep(st.type, current, pattern);
    values.push(current);
  }

  const allClosed = steps.every((st) => !st.open);
  const update = (fn: (prev: StepState[]) => StepState[]) => setSteps(fn);
  const move = (i: number, d: -1 | 1) =>
    update((prev) => {
      const next = [...prev];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
  const add = (type: StepType) => {
    update((prev) => [...prev, { id: nextId.current++, type, open: true }]);
    setMenuOpen(false);
  };
  const reset = () => {
    setSteps(initialSteps);
    setPattern(DEFAULT_PATTERN);
    setBits(16);
    setMenuOpen(false);
  };

  const summary = (type: StepType) =>
    type === 'regex' ? pattern : type === 'number' ? 'text → number' : `${bits}-bit`;

  const body = (type: StepType) => {
    if (type === 'regex') {
      return (
        <label className="flex items-center gap-3 text-sm text-ink-2">
          <span>Pattern</span>
          <input
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            spellCheck={false}
            className="flex-1 min-w-0 rounded-lg border border-line bg-canvas px-3 py-1.5 font-mono text-sm text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </label>
      );
    }
    if (type === 'number') {
      return <p className="text-sm text-ink-2">Keeps only digits, “.” and “-”, then reads the result as a number.</p>;
    }
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm text-ink-2">
        <span>Counter size</span>
        <span className="inline-flex rounded-lg border border-line bg-canvas p-0.5" role="radiogroup" aria-label="Counter size">
          {([16, 32] as const).map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              aria-checked={bits === b}
              onClick={() => setBits(b)}
              className={`rounded-md px-3 py-1 cursor-pointer transition-colors ${bits === b ? 'bg-surface font-medium text-ink' : 'text-ink-3 hover:text-ink'}`}
            >
              {b}-bit
            </button>
          ))}
        </span>
        <span className="text-xs text-ink-3">Carries on past {bits === 16 ? '65,535' : '4,294,967,295'}</span>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-sm" aria-label="Example conversion list">
      <div className="px-4 py-3 bg-surface border-b border-line rounded-t-2xl flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <CardLabel>Raw value · MQTT</CardLabel>
          <p className="text-sm text-ink-2 truncate mt-0.5">line1/press3/status</p>
        </div>
        <Mono>"{RAW_PAYLOAD}"</Mono>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-end gap-3 mb-2 text-xs">
          {dirty && (
            <button type="button" onClick={reset} className="text-accent hover:text-accent-hover font-medium cursor-pointer">
              Reset example
            </button>
          )}
          {steps.length > 0 && (
            <button
              type="button"
              onClick={() => update((prev) => prev.map((st) => ({ ...st, open: allClosed })))}
              className="inline-flex items-center gap-1.5 text-ink-3 hover:text-ink cursor-pointer"
            >
              <ChevronsDownUp className="w-3.5 h-3.5" />
              {allClosed ? 'Expand all' : 'Collapse all'}
            </button>
          )}
        </div>

        {steps.map((st, i) => {
          const meta = stepMeta[st.type];
          return (
            <div key={st.id}>
              <div className="rounded-xl border border-line bg-surface/70">
                <div className="flex items-center gap-1 px-2 py-1.5">
                  <GripVertical className="w-4 h-4 text-line-strong flex-shrink-0" aria-hidden />
                  <button
                    type="button"
                    onClick={() => update((prev) => prev.map((x) => (x.id === st.id ? { ...x, open: !x.open } : x)))}
                    aria-expanded={st.open}
                    className="flex items-center gap-2.5 min-w-0 flex-1 rounded-md px-1 py-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                  >
                    <ChevronDown className={`w-4 h-4 text-ink-3 flex-shrink-0 transition-transform ${st.open ? '' : '-rotate-90'}`} />
                    <meta.icon className="w-4 h-4 text-ink-3 flex-shrink-0" strokeWidth={1.75} />
                    <span className="text-sm font-semibold text-ink underline decoration-dotted decoration-ink-3/60 underline-offset-4 whitespace-nowrap">
                      {meta.name}
                    </span>
                    <span className="font-mono text-xs text-ink-3 truncate min-w-0">{summary(st.type)}</span>
                  </button>
                  <span className="flex items-center flex-shrink-0">
                    <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${meta.name} up`} title="Move up">
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button type="button" className={iconBtn} onClick={() => move(i, 1)} disabled={i === steps.length - 1} aria-label={`Move ${meta.name} down`} title="Move down">
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className={`${iconBtn} hidden sm:block`}
                      onClick={() => update((prev) => [...prev.slice(0, i + 1), { ...st, id: nextId.current++ }, ...prev.slice(i + 1)])}
                      aria-label={`Duplicate ${meta.name}`}
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      onClick={() => update((prev) => prev.filter((x) => x.id !== st.id))}
                      aria-label={`Delete ${meta.name}`}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </span>
                </div>
                {st.open && <div className="border-t border-line px-3 py-3">{body(st.type)}</div>}
              </div>

              <div className="flex flex-col items-center">
                <span className="h-2 w-px bg-line-strong" />
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas pl-3 pr-1 py-1">
                  <span className="text-xs font-medium uppercase tracking-wider text-ink-3">After {meta.name}</span>
                  <ValuePill value={values[i]} />
                </span>
                <span className="h-2 w-px bg-line-strong" />
              </div>
            </div>
          );
        })}

        {steps.length === 0 && (
          <p className="text-center text-sm text-ink-3 py-4">No conversions — the raw value is sent as-is.</p>
        )}

        <div
          className="relative flex justify-center"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as HTMLElement | null)) setMenuOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            onKeyDown={(e) => e.key === 'Escape' && setMenuOpen(false)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-surface cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add conversion
          </button>
          {menuOpen && (
            <div role="menu" className="absolute top-full mt-1 z-20 w-52 rounded-lg border border-line bg-canvas p-1 shadow-lg">
              {(Object.keys(stepMeta) as StepType[]).map((type) => {
                const Icon = stepMeta[type].icon;
                return (
                  <button
                    key={type}
                    type="button"
                    role="menuitem"
                    onClick={() => add(type)}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm text-ink-2 hover:bg-surface hover:text-ink cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-ink-3" strokeWidth={1.75} />
                    {stepMeta[type].name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* Mapping mockup — mirrors the in-app mapping view: connection(s) feeding data
 * points, each sent to Factory Flow. Interactive: toggle a data point to stop
 * sending it; enabled values tick live. Fixed geometry so the SVG lines meet
 * each box.
 *
 * One source: it fans out to every data point (the default, used on the homepage).
 * Several sources: source i is wired straight to data point i. */

export type MappingSource = { logo: string; name: string; address: string };

export type MappingPoint = {
  id: string;
  name: string;
  machine: string;
  field: string;
  /** Starting value; ignored when sumOf is set */
  start?: number;
  /** Next value each tick; defaults to +1 about half the time */
  tick?: (n: number) => number;
  /** Shown as the sum of these other points */
  sumOf?: string[];
  /** Other machines on the same connection, shown as "+N" */
  more?: number;
  /** Not sending, with the reason shown in place of the value */
  problem?: string;
  /** Shown as small badges on the data point, with details on hover */
  conversions?: PointStep[];
  checks?: PointStep[];
};

export type PointStep = { name: string; setting: string };

type HoveredPoint = { point: MappingPoint; rect: DOMRect };

/* Conversions and checks for one data point, shown on hover of its badges. */
function PointStepsCard({ hovered }: { hovered: HoveredPoint }) {
  const { point, rect } = hovered;
  const conv = point.conversions ?? [];
  const checks = point.checks ?? [];
  return (
    <FloatingPanel rect={rect} width={340} estimatedHeight={90 + (conv.length + checks.length) * 26}>
      <div className="px-3 py-2 border-b border-line bg-surface">
        <p className="text-xs font-semibold text-ink">{point.name}</p>
        <p className="font-mono text-[11px] text-ink-3">
          {point.machine} › {point.field}
        </p>
      </div>
      {conv.length > 0 && (
        <div className="px-3 py-2.5">
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
            <SlidersHorizontal className="w-3 h-3" strokeWidth={2} />
            Conversions
          </p>
          <ol className="space-y-1">
            {conv.map((c, i) => (
              <li key={c.name} className="flex items-baseline gap-2 text-xs">
                <span className="w-3 text-ink-3 tabular-nums">{i + 1}</span>
                <span className="text-ink">{c.name}</span>
                <span className="ml-auto font-mono text-[11px] text-ink-3 truncate">{c.setting}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {checks.length > 0 && (
        <div className={`px-3 py-2.5 ${conv.length ? 'border-t border-line' : ''}`}>
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
            <ListChecks className="w-3 h-3" strokeWidth={2} />
            Checks
          </p>
          <ul className="space-y-1">
            {checks.map((c) => (
              <li key={c.name} className="flex items-baseline gap-2 text-xs">
                <Check className="w-3 h-3 text-run flex-shrink-0 translate-y-0.5" strokeWidth={2.5} />
                <span className="text-ink">{c.name}</span>
                <span className="ml-auto text-[11px] text-ink-3 truncate">{c.setting}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </FloatingPanel>
  );
}

const DEFAULT_SOURCES: MappingSource[] = [{ logo: '/influxdb-logo.svg', name: 'InfluxDB', address: '10.0.4.12:8086' }];

const DEFAULT_POINTS: MappingPoint[] = [
  { id: 'good', name: 'Part Count Good', machine: 'Press 1', field: 'part_count_good', start: 1182, tick: (n) => n + 1 + Math.floor(Math.random() * 2) },
  { id: 'bad', name: 'Part Count Bad', machine: 'Press 1', field: 'part_count_scrap', start: 14, tick: (n) => n + (Math.random() < 0.15 ? 1 : 0) },
  { id: 'total', name: 'Part Count Total', machine: 'Press 1', field: 'part_count_total', sumOf: ['good', 'bad'] },
];

const defaultTick = (n: number) => n + (Math.random() < 0.5 ? 1 : 0);

const DP_H = 58;
const DP_GAP = 10;
const stackHeight = (n: number) => n * DP_H + (n - 1) * DP_GAP;
const dpCentre = (i: number) => i * (DP_H + DP_GAP) + DP_H / 2;
const MAP_LINK_W = 40;

function MapLinks({ mode, active }: { mode: 'fanOut' | 'fanIn' | 'straight'; active: boolean[] }) {
  const h = stackHeight(active.length);
  const mid = h / 2;
  const w = MAP_LINK_W;
  return (
    <svg aria-hidden width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" className="hidden sm:block flex-shrink-0">
      {active.map((on, i) => {
        const y = dpCentre(i);
        const [y0, y1] = mode === 'fanOut' ? [mid, y] : mode === 'fanIn' ? [y, mid] : [y, y];
        const d = `M0 ${y0} C${w / 2} ${y0} ${w / 2} ${y1} ${w} ${y1}`;
        return (
          <path
            key={i}
            d={d}
            className="transition-opacity duration-300"
            style={{ opacity: on ? 1 : 0.4 }}
            stroke={on ? 'var(--color-accent)' : 'var(--color-line-strong)'}
            strokeOpacity={on ? 0.45 : 1}
            strokeWidth="1.5"
            strokeDasharray={on ? undefined : '3 3'}
          />
        );
      })}
    </svg>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={`w-8 h-[18px] rounded-full p-0.5 flex flex-shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${on ? 'bg-accent justify-end' : 'bg-line-strong justify-start'}`}
    >
      <span className="w-3.5 h-3.5 rounded-full bg-white shadow-sm" />
    </button>
  );
}

function SourceBox({ source, compact, problem }: { source: MappingSource; compact?: boolean; problem?: boolean }) {
  return (
    <div
      className={`min-w-0 rounded-xl border border-line bg-canvas shadow-sm px-3 flex items-center gap-2.5 ${compact ? '' : 'flex-1 py-2.5'}`}
      style={compact ? { height: DP_H } : undefined}
    >
      <img src={source.logo} alt={source.name} className={`${compact ? 'w-6 h-6' : 'w-7 h-7'} object-contain flex-shrink-0`} loading="lazy" />
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <span className="truncate">{source.name}</span>
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${problem ? 'bg-idle' : 'bg-run'}`} title={problem ? 'Not responding' : 'Connected'} />
        </p>
        <p className="mt-0.5 flex items-center gap-1 font-mono text-xs text-ink-3 min-w-0">
          <Lock className="w-3 h-3 flex-shrink-0" strokeWidth={2} />
          <span className="truncate" title={source.address}>{source.address}</span>
        </p>
      </div>
    </div>
  );
}

export function MappingExample({ sources = DEFAULT_SOURCES, points = DEFAULT_POINTS }: { sources?: MappingSource[]; points?: MappingPoint[] } = {}) {
  const multi = sources.length > 1;
  const allOn = points.map(() => true);
  const [enabled, setEnabled] = useState<boolean[]>(allOn);
  const [hoveredPoint, setHoveredPoint] = useState<HoveredPoint | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(points.filter((p) => !p.sumOf).map((p) => [p.id, p.start ?? 0])),
  );

  // Simulate the machines producing parts.
  useEffect(() => {
    const t = setInterval(() => {
      setCounts((c) => Object.fromEntries(points.filter((p) => !p.sumOf).map((p) => [p.id, p.problem ? c[p.id] : (p.tick ?? defaultTick)(c[p.id])])));
    }, 2000);
    return () => clearInterval(t);
  }, [points]);

  // A scroll moves the badge away from its card, so just hide it.
  useEffect(() => {
    if (!hoveredPoint) return;
    const hide = () => setHoveredPoint(null);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [hoveredPoint]);

  const valueOf = (p: MappingPoint) => (p.sumOf ? p.sumOf.reduce((n, id) => n + (counts[id] ?? 0), 0) : counts[p.id]);
  const active = points.map((p, i) => enabled[i] && !p.problem);
  const machines = points.reduce((n, p) => n + 1 + (p.more ?? 0), 0);
  const sending = points.reduce((n, p, i) => n + (active[i] ? 1 + (p.more ?? 0) : 0), 0);
  const dirty = enabled.some((on) => !on);
  const toggle = (i: number) => setEnabled((prev) => prev.map((on, j) => (j === i ? !on : on)));
  const reset = () => setEnabled(allOn);

  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-sm p-5 md:p-6" aria-label="Example data mapping">
      <div className="hidden sm:flex mb-3">
        <div className="flex-1"><CardLabel>{multi ? 'Connections' : 'Connection'}</CardLabel></div>
        <div style={{ width: MAP_LINK_W }} />
        <div className="flex-[1.6] flex items-center justify-between gap-2">
          <CardLabel>Data points</CardLabel>
          {dirty && (
            <button type="button" onClick={reset} className="text-xs text-accent hover:text-accent-hover font-medium cursor-pointer">
              Reset example
            </button>
          )}
        </div>
        <div style={{ width: MAP_LINK_W }} />
        <div className="w-28"><CardLabel>Destination</CardLabel></div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-0">
        {/* Connection(s) */}
        {multi ? (
          <div className="hidden sm:flex flex-1 min-w-0 flex-col" style={{ gap: DP_GAP }}>
            {sources.map((src, i) => (
              <SourceBox key={src.name} source={src} compact problem={!!points[i]?.problem} />
            ))}
          </div>
        ) : (
          <SourceBox source={sources[0]} />
        )}

        <MapLinks mode={multi ? 'straight' : 'fanOut'} active={active} />

        {/* Data points. Phones: a rail runs from the connection down to Factory Flow, branching into each point. */}
        <div className="relative pl-9 sm:pl-0 flex-[1.6] min-w-0 flex flex-col" style={{ gap: DP_GAP }}>
          <span aria-hidden className={`sm:hidden absolute left-5 -top-3 -bottom-3 border-l-[1.5px] ${sending ? 'border-accent/45' : 'border-dashed border-line-strong'}`} />
          {points.map((d, i) => {
            const on = enabled[i];
            const src = multi ? sources[i] : undefined;
            return (
              <div
                key={d.id}
                className={`relative rounded-xl border border-line bg-canvas shadow-sm px-3 flex items-center gap-3 ${src ? 'py-2.5 sm:py-0 sm:h-[58px]' : ''}`}
                style={src ? undefined : { height: DP_H }}
              >
                <span
                  aria-hidden
                  className={`sm:hidden absolute -left-[17px] top-1/2 w-4 border-t-[1.5px] transition-colors ${active[i] ? 'border-accent/45' : 'border-dashed border-line-strong'}`}
                />
                <Toggle on={on} onChange={() => toggle(i)} label={`Send ${d.name} for ${d.machine}`} />
                <div className={`min-w-0 flex-1 transition-opacity ${on ? '' : 'opacity-50'}`}>
                  {/* Phones have no connections column, so show the source here. */}
                  {src && (
                    <p className="sm:hidden mb-1 flex items-center gap-1.5 text-xs text-ink-3 min-w-0">
                      <img src={src.logo} alt="" className="w-3.5 h-3.5 object-contain flex-shrink-0" loading="lazy" />
                      <span className="font-mono truncate">{src.address}</span>
                    </p>
                  )}
                  <p className="text-sm font-semibold text-ink truncate">
                    {d.name}
                    {d.more ? <span className="ml-1.5 font-normal text-xs text-ink-3 tabular-nums">+{d.more} machines</span> : null}
                  </p>
                  <p className="font-mono text-xs text-ink-3 truncate">
                    {d.machine} › {d.field}
                  </p>
                </div>
                {!!(d.conversions?.length || d.checks?.length) && (
                  <span
                    tabIndex={0}
                    aria-label={`${d.machine}: ${d.conversions?.length ?? 0} conversions, ${d.checks?.length ?? 0} checks. Show details`}
                    onMouseEnter={(e) => setHoveredPoint({ point: d, rect: e.currentTarget.getBoundingClientRect() })}
                    onFocus={(e) => setHoveredPoint({ point: d, rect: e.currentTarget.getBoundingClientRect() })}
                    onMouseLeave={() => setHoveredPoint(null)}
                    onBlur={() => setHoveredPoint(null)}
                    className={`inline-flex items-center gap-1 flex-shrink-0 rounded-md p-0.5 cursor-help transition-opacity hover:ring-2 hover:ring-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${on ? '' : 'opacity-50'}`}
                  >
                    {!!d.conversions?.length && (
                      <span className="inline-flex items-center gap-0.5 rounded border border-line bg-surface px-1 py-0.5 text-[11px] text-ink-2 tabular-nums" title="Conversions">
                        <SlidersHorizontal className="w-3 h-3" strokeWidth={2} />
                        {d.conversions.length}
                      </span>
                    )}
                    {!!d.checks?.length && (
                      <span className="inline-flex items-center gap-0.5 rounded border border-line bg-surface px-1 py-0.5 text-[11px] text-ink-2 tabular-nums" title="Checks">
                        <ListChecks className="w-3 h-3" strokeWidth={2} />
                        {d.checks.length}
                      </span>
                    )}
                  </span>
                )}
                {!on ? (
                  <span className="rounded-full border border-dashed border-line-strong px-2 py-0.5 text-xs text-ink-3 flex-shrink-0">Off</span>
                ) : d.problem ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 whitespace-nowrap flex-shrink-0">{d.problem}</span>
                ) : (
                  <span key={valueOf(d)} className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-xs font-semibold text-ink tabular-nums flex-shrink-0">
                    {valueOf(d).toLocaleString('en-US')}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <MapLinks mode="fanIn" active={active} />

        {/* Destination */}
        <div className="sm:w-28 flex-shrink-0 rounded-xl border border-line bg-canvas shadow-sm px-3 py-3 flex sm:flex-col items-center gap-2 sm:gap-1.5 sm:text-center">
          <FactoryFlowMark className="w-6 h-6 text-ink" />
          <p className="text-sm font-semibold text-ink leading-tight">Factory Flow</p>
          <p className="flex items-center gap-1.5 text-xs text-ink-2">
            <span className={`w-1.5 h-1.5 rounded-full ${sending ? 'bg-run' : 'bg-idle'}`} />
            {sending ? 'Online' : 'Not sending'}
          </p>
          <p className="text-xs text-ink-3 tabular-nums">
            {sending} of {machines} sending
          </p>
        </div>
      </div>

      {hoveredPoint && <PointStepsCard hovered={hoveredPoint} />}

      {dirty && (
        <div className="sm:hidden mt-3 text-center">
          <button type="button" onClick={reset} className="text-xs text-accent hover:text-accent-hover font-medium cursor-pointer">
            Reset example
          </button>
        </div>
      )}
    </div>
  );
}

/* Checks list mockup — mirrors the in-app checks editor. Static (decorative controls). */

const stroke = { fill: 'none', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const GREY = 'var(--color-ink-3)';
const HOT = 'var(--color-idle)';

function Thumb({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return (
    <span className={`w-14 h-9 rounded-md border border-line bg-surface flex items-center justify-center flex-shrink-0 ${muted ? 'opacity-50' : ''}`}>
      {children}
    </span>
  );
}

const chartThumb = (paths: ReactNode) => (
  <svg viewBox="0 0 48 24" className="w-12 h-6" aria-hidden>
    {paths}
  </svg>
);

type CheckRow = {
  name: string;
  setting: string;
  state: 'on' | 'off' | 'locked';
  thumb: ReactNode;
};

const iconThumb = (Icon: typeof Hash) => <Icon className="w-4 h-4 text-ink-2" strokeWidth={1.75} />;

const checkRows: CheckRow[] = [
  {
    name: 'Allowed range',
    setting: 'Min 0 · Block',
    state: 'on',
    thumb: chartThumb(
      <>
        <path d="M2 5 H46 M2 19 H46" stroke={GREY} strokeWidth="0.75" strokeDasharray="2 2" fill="none" />
        <path d="M3 14 L12 13 L19 14 L26 11" stroke={GREY} {...stroke} />
        <path d="M26 11 L32 4 L38 12" stroke={HOT} {...stroke} />
        <path d="M38 12 L45 13" stroke={GREY} {...stroke} />
      </>,
    ),
  },
  {
    name: 'Never decreases',
    setting: 'Reset to 0 allowed · Warn',
    state: 'on',
    thumb: chartThumb(
      <>
        <path d="M3 18 H11 V14 H19 V10 H27 V8" stroke={GREY} {...stroke} />
        <path d="M27 8 V17 H35" stroke={HOT} {...stroke} />
      </>,
    ),
  },
  {
    name: 'Maximum rate of change',
    setting: '≤ 6,000/min · Warn',
    state: 'on',
    thumb: chartThumb(
      <>
        <path d="M3 19 L22 15" stroke={GREY} {...stroke} />
        <path d="M22 15 L28 5" stroke={HOT} {...stroke} />
        <path d="M28 5 H45" stroke={GREY} {...stroke} />
      </>,
    ),
  },
  {
    name: "Hasn't changed",
    setting: 'Off',
    state: 'off',
    thumb: chartThumb(
      <>
        <path d="M3 16 L9 9 L14 15 H36" stroke={GREY} {...stroke} />
        <circle cx="41" cy="9" r="3.5" stroke={GREY} strokeWidth="1.25" fill="none" />
        <path d="M41 7.5 V9 L42 10" stroke={GREY} strokeWidth="1.25" fill="none" strokeLinecap="round" />
      </>,
    ),
  },
  { name: 'Read succeeded', setting: 'Always on · Block', state: 'locked', thumb: iconThumb(Unplug) },
  { name: 'Has a value', setting: 'Always on · Block', state: 'locked', thumb: iconThumb(Ban) },
  { name: 'Is a whole number', setting: 'Always on · Block', state: 'locked', thumb: iconThumb(Hash) },
  { name: 'Sent with Total parts', setting: 'Always on · Block', state: 'locked', thumb: iconThumb(Link2) },
];

const checkDetails: Record<string, { detail: string; onSetting?: string }> = {
  'Allowed range': { detail: 'Blocks any value below 0 before it is sent.' },
  'Never decreases': { detail: 'Warns if the count goes down. A reset to 0 is allowed, e.g. at a shift change.' },
  'Maximum rate of change': { detail: 'Warns if the count rises faster than 6,000 per minute — usually a bad read.' },
  "Hasn't changed": { detail: 'Warns if the value stays the same for too long, e.g. a frozen sensor.', onSetting: 'No change for 10 min · Warn' },
  'Read succeeded': { detail: "Blocks the value if the source couldn't be read." },
  'Has a value': { detail: 'Blocks empty values.' },
  'Is a whole number': { detail: 'Blocks values with decimals — part counts must be whole.' },
  'Sent with Total parts': { detail: 'Blocks this value unless it arrives together with Total parts.' },
};

export function ChecksExample() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(checkRows.map((c) => [c.name, c.state !== 'off'])),
  );
  const [openRow, setOpenRow] = useState<string | null>(null);
  const passed = Object.values(enabled).filter(Boolean).length;

  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-sm overflow-hidden" aria-label="Example data quality checks">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-run/10 border-b border-line text-sm font-medium text-green-800" aria-live="polite">
        <CircleCheck className="w-4 h-4 text-run" strokeWidth={2} />
        All {passed} checks passed
      </div>
      <ul className="divide-y divide-line">
        {checkRows.map((c) => {
          const locked = c.state === 'locked';
          const on = enabled[c.name];
          const open = openRow === c.name;
          const info = checkDetails[c.name];
          const setting = on ? (c.state === 'off' ? info.onSetting ?? c.setting : c.setting) : 'Off';
          return (
            <li key={c.name}>
              <div className="flex items-center gap-3 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenRow(open ? null : c.name)}
                  aria-expanded={open}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                >
                  <ChevronRight className={`w-4 h-4 text-ink-3 flex-shrink-0 transition-transform ${open ? 'rotate-90' : ''}`} />
                  <Thumb muted={!on}>{c.thumb}</Thumb>
                  <span className={`min-w-0 flex-1 transition-opacity ${on ? '' : 'opacity-60'}`}>
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <span className="truncate">{c.name}</span>
                      {locked && <Lock className="w-3.5 h-3.5 text-ink-3 flex-shrink-0" strokeWidth={1.75} />}
                    </span>
                    <span className="block text-xs text-ink-3 truncate">{setting}</span>
                  </span>
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={c.name}
                  disabled={locked}
                  title={locked ? 'Always on' : undefined}
                  onClick={() => setEnabled((prev) => ({ ...prev, [c.name]: !prev[c.name] }))}
                  className={`relative inline-flex w-9 h-5 rounded-full flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                    locked ? 'bg-accent/40 cursor-not-allowed' : on ? 'bg-accent cursor-pointer' : 'bg-line cursor-pointer'
                  }`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
                </button>
              </div>
              {open && <p className="px-4 pb-3 pl-[5.25rem] text-sm text-ink-2 leading-relaxed">{info.detail}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* Send diagram — isolated network segments, each gateway connecting outbound
 * over TLS to Factory Flow. Fixed geometry so the SVG lines meet each box. */

const segments = ['Press line', 'CNC cell', 'Utilities'];

const ROW_H = 60;
const ROW_GAP = 14;
const STACK_H = segments.length * ROW_H + (segments.length - 1) * ROW_GAP;
const LINK_W = 112;
const LOCK_X = 22;
const rowCentre = (i: number) => i * (ROW_H + ROW_GAP) + ROW_H / 2;

function LockBadge({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span
      className={`w-6 h-6 rounded-full border border-line bg-canvas shadow-sm flex items-center justify-center ${className}`}
      style={style}
      title="TLS encrypted"
    >
      <Lock className="w-3 h-3 text-accent" strokeWidth={2.25} />
    </span>
  );
}

function SegmentBox({ network }: { network: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line-strong bg-canvas/60 px-3 flex items-center gap-3" style={{ height: ROW_H }}>
      <div className="w-8 h-8 rounded-lg bg-accent-soft flex items-center justify-center flex-shrink-0">
        <FactoryFlowMark className="w-5 h-5 text-accent" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink leading-tight">Gateway</p>
        <p className="text-xs text-ink-3 truncate">{network} network</p>
      </div>
    </div>
  );
}

function ServerNode() {
  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-sm px-5 py-5 flex flex-col items-center text-center gap-3 sm:w-40 flex-shrink-0">
      <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center shadow-sm">
        <FactoryFlowMark className="w-7 h-7 text-white" />
      </div>
      <div>
        <p className="text-sm font-semibold text-ink">Factory Flow</p>
        <p className="text-xs text-ink-3 mt-0.5">Cloud or self-hosted</p>
      </div>
    </div>
  );
}

export function SendExample() {
  const mid = STACK_H / 2;
  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-sm p-5 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center">
        {/* Isolated segments. Phones: a rail joins them on the left and runs down into the encrypted link. */}
        <div className="relative pl-9 sm:pl-0 flex flex-col flex-1 min-w-0" style={{ gap: ROW_GAP }}>
          <span aria-hidden className="sm:hidden absolute left-[19.25px] bottom-0 border-l-[1.5px] border-line-strong" style={{ top: ROW_H / 2 }} />
          {segments.map((n) => (
            <div key={n} className="relative">
              <span aria-hidden className="sm:hidden absolute -left-4 top-1/2 w-4 border-t-[1.5px] border-line-strong" />
              <SegmentBox network={n} />
            </div>
          ))}
        </div>

        {/* Encrypted outbound links (desktop) */}
        <div className="relative hidden sm:block flex-shrink-0" style={{ width: LINK_W, height: STACK_H }}>
          <svg aria-hidden width={LINK_W} height={STACK_H} viewBox={`0 0 ${LINK_W} ${STACK_H}`} fill="none" className="absolute inset-0">
            {segments.map((_, i) => {
              const y = rowCentre(i);
              return (
                <path
                  key={i}
                  d={`M0 ${y} H${LOCK_X + 14} C${LINK_W * 0.72} ${y} ${LINK_W * 0.6} ${mid} ${LINK_W - 4} ${mid}`}
                  stroke="var(--color-line-strong)"
                  strokeWidth="1.5"
                />
              );
            })}
            <path d={`M${LINK_W - 9} ${mid - 4} L${LINK_W - 3} ${mid} L${LINK_W - 9} ${mid + 4}`} stroke="var(--color-ink-3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {segments.map((n, i) => (
            <LockBadge key={n} className="absolute" style={{ left: LOCK_X - 12, top: rowCentre(i) - 12 }} />
          ))}
        </div>

        {/* Encrypted link (mobile) — continues the rail at the same x */}
        <div className="sm:hidden ml-2 w-6 flex flex-col items-center">
          <span className="w-[1.5px] h-4 bg-line-strong" />
          <LockBadge />
          <span className="w-[1.5px] h-4 bg-line-strong" />
        </div>

        <ServerNode />
      </div>

      <div className="mt-5 pt-4 border-t border-line flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
          TLS encrypted
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ArrowRight className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
          Outbound only
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Ban className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
          No inbound ports
        </span>
      </div>
    </div>
  );
}

/* Logs mockup — mirrors the in-app Logs view.
 * Interactive: level/source filters, click the error/warning counts to filter,
 * copy a line. Export / Clear are decorative. */

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
type LogSource = 'App' | 'Server' | 'Collector' | 'Connection';
type LogRow = { time: string; level: LogLevel; source: LogSource; conn: string; message: string };

const LOG_LEVELS: LogLevel[] = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
const LOG_SOURCES: LogSource[] = ['App', 'Server', 'Collector', 'Connection'];

const logRows: LogRow[] = [
  { time: '9:42:18 AM', level: 'INFO',  source: 'Server',     conn: 'press3', message: 'Sent Total parts = 1234 to Factory Flow' },
  { time: '9:42:17 AM', level: 'DEBUG', source: 'Collector',  conn: 'press3', message: 'Read "count=1,234 pcs;state=RUN" → 1234' },
  { time: '9:42:17 AM', level: 'INFO',  source: 'Collector',  conn: 'press3', message: 'Collector press3 (MQTT): running' },
  { time: '9:41:02 AM', level: 'INFO',  source: 'Connection', conn: 'line1',  message: 'Connection line1 (MQTT): connected' },
  { time: '9:40:55 AM', level: 'WARN',  source: 'Connection', conn: 'line1',  message: 'Connection line1 (MQTT): disconnected' },
  { time: '9:31:40 AM', level: 'WARN',  source: 'Collector',  conn: 'press3', message: 'Never decreases: 1180 → 12' },
  { time: '9:12:30 AM', level: 'INFO',  source: 'App',        conn: 'press3', message: 'Mapping saved: Total parts → press3' },
  { time: '8:58:03 AM', level: 'ERROR', source: 'Connection', conn: 'cnc02',  message: 'Connection cnc02 (MTConnect): error — fetch failed' },
];

const levelBadge: Record<LogLevel, string> = {
  INFO: 'bg-accent-soft text-accent',
  WARN: 'bg-amber-100 text-amber-700',
  ERROR: 'bg-fault/10 text-fault',
  DEBUG: 'bg-surface text-ink-3',
};

const rowTint: Record<LogLevel, string> = {
  INFO: '',
  WARN: 'bg-amber-50/70',
  ERROR: 'bg-fault/[0.04]',
  DEBUG: '',
};

const rowKey = (r: LogRow) => `${r.time}|${r.message}`;
const logLine = (r: LogRow) => `${r.time}  ${r.level}  [${r.source}] ${r.conn}  ${r.message}`;

function FilterSelect({
  label,
  value,
  options,
  onChange,
  className = '',
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <label className={`items-center gap-1.5 ${className}`}>
      <span className="text-ink-3">{label}:</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none rounded-md border border-line bg-canvas pl-2 pr-7 py-1 text-ink cursor-pointer focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-3" />
      </span>
    </label>
  );
}

export function ActivityLogExample() {
  const [level, setLevel] = useState('All');
  const [source, setSource] = useState('All');
  const [copied, setCopied] = useState<string | null>(null);

  const all = logRows;
  const rows = all.filter((r) => (level === 'All' || r.level === level) && (source === 'All' || r.source === source));
  const errors = all.filter((r) => r.level === 'ERROR').length;
  const warnings = all.filter((r) => r.level === 'WARN').length;

  const toggleLevel = (l: LogLevel) => setLevel((cur) => (cur === l ? 'All' : l));

  const copy = async (r: LogRow) => {
    try {
      await navigator.clipboard.writeText(logLine(r));
    } catch {
      /* clipboard unavailable — still show feedback */
    }
    const k = rowKey(r);
    setCopied(k);
    window.setTimeout(() => setCopied((c) => (c === k ? null : c)), 1500);
  };

  const pill = 'rounded px-1.5 py-0.5 text-xs cursor-pointer transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-sm overflow-hidden" aria-label="Example gateway logs">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line text-sm">
        <ChevronDown className="w-4 h-4 text-ink-3" aria-hidden />
        <span className="font-semibold text-ink-2">Logs</span>
        <button type="button" onClick={() => toggleLevel('ERROR')} aria-pressed={level === 'ERROR'} className={`${pill} bg-fault/10 text-fault ${level === 'ERROR' ? 'ring-2 ring-fault/30' : ''}`}>
          {errors} error{errors === 1 ? '' : 's'}
        </button>
        <button type="button" onClick={() => toggleLevel('WARN')} aria-pressed={level === 'WARN'} className={`${pill} bg-amber-100 text-amber-700 ${level === 'WARN' ? 'ring-2 ring-amber-400/40' : ''}`}>
          {warnings} warning{warnings === 1 ? '' : 's'}
        </button>
        <span className="hidden sm:inline text-xs text-ink-3">({all.length} entries)</span>
        <span className="ml-auto flex items-center gap-3 text-xs text-ink-2">
          {/* Look and feel only — no action in the mockup. */}
          <button type="button" className="inline-flex items-center gap-1 hover:text-ink cursor-pointer">
            <DownloadIcon className="w-3.5 h-3.5" />
            Export
          </button>
          <button type="button" className="hidden sm:inline-flex items-center gap-1 hover:text-ink cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 bg-surface border-b border-line text-xs">
        <FilterSelect label="Level" value={level} options={['All', ...LOG_LEVELS]} onChange={setLevel} className="inline-flex" />
        <FilterSelect label="Source" value={source} options={['All', ...LOG_SOURCES]} onChange={setSource} className="inline-flex" />
      </div>

      {/* Rows */}
      {rows.length > 0 ? (
        <ul className="divide-y divide-line font-mono text-xs">
          {rows.map((r) => (
            <li key={rowKey(r)} className={`flex items-center gap-2.5 px-4 py-2 ${rowTint[r.level]}`}>
              <button
                type="button"
                onClick={() => copy(r)}
                aria-label={`Copy log line from ${r.time}`}
                title="Copy"
                className="text-ink-3 hover:text-ink flex-shrink-0 cursor-pointer"
              >
                {copied === rowKey(r) ? <Check className="w-3.5 h-3.5 text-run" strokeWidth={2.5} /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <span className="text-ink-2 tabular-nums whitespace-nowrap flex-shrink-0">{r.time}</span>
              <span className={`rounded px-1.5 py-0.5 flex-shrink-0 ${levelBadge[r.level]}`}>{r.level}</span>
              <span className={`hidden sm:inline rounded px-1.5 py-0.5 flex-shrink-0 ${r.source === 'Connection' ? 'bg-idle/10 text-idle' : 'bg-surface text-ink-2'}`}>
                {r.source}
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-ink-3 flex-shrink-0">
                <Plug className="w-3.5 h-3.5" strokeWidth={1.75} />
                {r.conn}
              </span>
              <span className="text-ink truncate min-w-0">{r.message}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="px-4 py-8 text-center text-sm text-ink-3">
          No entries match these filters.{' '}
          <button
            type="button"
            onClick={() => {
              setLevel('All');
              setSource('All');
            }}
            className="font-medium text-accent hover:text-accent-hover cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
