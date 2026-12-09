import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { blogPosts } from '../../data/blog';
import { SHOW_BLOG } from '../../featureFlags';

/** How long after publishing a post keeps showing in the hero. */
const NEW_POST_DAYS = 30;

function isRecent(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const ageMs = Date.now() - new Date(y, m - 1, d).getTime();
  return ageMs >= 0 && ageMs <= NEW_POST_DAYS * 24 * 60 * 60 * 1000;
}

/** Small "New" link to the latest blog post. Renders nothing if the blog is off or nothing is recent. */
export default function LatestPostPill({ className = '' }: { className?: string }) {
  const latest = blogPosts[0];
  if (!SHOW_BLOG || !latest || !isRecent(latest.date)) return null;

  return (
    <Link
      to={`/blog/${latest.slug}`}
      className={`group inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-canvas py-1 pl-1 pr-3 text-sm text-ink-2 shadow-sm transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${className}`}
    >
      <span className="flex-shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">New</span>
      <span className="min-w-0 truncate">{latest.title}</span>
      <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
    </Link>
  );
}
