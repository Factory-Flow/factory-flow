import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ComparisonDefinition } from '../../data/comparisons';
import ToolTile from './ToolTile';

/** Card linking to one comparison: logo, "Factory Flow vs. {tool}", and the one-line verdict. */
export default function CompareCard({
  comparison: c,
  hideLeadOnMobile = false,
}: {
  comparison: ComparisonDefinition;
  /** Drop the verdict below `sm` to keep long lists short (used on the homepage). */
  hideLeadOnMobile?: boolean;
}) {
  return (
    <Link
      to={`/compare/${c.slug}`}
      className="group relative flex flex-col rounded-2xl border border-line bg-canvas p-5 transition-all hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      <div className="flex items-center gap-3">
        <ToolTile logo={c.logo} />
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-3">Factory Flow vs.</p>
          <h3 className="font-semibold leading-snug text-ink text-balance">{c.toolName}</h3>
        </div>
        <ArrowUpRight className="ml-auto h-4 w-4 flex-shrink-0 text-ink-3 transition-all group-hover:text-accent group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
      <p className={`mt-4 text-sm text-ink-2 leading-relaxed ${hideLeadOnMobile ? 'hidden sm:block' : ''}`}>{c.lead}</p>
    </Link>
  );
}
