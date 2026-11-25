import type { ReactNode } from 'react';

/*
 * Layout + type primitives. Every marketing section should be built from these
 * so widths, vertical rhythm, and heading sizes stay identical across the site.
 *
 * Type scale
 *   display  text-4xl md:text-5xl lg:text-6xl  (hero only)
 *   h2       text-3xl md:text-4xl
 *   h3       text-lg
 *   lead     text-lg
 *   body     text-base / text-sm
 *   caption  text-xs (smallest size outside product mockups)
 *
 * Radius: rounded-lg for controls (buttons, inputs), rounded-2xl for cards and frames.
 */

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`max-w-6xl mx-auto px-6 ${className}`}>{children}</div>;
}

export function Section({
  id,
  tone = 'canvas',
  children,
  className = '',
}: {
  id?: string;
  tone?: 'canvas' | 'surface';
  children: ReactNode;
  className?: string;
}) {
  const bg = tone === 'surface' ? 'bg-surface border-y border-line' : 'bg-canvas';
  return (
    <section id={id} className={`py-20 md:py-28 scroll-mt-16 ${bg} ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
      <p className="text-sm font-semibold text-accent mb-3">{eyebrow}</p>
      <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-ink text-balance">{title}</h2>
      {lead && <p className="mt-4 text-lg text-ink-2 leading-relaxed text-pretty">{lead}</p>}
      {children}
    </div>
  );
}

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2';

const buttonVariants = {
  primary: 'bg-accent text-white hover:bg-accent-hover shadow-sm',
  secondary: 'bg-canvas text-ink border border-line-strong hover:bg-surface',
} as const;

const buttonSizes = {
  sm: 'px-3.5 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
} as const;

export function buttonClass(
  variant: keyof typeof buttonVariants = 'primary',
  size: keyof typeof buttonSizes = 'md',
  extra = '',
) {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]} ${extra}`;
}

/** Icon tile used on feature/security cards — one style everywhere. */
export function IconTile({ icon: Icon }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  return (
    <div className="w-10 h-10 rounded-lg bg-accent-soft flex items-center justify-center flex-shrink-0">
      <Icon className="w-5 h-5 text-accent" strokeWidth={1.75} />
    </div>
  );
}
