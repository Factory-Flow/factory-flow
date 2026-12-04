import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';

function Tooltip({
  label,
  description,
  icon,
  url,
  open,
  align,
}: {
  label: string;
  description: string;
  icon: ReactNode;
  url: string;
  /** Shown by a tap on touch screens, where there's no hover. */
  open: boolean;
  /** Which way the card extends from the logo, so it stays on screen near the edges. */
  align: 'center' | 'left' | 'right';
}) {
  const hostname = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  })();

  return (
    // Outer box spans the gap down to the pill (via pb-2 padding, not margin) so the
    // hoverable area is continuous — no dead zone the mouse can slip through on the way up.
    <span className={`absolute bottom-full z-20 w-56 pb-2 ${align === 'left' ? 'left-0' : align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'} transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 ${open ? 'opacity-100 pointer-events-auto' : 'pointer-events-none opacity-0'}`}>
      <span className="block rounded-lg bg-canvas border border-line px-3 py-2.5 text-left shadow-lg">
        <span className="flex items-center gap-2">
          <span className="flex items-center justify-center h-5 max-w-14 flex-shrink-0">{icon}</span>
          <span className="text-sm font-semibold text-ink whitespace-normal">{label}</span>
        </span>
        <span className="mt-1 block text-xs leading-snug text-ink-2 whitespace-normal">{description}</span>
        <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-accent">
          {open ? `Tap to open ${hostname}` : hostname}
          <ExternalLink className="w-3 h-3" strokeWidth={2} />
        </span>
      </span>
    </span>
  );
}

export default function ConnectionPill({
  label,
  description,
  url,
  icon,
  showLabel = false,
  badge,
}: {
  label: string;
  description: string;
  url: string;
  icon: ReactNode;
  /** True for generic (non-brand) icons that need the label spelled out, since the glyph alone isn't identifying. */
  showLabel?: boolean;
  /** Small tag shown under the logo, e.g. "Coming soon". */
  badge?: string;
}) {
  // Touch: first tap shows the description, a second tap follows the link.
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');
  const pointerType = useRef('mouse');
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: globalThis.PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const linkProps = {
    ref,
    href: url,
    target: '_blank',
    rel: 'noopener noreferrer',
    draggable: false,
    onPointerDown: (e: PointerEvent<HTMLAnchorElement>) => {
      pointerType.current = e.pointerType;
    },
    onPointerEnter: () => {
      // Keep the 224px card inside the viewport when the logo sits near an edge.
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const half = 112 - r.width / 2;
      setAlign(r.left < half + 8 ? 'left' : window.innerWidth - r.right < half + 8 ? 'right' : 'center');
    },
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (pointerType.current !== 'mouse' && !open) {
        e.preventDefault();
        setOpen(true);
      }
      pointerType.current = 'mouse'; // keyboard activation after a tap behaves like a normal link
    },
  };

  const badgeEl = badge ? (
    <span className="absolute top-full mt-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
      {badge}
    </span>
  ) : null;

  if (showLabel) {
    return (
      <a
        {...linkProps}
        className="group relative inline-flex items-center justify-center w-28 h-9"
      >
        <span className="flex items-center justify-center gap-1.5 max-w-full px-2 text-xs font-medium whitespace-nowrap overflow-hidden">
          <span className="flex items-center justify-center w-4 h-4 flex-shrink-0 grayscale brightness-0 opacity-45 transition-all duration-200 group-hover:grayscale-0 group-hover:brightness-100 group-hover:opacity-100">
            {icon}
          </span>
          <span className="truncate text-ink-3 transition-colors duration-200 group-hover:text-ink">
            {label}
          </span>
        </span>
        {badgeEl}
        <Tooltip label={label} description={description} icon={icon} url={url} open={open} align={align} />
      </a>
    );
  }

  return (
    <a
      {...linkProps}
      aria-label={label}
      className="group relative inline-flex items-center justify-center w-28 h-9"
    >
      <span className="flex items-center justify-center h-7 max-w-24 grayscale brightness-0 opacity-45 transition-all duration-200 group-hover:grayscale-0 group-hover:brightness-100 group-hover:opacity-100">
        {icon}
      </span>
      {badgeEl}
      <Tooltip label={label} description={description} icon={icon} url={url} open={open} align={align} />
    </a>
  );
}
