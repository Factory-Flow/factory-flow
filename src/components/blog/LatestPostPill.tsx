import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { blogPosts, isRecentPost } from '../../data/blog';
import { blogPostPath } from '../../data/blogRoutes';
import NewPostBadge from './NewPostBadge';

/** Small "New" link to the latest recently published blog post. */
export default function LatestPostPill({ className = '' }: { className?: string }) {
  const latest = blogPosts.find((post) => !post.draft && isRecentPost(post.date));
  if (!latest) return null;

  return (
    <Link
      to={blogPostPath(latest.slug)}
      className={`group inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-canvas py-1 pl-1 pr-3 text-sm text-ink-2 shadow-sm transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${className}`}
    >
      <NewPostBadge />
      <span className="min-w-0 truncate">{latest.title}</span>
      <ArrowRight className="w-3.5 h-3.5 flex-shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
    </Link>
  );
}
