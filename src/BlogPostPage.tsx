import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';
import { Container } from './components/ui';
import { CategoryLabel, PostMeta } from './components/blog/PostCard';
import PostCover from './components/blog/PostCover';
import { blogPosts, formatPostDate, getPost } from './data/blog';

/** /blog/:slug */
export default function BlogPostPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const post = getPost(slug);

  useEffect(() => {
    if (post) document.title = `${post.title} | Factory Flow Blog`;
  }, [post]);

  if (!post) return <Navigate to="/blog" replace />;

  // Same category first, then fill with the latest from anywhere.
  const others = blogPosts.filter((p) => p.slug !== post.slug);
  const related = [
    ...others.filter((p) => p.category.slug === post.category.slug),
    ...others.filter((p) => p.category.slug !== post.category.slug),
  ].slice(0, 3);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppAppBar backLink={{ to: '/blog', label: 'All posts' }} />
      <main className="pt-44 md:pt-48">
        <article>
          <Container className="pb-10">
            <div className="max-w-3xl mx-auto">
              <CategoryLabel post={post} />
              <h1 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-ink text-balance">
                {post.title}
              </h1>
              {post.description && (
                <p className="mt-4 sm:mt-6 text-lg md:text-xl text-ink-2 leading-relaxed text-pretty">{post.description}</p>
              )}
              <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line pb-6 sm:pb-8">
                {post.author && (
                  <>
                    <span className="text-sm font-medium text-ink">{post.author}</span>
                    <span aria-hidden className="text-ink-3">·</span>
                  </>
                )}
                <PostMeta post={post} showUpdated />
              </div>
            </div>
          </Container>

          <Container className="pb-10">
            <PostCover post={post} className="max-w-3xl mx-auto aspect-[2/1]" />
          </Container>

          <Container className="pb-12 md:pb-16">
            {/* Post HTML comes from our own Markdown files in src/content/blog, not user input. */}
            <div className="blog-prose max-w-3xl mx-auto" dangerouslySetInnerHTML={{ __html: post.html }} />

            {post.tags.length > 0 && (
              <ul className="max-w-3xl mx-auto mt-12 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-surface border border-line px-3 py-1 text-xs font-medium text-ink-2">
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </Container>
        </article>

        {related.length > 0 && (
          <Container className="pb-20 md:pb-28">
            <section aria-labelledby="keep-reading" className="max-w-3xl mx-auto border-t border-line pt-8">
              <div className="flex items-baseline justify-between gap-4 mb-2">
                <h2 id="keep-reading" className="text-sm font-semibold text-ink">Keep reading</h2>
                <Link to="/blog" className="text-sm font-medium text-accent hover:text-accent-hover transition-colors">
                  All posts
                </Link>
              </div>
              <ul className="divide-y divide-line">
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/blog/${p.slug}`} className="group flex items-center gap-4 py-3">
                      <PostCover post={p} zoomOnHover className="w-20 sm:w-24 flex-shrink-0 aspect-[16/10] rounded-lg" />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                        <span className="font-medium text-ink line-clamp-2 group-hover:text-accent transition-colors">{p.title}</span>
                        <span className="flex-shrink-0 text-sm text-ink-3">
                          {p.category.name} · <time dateTime={p.date}>{formatPostDate(p.date)}</time>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </Container>
        )}
      </main>
      <Footer />
    </div>
  );
}
