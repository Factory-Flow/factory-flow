import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type ShowcaseItem = {
  id: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: ReactNode;
  visual: ReactNode;
  /** Product frame only: let this visual set the frame height instead of the fixed 16:10. */
  natural?: boolean;
};

/**
 * Tabbed showcase used by Features and Gateway: a vertical list of tabs on the
 * left (pills on mobile) and one visual panel on the right.
 *
 * frame="product" — fixed 16:10 frame; visuals (mockups or screenshots) fill it. An item with
 *                   `natural` instead sizes the frame to its own content (e.g. images of different shapes).
 * frame="light"   — no panel; the active visual (its own card) shows top-aligned at its natural height.
 *
 * All panels stay mounted and cross-fade, so images preload.
 */
export default function Showcase({
  id,
  label,
  items,
  frame = 'product',
}: {
  id: string;
  label: string;
  items: ShowcaseItem[];
  frame?: 'product' | 'light';
}) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = items[active];

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + items.length) % items.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  const panelClass =
    frame === 'product'
      ? `relative rounded-2xl border border-line-strong bg-canvas shadow-xl shadow-ink/10 overflow-hidden ${current.natural ? '' : 'aspect-[16/10]'}`
      : 'relative';

  // Light frame: no panel chrome — each visual is its own card. The active visual sits in flow
  // (top-aligned); inactive ones are pinned to the top, out of flow, so they cross-fade without adding height.
  const slideClass = (selected: boolean) => {
    const position =
      frame === 'product'
        ? selected && current.natural
          ? 'relative'
          : 'absolute inset-0'
        : selected
          ? 'relative'
          : 'absolute inset-x-0 top-0';
    return `${position} transition-opacity duration-300 ${selected ? 'opacity-100' : 'opacity-0 pointer-events-none'}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] gap-8 lg:gap-14 items-start">
      {/* Desktop: vertical tab list */}
      <div role="tablist" aria-orientation="vertical" aria-label={label} onKeyDown={onKeyDown} className="hidden lg:flex flex-col">
        {items.map((item, i) => {
          const selected = i === active;
          return (
            <button
              key={item.id}
              ref={(el) => { tabRefs.current[i] = el; }}
              role="tab"
              id={`${id}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={`group text-left border-l-2 pl-5 py-3.5 transition-colors cursor-pointer rounded-r-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                selected ? 'border-accent' : 'border-line hover:border-line-strong'
              }`}
            >
              <span className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 flex-shrink-0 transition-colors ${selected ? 'text-accent' : 'text-ink-3 group-hover:text-ink-2'}`} strokeWidth={1.75} />
                <span className={`text-base font-semibold transition-colors ${selected ? 'text-ink' : 'text-ink-3 group-hover:text-ink-2'}`}>
                  {item.title}
                </span>
              </span>
              <span className={`grid transition-all duration-300 ease-out ${selected ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0'}`}>
                <span className="overflow-hidden pl-8 text-sm text-ink-2 leading-relaxed">{item.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile / tablet: horizontal pills */}
      <div className="lg:hidden -mx-6 px-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex gap-2 w-max">
          {items.map((item, i) => (
            <button
              key={item.id}
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                i === active ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-canvas text-ink-2 hover:text-ink'
              }`}
            >
              <item.icon className="w-4 h-4" strokeWidth={1.75} />
              {item.title}
            </button>
          ))}
        </div>
      </div>

      {/* Visual */}
      <div>
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${current.id}`} className={panelClass}>
          {items.map((item, i) => (
            <div key={item.id} aria-hidden={i !== active} inert={i !== active} className={slideClass(i === active)}>
              {item.visual}
            </div>
          ))}
        </div>
        <div className="lg:hidden mt-5 text-base text-ink-2 leading-relaxed">{current.description}</div>
      </div>
    </div>
  );
}
