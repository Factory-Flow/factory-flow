import type { BlogPost } from '../../data/blog';
import { LogoMark } from '../Logo';

/**
 * A post's cover image, or a branded placeholder when the post has no `cover`.
 * The caller sets the aspect ratio and any hover effects via `className`.
 */
export default function PostCover({
  post,
  className = '',
  zoomOnHover = false,
}: {
  post: BlogPost;
  className?: string;
  zoomOnHover?: boolean;
}) {
  const zoom = zoomOnHover ? 'transition-transform duration-500 group-hover:scale-[1.02]' : '';

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-line bg-surface ${className}`}>
      {post.cover ? (
        <>
          <img src={post.cover} alt={post.coverAlt ?? ''} className={`h-full w-full object-cover ${zoom}`} />
          {post.badge && <Badge text={post.badge} className="absolute left-2 top-2 sm:left-3 sm:top-3" />}
        </>
      ) : (
        // Container query: the logo shrinks inside small list thumbnails.
        <div
          className={`@container flex h-full w-full flex-col items-center justify-center gap-1.5 @[14rem]:gap-3 ${zoom}`}
          style={{
            backgroundImage: 'radial-gradient(var(--color-line-strong) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <div className="rounded-lg @[14rem]:rounded-2xl bg-canvas p-2 @[14rem]:p-4 shadow-sm ring-1 ring-line">
            <LogoMark className="h-5 w-5 @[14rem]:h-10 @[14rem]:w-10 text-ink" />
          </div>
          {post.badge && <Badge text={post.badge} />}
        </div>
      )}
    </div>
  );
}

function Badge({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span
      className={`rounded-full bg-orange-500 px-2 py-0.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-white shadow-sm ${className}`}
    >
      {text}
    </span>
  );
}
