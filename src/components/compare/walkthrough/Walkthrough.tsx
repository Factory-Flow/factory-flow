import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, X } from 'lucide-react';
import FactoryFlowMark from '../FactoryFlowMark';
import ToolTile from '../ToolTile';
import type { ToolLogo } from '../types';
import { buttonClass } from '../../ui';

/* "One machine is easy, a whole plant isn't": a compact card on the page that
 * opens the comparison in a modal. Inside, the two builds are slides you can
 * swipe between or pick with the tabs. */

export type SideView = { visual: ReactNode; caption: string };

export type WalkthroughDefinition = {
  title: string;
  intro: string;
  alternative: SideView;
  factoryFlow: SideView;
  points: { label: string; alternative: string; factoryFlow: string }[];
};

const SIDES = ['alternative', 'factoryFlow'] as const;
type Side = (typeof SIDES)[number];

function SideLabel({ side, toolName, logo }: { side: Side; toolName: string; logo: ToolLogo }) {
  return (
    <span className="flex items-center gap-2">
      {side === 'factoryFlow' ? (
        <span className="w-6 h-6 rounded-md bg-white border border-line flex items-center justify-center flex-shrink-0">
          <FactoryFlowMark className="w-4 h-4 text-black" />
        </span>
      ) : (
        <ToolTile logo={logo} size="xs" />
      )}
      {side === 'factoryFlow' ? 'Factory Flow Gateway' : toolName}
    </span>
  );
}

function ComparisonModal({
  walkthrough,
  toolName,
  logo,
  onClose,
}: {
  walkthrough: WalkthroughDefinition;
  toolName: string;
  logo: ToolLogo;
  onClose: () => void;
}) {
  const { title, intro, points } = walkthrough;
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Keep the tabs in step with whichever slide is scrolled into view.
  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  };

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
    setActive(i);
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[60] flex items-start sm:items-center justify-center p-3 sm:p-6 transition-colors duration-200 ${visible ? 'bg-ink/50 backdrop-blur-sm' : 'bg-transparent'}`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkthrough-title"
        className={`relative w-full max-w-6xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-canvas shadow-2xl transition-all duration-200 ${
          visible ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.98]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header stays put while the body scrolls */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-6 gap-y-3 px-5 md:px-8 py-4 pr-14 border-b border-line bg-canvas/95 backdrop-blur">
          <h2 id="walkthrough-title" className="text-lg md:text-xl font-semibold tracking-tight text-ink mr-auto">
            {title}
          </h2>
          <div role="tablist" aria-label="Implementation" className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-sm">
            {SIDES.map((side, i) => (
              <button
                key={side}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-controls={`walkthrough-${side}`}
                onClick={() => goTo(i)}
                className={`rounded-md px-3 py-1.5 cursor-pointer transition-colors ${active === i ? 'bg-canvas font-medium text-ink shadow-sm' : 'text-ink-3 hover:text-ink'}`}
              >
                <SideLabel side={side} toolName={toolName} logo={logo} />
              </button>
            ))}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 p-1 rounded-md text-ink-3 hover:text-ink hover:bg-surface transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-6 md:py-8">
          <p className="px-5 md:px-8 max-w-3xl text-sm md:text-base text-ink-2 leading-relaxed text-pretty">{intro}</p>

          {/* Slides: swipe or scroll sideways, or use the tabs */}
          <div
            ref={trackRef}
            onScroll={onScroll}
            className="mt-6 flex items-start overflow-x-auto snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {SIDES.map((side) => (
              <section
                key={side}
                id={`walkthrough-${side}`}
                role="tabpanel"
                aria-label={side === 'factoryFlow' ? 'Factory Flow Gateway' : toolName}
                className="w-full flex-shrink-0 snap-start px-5 md:px-8 min-w-0"
              >
                {walkthrough[side].visual}
                <p className="mt-3 max-w-3xl text-sm text-ink-2 leading-relaxed text-pretty">{walkthrough[side].caption}</p>
              </section>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2" aria-hidden>
            {SIDES.map((side, i) => (
              <button
                key={side}
                type="button"
                tabIndex={-1}
                onClick={() => goTo(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${active === i ? 'w-6 bg-accent' : 'w-1.5 bg-line-strong hover:bg-ink-3'}`}
              />
            ))}
          </div>

          <div className="mt-8 mx-5 md:mx-8 border-t border-line">
            {points.map((p) => (
              <div key={p.label} className="grid gap-2 md:gap-8 md:grid-cols-12 py-4 border-b border-line">
                <p className="md:col-span-4 text-sm font-semibold text-ink">{p.label}</p>
                <p className="md:col-span-4 text-sm text-ink-2 leading-relaxed">
                  <span className="md:hidden font-medium text-ink-3">{toolName}: </span>
                  {p.alternative}
                </p>
                <p className="md:col-span-4 text-sm text-ink leading-relaxed">
                  <span className="md:hidden font-medium text-ink-3">Factory Flow: </span>
                  {p.factoryFlow}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Walkthrough({ walkthrough, toolName, logo }: { walkthrough: WalkthroughDefinition; toolName: string; logo: ToolLogo }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  return (
    <>
      <div className="rounded-2xl border border-line bg-surface p-6 md:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-ink text-balance">{walkthrough.title}</h2>
          <p className="mt-2 text-ink-2 leading-relaxed text-pretty">{walkthrough.intro}</p>
        </div>
        <button ref={triggerRef} type="button" onClick={() => setOpen(true)} className={`group ${buttonClass('secondary', 'md')} flex-shrink-0`}>
          See it side by side
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {open && <ComparisonModal walkthrough={walkthrough} toolName={toolName} logo={logo} onClose={close} />}
    </>
  );
}
