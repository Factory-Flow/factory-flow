import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link, Navigate, useLocation, useNavigationType, useParams } from 'react-router-dom';
import { ArrowUp, Link2 } from 'lucide-react';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';
import { Container } from './components/ui';
import BlogCopyNotice from './components/blog/BlogCopyNotice';
import BlogSkipLink, { BLOG_MAIN_ID } from './components/blog/BlogSkipLink';
import PostActions from './components/blog/PostActions';
import { CategoryLabel, PostMeta } from './components/blog/PostCard';
import PostCover from './components/blog/PostCover';
import useBlogLinkCopy from './components/blog/useBlogLinkCopy';
import { blogPosts, formatPostDate, getPost } from './data/blog';
import { blogPostPath } from './data/blogRoutes';

const articleGrid = 'mx-auto max-w-3xl lg:grid lg:max-w-[65.5rem] lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-x-10';
const overviewId = 'post-overview';
const sectionScrollDuration = 200;
const sectionLinkState = { fromBlogSectionLink: true };

/** /blog/:slug */
export default function BlogPostPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { hash, key, search, state } = useLocation();
  const navigationType = useNavigationType();
  const post = getPost(slug);
  const articleHtml = useMemo(() => ({ __html: post?.html ?? '' }), [post]);
  const contents = useMemo(() => [
    { id: overviewId, title: 'Overview' },
    ...(post?.sections.filter(({ level }) => level === 2) ?? []),
  ], [post]);
  const articleRef = useRef<HTMLElement>(null);
  const contentsRef = useRef<HTMLElement>(null);
  const [activeSectionId, setActiveSectionId] = useState(overviewId);
  const { copyLink, notice } = useBlogLinkCopy(slug);
  const sectionId = hash === `#${overviewId}` ? overviewId : post?.sections.find(({ id }) => `#${encodeURIComponent(id)}` === hash)?.id;
  const fromSectionLink = navigationType !== 'POP' && state?.fromBlogSectionLink === true;

  useEffect(() => {
    if (post) document.title = `${post.title} | Factory Flow Blog`;
  }, [post]);

  useEffect(() => {
    if (!sectionId) return;
    const heading = document.getElementById(sectionId);
    if (!heading) return;

    const smooth = fromSectionLink && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.focus({ preventScroll: true });
    if (!smooth) {
      if (sectionId === overviewId) window.scrollTo(0, 0);
      else heading.scrollIntoView();
      return;
    }

    const start = window.scrollY;
    const offset = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
    const pageEnd = document.documentElement.scrollHeight - window.innerHeight;
    const destination = sectionId === overviewId
      ? 0
      : Math.max(0, Math.min(start + heading.getBoundingClientRect().top - offset, pageEnd));
    if (Math.abs(start - destination) < 1) return;

    const startTime = performance.now();
    const interruptions = ['wheel', 'pointerdown', 'keydown'] as const;
    let frame: number;
    const stop = () => {
      window.cancelAnimationFrame(frame);
      for (const event of interruptions) window.removeEventListener(event, stop);
    };
    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / sectionScrollDuration, 1);
      const eased = 1 - (1 - progress) ** 3;
      window.scrollTo(0, start + (destination - start) * eased);
      if (progress < 1) frame = window.requestAnimationFrame(animate);
      else stop();
    };

    frame = window.requestAnimationFrame(animate);
    for (const event of interruptions) window.addEventListener(event, stop, { passive: true });
    return stop;
  }, [post, sectionId, key, fromSectionLink]);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const headings = contents.flatMap(({ id }) => {
      const heading = document.getElementById(id);
      return heading ? [heading] : [];
    });
    if (!headings.length) return;

    let frame: number | undefined;
    const update = () => {
      frame = undefined;
      const headingOffset = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0;
      const readingLine = headingOffset + 2;
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > readingLine) break;
        current = heading;
      }

      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      if (atBottom) {
        // Near the end, several links can land at the same scroll position.
        const focusedHeading = headings.find((heading) => heading === document.activeElement);
        current = focusedHeading && focusedHeading.getBoundingClientRect().top >= headingOffset - 2
          ? focusedHeading
          : headings[headings.length - 1];
      }
      setActiveSectionId(current.id);
    };
    const scheduleUpdate = () => {
      if (frame === undefined) frame = window.requestAnimationFrame(update);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    article.addEventListener('focusin', scheduleUpdate);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(scheduleUpdate);
    observer?.observe(article);
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      article.removeEventListener('focusin', scheduleUpdate);
      observer?.disconnect();
    };
  }, [contents]);

  const currentContentsId = contents.some(({ id }) => id === activeSectionId) ? activeSectionId : overviewId;

  useEffect(() => {
    const nav = contentsRef.current;
    const current = nav?.querySelector('[aria-current="location"]');
    if (!nav || !current || nav.scrollHeight <= nav.clientHeight) return;

    const panel = nav.getBoundingClientRect();
    const link = current.getBoundingClientRect();
    if (link.top < panel.top) nav.scrollTop += link.top - panel.top;
    else if (link.bottom > panel.bottom) nav.scrollTop += link.bottom - panel.bottom;
  }, [currentContentsId, contents]);

  if (!post) return <Navigate to="/blog" replace />;

  const postUrl = new URL(blogPostPath(post.slug), window.location.origin).href;

  const copySectionLink = (id: string) => {
    return copyLink(`${postUrl}#${encodeURIComponent(id)}`, 'section');
  };

  const handleArticleClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const id = target.closest<HTMLButtonElement>('button[data-copy-section]')?.dataset.copySection;
    if (id) void copySectionLink(id);
  };

  // Same category first, then fill with the latest from anywhere.
  const others = blogPosts.filter((p) => p.slug !== post.slug);
  const related = [
    ...others.filter((p) => p.category.slug === post.category.slug),
    ...others.filter((p) => p.category.slug !== post.category.slug),
  ].slice(0, 3);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <BlogSkipLink />
      <AppAppBar backLink={{ to: '/blog', label: 'All posts' }} />
      <main id={BLOG_MAIN_ID} tabIndex={-1} className="blog-main pt-44 md:pt-48">
        <article ref={articleRef}>
          <Container className="pb-12 md:pb-16">
            <div className={articleGrid}>
              <header className="min-w-0 pb-10 lg:col-start-1">
                <CategoryLabel post={post} />
                <h1 id={overviewId} tabIndex={-1} className="mt-3 scroll-mt-40 text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1] text-ink text-balance">
                  {post.title}
                </h1>
                {post.description && (
                  <p className="mt-4 sm:mt-6 text-lg md:text-xl text-ink-2 leading-relaxed text-pretty">{post.description}</p>
                )}
                <div className="mt-6 flex items-center gap-2 border-b border-line pb-6 sm:mt-8 sm:gap-3 sm:pb-8">
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere] sm:flex sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1">
                    {post.author && (
                      <>
                        <span className="mb-0.5 block text-sm font-medium text-ink sm:mb-0">{post.author}</span>
                        <span aria-hidden className="hidden text-ink-3 sm:inline">·</span>
                      </>
                    )}
                    <PostMeta post={post} showUpdated />
                  </div>
                  <PostActions key={slug} title={post.title} slug={post.slug} copyLink={copyLink} />
                </div>
              </header>

              <div className="pb-10 lg:col-start-1">
                <PostCover post={post} className="aspect-[2/1]" />
              </div>

              <nav
                ref={contentsRef}
                aria-labelledby="blog-contents-title"
                className="mb-8 min-w-0 border-l border-line py-1 pl-4 pr-3 lg:sticky lg:top-40 lg:col-start-2 lg:row-start-1 lg:row-end-4 lg:mb-0 lg:max-h-[calc(100vh-11rem)] lg:self-start lg:overflow-y-auto"
              >
                <h2 id="blog-contents-title" className="text-sm font-semibold text-ink">On this page</h2>
                <ul className="mt-2 text-sm [overflow-wrap:anywhere]">
                  {contents.map(({ id, title }) => (
                    <li key={id} className="blog-contents-row flex items-start gap-1">
                      <Link
                        to={{ search, hash: `#${encodeURIComponent(id)}` }}
                        state={sectionLinkState}
                        aria-current={id === currentContentsId ? 'location' : undefined}
                        className="blog-contents-link relative min-w-0 flex-1 py-1 text-ink-3 underline-offset-2 hover:text-ink hover:underline focus-visible:text-ink"
                      >
                        {title}
                      </Link>
                      <button
                        type="button"
                        className="blog-section-copy mt-0.5"
                        aria-label={`Copy link to ${title}`}
                        title="Copy link"
                        onClick={() => void copySectionLink(id)}
                      >
                        <Link2 aria-hidden="true" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="min-w-0 lg:col-start-1">
                {/* Post HTML comes from our own Markdown files in src/content/blog, not user input. */}
                <div className="blog-prose" onClick={handleArticleClick} dangerouslySetInnerHTML={articleHtml} />

                {post.tags.length > 0 && (
                  <ul className="mt-12 flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-surface border border-line px-3 py-1 text-xs font-medium text-ink-2">
                        #{tag}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Container>
        </article>

        <Container className="pb-20 md:pb-28">
          <div className={articleGrid}>
            <div className="min-w-0">
              <div className="flex justify-end">
                <Link
                  to={{ search, hash: `#${overviewId}` }}
                  state={sectionLinkState}
                  className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
                >
                  <ArrowUp aria-hidden="true" size={16} />
                  Back to top
                </Link>
              </div>

              {related.length > 0 && (
                <section aria-labelledby="keep-reading" className="mt-8 border-t border-line pt-8">
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <h2 id="keep-reading" className="text-sm font-semibold text-ink">Keep reading</h2>
                    <Link to="/blog" className="text-sm font-medium text-accent hover:text-accent-hover transition-colors">
                      All posts
                    </Link>
                  </div>
                  <ul className="divide-y divide-line">
                    {related.map((p) => (
                      <li key={p.slug}>
                        <Link to={blogPostPath(p.slug)} className="group flex items-center gap-4 py-3">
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
              )}
            </div>
          </div>
        </Container>
      </main>
      <BlogCopyNotice message={notice} />
      <Footer />
    </div>
  );
}
