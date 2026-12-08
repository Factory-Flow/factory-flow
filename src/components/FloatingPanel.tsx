import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/* A small card floated next to an element (by its bounding rect), rendered at
 * the document root so scroll containers and modals can't clip it. Placed
 * below the anchor, or above when there isn't room. Purely visual: it doesn't
 * take pointer events. */

export default function FloatingPanel({
  rect,
  width,
  estimatedHeight,
  children,
}: {
  rect: DOMRect;
  width: number;
  /** Rough height, used to decide between below and above */
  estimatedHeight: number;
  children: ReactNode;
}) {
  const vw = window.innerWidth;
  const w = Math.min(width, vw - 24);
  const left = Math.min(Math.max(12, rect.left), vw - w - 12);
  const below = rect.bottom + 8 + estimatedHeight < window.innerHeight || rect.top < estimatedHeight + 8;
  const style = below ? { left, top: rect.bottom + 8, width: w } : { left, bottom: window.innerHeight - rect.top + 8, width: w };

  return createPortal(
    <div role="tooltip" className="fixed z-[70] pointer-events-none rounded-xl border border-line bg-canvas shadow-xl overflow-hidden" style={style}>
      {children}
    </div>,
    document.body,
  );
}
