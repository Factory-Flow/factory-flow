import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type ShowcaseItem = {
  id: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  description: ReactNode;
  visual: ReactNode;
  /** Product frame only: let this visual set the frame height instead of the fixed 16:10. */
  natural?: boolean;
  /** Product frame only: drop the frame's chrome (border, background, shadow) and let the visual draw its own cards. */
  bare?: boolean;
};

/**
 * Tabbed showcase used by Features and Gateway: a vertical list of tabs on the
 * left (pills on mobile) and one visual panel on the right.
 *
 * frame="product" — carousel of framed panels, 16:10 from `sm` up; on phones each visual sets its own height; visuals (mockups or screenshots) fill it. An item with
 *                   `natural` instead sizes the frame to its own content (e.g. images of different shapes).
 *                   An item with `bare` drops the frame's chrome so the visual can draw several cards.
 * frame="light"   — no panel; the active visual (its own card) shows top-aligned at its natural height.
 *
 * All panels stay mounted, so images preload. Both frames are carousels: panels slide, and follow a drag or swipe.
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
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pillScroller = useRef<HTMLDivElement>(null);
  // Which edges of the pill row have more pills hidden past them (drives the fade).
  const [more, setMore] = useState({ left: false, right: false });
  const current = items[active];

  function updateMore() {
    const el = pillScroller.current;
    if (!el) return;
    setMore({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }

  useEffect(() => {
    updateMore();
    window.addEventListener('resize', updateMore);
    return () => window.removeEventListener('resize', updateMore);
  }, []);

  // Carousel: panels sit side by side and follow a drag (touch or mouse).
  const swipe = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null);
  const justSwiped = useRef(false);
  const [drag, setDrag] = useState<number | null>(null);
  const last = items.length - 1;

  function endDrag() {
    swipe.current = null;
    setDrag(null);
  }

  const swipeHandlers = {
          onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
            const t = e.target as HTMLElement;
            if (e.button !== 0 || t.closest('[data-no-tab-swipe], input, textarea, select')) return;
            swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId, dragging: false };
          },
          onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
            const s = swipe.current;
            if (!s || s.id !== e.pointerId) return;
            let dx = e.clientX - s.x;
            const dy = e.clientY - s.y;
            if (!s.dragging) {
              // Only take over once the gesture is clearly sideways; vertical drags stay page scrolls.
              if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
              s.dragging = true;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
            // Resist past the first and last panel.
            if ((active === 0 && dx > 0) || (active === last && dx < 0)) dx *= 0.3;
            setDrag(dx);
          },
          onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
            const s = swipe.current;
            if (!s || s.id !== e.pointerId || !s.dragging) {
              swipe.current = null;
              return;
            }
            const dx = e.clientX - s.x;
            const threshold = Math.min(80, e.currentTarget.clientWidth * 0.2);
            const next = Math.max(0, Math.min(last, active + (dx < -threshold ? 1 : dx > threshold ? -1 : 0)));
            justSwiped.current = true; // swallow the click this pointerup would otherwise produce
            setTimeout(() => (justSwiped.current = false), 300);
            endDrag();
            if (next !== active) selectPill(next);
          },
          onPointerCancel: endDrag,
          onClickCapture: (e: React.MouseEvent<HTMLDivElement>) => {
            if (!justSwiped.current) return;
            justSwiped.current = false;
            e.preventDefault();
            e.stopPropagation();
          },
        };

  function selectPill(i: number) {
    setActive(i);
    // Centre the chosen pill in the row (scrolls the row only, not the page).
    const el = pillScroller.current;
    const pill = pillRefs.current[i];
    if (el && pill) el.scrollTo({ left: pill.offsetLeft - (el.clientWidth - pill.offsetWidth) / 2, behavior: 'smooth' });
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const delta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + items.length) % items.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  const chrome = 'rounded-2xl border border-line-strong bg-canvas shadow-xl shadow-ink/10 overflow-hidden';

  // overflow-x-clip hides the neighbouring panels but keeps the bottom shadow visible.
  const panelClass =
    frame === 'product' ? `relative overflow-x-clip touch-pan-y ${current.natural ? '' : 'sm:aspect-[16/10]'}` : 'relative overflow-x-clip touch-pan-y';

  const slideClass = (item: ShowcaseItem, selected: boolean) => {
    if (frame === 'product') {
      // Phones: the active visual sets the height (no empty space); the others match it.
      const position = selected ? (current.natural ? 'relative' : 'relative sm:absolute sm:inset-0') : 'absolute inset-0';
      return `${position} ${item.bare ? (selected ? '' : 'overflow-hidden') : chrome}`;
    }
    // Light frame: no panel chrome — each visual is its own card. The active visual sits in flow
    // (top-aligned) and sets the height; the others are pinned to the top, out of flow.
    return selected ? 'relative' : 'absolute inset-x-0 top-0';
  };

  const GAP = 24; // px between panels in the carousel
  const slideStyle = (i: number) => ({
    transform: `translateX(calc(${(i - active) * 100}% + ${(i - active) * GAP + (drag ?? 0)}px))`,
    transition: drag === null ? 'transform 380ms cubic-bezier(0.22, 0.8, 0.25, 1)' : 'none',
  });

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
      <div
        ref={pillScroller}
        onScroll={updateMore}
        className="relative lg:hidden -mx-6 px-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{
          maskImage: `linear-gradient(to right, ${more.left ? 'transparent, black 48px' : 'black'}, ${more.right ? 'black calc(100% - 48px), transparent' : 'black'})`,
        }}
      >
        <div className="flex gap-2 w-max">
          {items.map((item, i) => (
            <button
              key={item.id}
              ref={(el) => { pillRefs.current[i] = el; }}
              onClick={() => selectPill(i)}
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
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${current.id}`} className={panelClass} {...swipeHandlers}>
          {items.map((item, i) => (
            <div key={item.id} aria-hidden={i !== active} inert={i !== active} className={slideClass(item, i === active)} style={slideStyle(i)}>
              {item.visual}
            </div>
          ))}
        </div>
        <div className="lg:hidden mt-5 text-base text-ink-2 leading-relaxed">{current.description}</div>
      </div>
    </div>
  );
}
