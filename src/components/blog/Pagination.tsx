import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Page numbers to show: always first, last, and current ±1, with gaps marked as null. */
function pageList(current: number, total: number): (number | null)[] {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}

const item =
  'inline-flex h-10 min-w-10 sm:h-9 sm:min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40';

export default function Pagination({
  page,
  totalPages,
  href,
}: {
  page: number;
  totalPages: number;
  /** URL for a given page number (lets the caller keep other query params like ?q=). */
  href: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const arrow = `${item} text-ink-2 hover:bg-surface hover:text-ink`;
  const arrowDisabled = `${item} text-line-strong pointer-events-none`;

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1 border-t border-line pt-8">
      {page > 1 ? (
        <Link to={href(page - 1)} className={arrow} aria-label="Previous page">
          <ChevronLeft className="w-4 h-4" />
        </Link>
      ) : (
        <span className={arrowDisabled} aria-hidden>
          <ChevronLeft className="w-4 h-4" />
        </span>
      )}

      <span className="px-3 text-sm text-ink-2 sm:hidden">
        Page {page} of {totalPages}
      </span>

      {pageList(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="hidden sm:inline px-1 text-sm text-ink-3" aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={p}
            to={href(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`${item} hidden sm:inline-flex ${p === page ? 'bg-ink text-white' : 'text-ink-2 hover:bg-surface hover:text-ink'}`}
          >
            {p}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link to={href(page + 1)} className={arrow} aria-label="Next page">
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className={arrowDisabled} aria-hidden>
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </nav>
  );
}
