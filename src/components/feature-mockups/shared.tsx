import type { ReactNode } from 'react';

/*
 * Shared pieces for the Features showcase mockups, so every panel looks and
 * behaves the same: light canvas, one header style, 12-hour time, status tones,
 * and an edge-aware tooltip.
 */

/** Shift runs 6:00 AM → 2:00 PM (480 min). */
export const SHIFT_START = 6 * 60;
export const SHIFT_LEN = 8 * 60;

/** Minutes since midnight → "9:20 AM". */
export function clock(minutes: number) {
  const m = Math.round(minutes);
  const h24 = Math.floor(m / 60) % 24;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m % 60).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

/** Minutes → "1h 12m" / "7m". */
export function duration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

export const SHIFT_TICKS = ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM'];

export type Tone = 'run' | 'idle' | 'fault';
export const toneText: Record<Tone, string> = { run: 'text-run', idle: 'text-idle', fault: 'text-fault' };
export const toneBg: Record<Tone, string> = { run: 'bg-run', idle: 'bg-idle', fault: 'bg-fault' };
export const toneVar: Record<Tone, string> = {
  run: 'var(--color-run)',
  idle: 'var(--color-idle)',
  fault: 'var(--color-fault)',
};

/** Higher-is-better metric → tone. */
export function toneFor(value: number, good: number, warn: number): Tone {
  return value >= good ? 'run' : value >= warn ? 'idle' : 'fault';
}

/** Smooth line through points (Catmull-Rom → cubic Bézier). */
export function smoothPath(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function MockupShell({ children }: { children: ReactNode }) {
  return (
    <div className="w-full h-full p-4 sm:p-5 md:p-7 flex flex-col gap-3 sm:gap-4 md:gap-5 overflow-hidden select-none bg-canvas">
      {children}
    </div>
  );
}

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-run/10 px-2 py-0.5 text-[11px] font-medium text-run">
      <span className="w-1.5 h-1.5 rounded-full bg-run animate-pulse motion-reduce:animate-none" />
      Live
    </span>
  );
}

export function PanelHeader({ title, subtitle, right = <LiveBadge /> }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-2 whitespace-nowrap">{title}</span>
        {subtitle && <span className="text-xs text-ink-3 truncate">· {subtitle}</span>}
      </div>
      {right}
    </div>
  );
}

export function MiniLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-[11px] uppercase tracking-wider text-ink-3 ${className}`}>{children}</p>;
}

/**
 * Tooltip anchored above a point inside a `relative` parent.
 * `leftPct` is the horizontal position (0–100); near the edges it aligns inward.
 */
export function ChartTooltip({ leftPct, top = 0, children }: { leftPct: number; top?: number | string; children: ReactNode }) {
  const align = leftPct < 18 ? 'translate-x-0' : leftPct > 82 ? '-translate-x-full' : '-translate-x-1/2';
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none absolute z-20 -translate-y-full rounded-lg border border-line bg-canvas px-3 py-2 shadow-lg whitespace-nowrap ${align}`}
      style={{ left: `${leftPct}%`, top: typeof top === 'number' ? top - 8 : `calc(${top} - 8px)` }}
    >
      {children}
    </div>
  );
}

export function ShiftAxis({ className = '' }: { className?: string }) {
  return (
    <div className={`flex justify-between text-[11px] text-ink-3 tabular-nums ${className}`}>
      {SHIFT_TICKS.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
