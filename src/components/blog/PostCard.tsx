import { Link } from 'react-router-dom';
import { formatPostDate, isRecentPost, type BlogPost } from '../../data/blog';
import { blogPostPath } from '../../data/blogRoutes';
import NewPostBadge from './NewPostBadge';
import PostActions from './PostActions';
import PostCover from './PostCover';
import type { CopyBlogLink } from './useBlogLinkCopy';

export function PostMeta({ post, showUpdated = false }: { post: BlogPost; showUpdated?: boolean }) {
  return (
    <p className="text-sm text-ink-3">
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      {showUpdated && post.updated && (
        <>
          <span aria-hidden className="mx-2">·</span>
          Updated <time dateTime={post.updated}>{formatPostDate(post.updated)}</time>
        </>
      )}
      <span aria-hidden className="mx-2">·</span>
      {post.readingMinutes} min read
      {post.draft && (
        <span className="ml-2 rounded-md bg-idle/10 px-1.5 py-0.5 text-xs font-medium text-idle">Draft</span>
      )}
    </p>
  );
}

export function CategoryLabel({ post }: { post: BlogPost }) {
  return (
    <Link
      to={`/blog/category/${post.category.slug}`}
      className="relative z-10 text-sm font-semibold text-accent hover:text-accent-hover transition-colors"
    >
      {post.category.name}
    </Link>
  );
}

/** Compact horizontal row for the main post list: small thumbnail, text beside it. */
export function PostRow({ post, copyLink }: { post: BlogPost; copyLink: CopyBlogLink }) {
  return (
    <article className="group relative flex items-center gap-3 py-5 sm:gap-6">
      <PostCover post={post} zoomOnHover className="w-20 sm:w-40 flex-shrink-0 aspect-[16/10] rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-0.5">
          <CategoryLabel post={post} />
          {!post.draft && isRecentPost(post.date) && <NewPostBadge />}
        </div>
        <h2 className="mt-1 text-base sm:text-lg font-semibold tracking-tight text-ink line-clamp-2 group-hover:text-accent transition-colors">
          <Link to={blogPostPath(post.slug)} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>
        {post.description && (
          <p className="mt-1 hidden sm:block text-sm text-ink-2 leading-normal line-clamp-1">{post.description}</p>
        )}
        <div className="mt-1.5">
          <PostMeta post={post} />
        </div>
      </div>
      <PostActions title={post.title} slug={post.slug} copyLink={copyLink} />
    </article>
  );
}
