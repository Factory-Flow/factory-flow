import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { Rss, Search, X } from 'lucide-react';
import AppAppBar from './components/AppAppBar';
import Footer from './components/Footer';
import { Container } from './components/ui';
import BlogCopyNotice from './components/blog/BlogCopyNotice';
import BlogSkipLink, { BLOG_MAIN_ID } from './components/blog/BlogSkipLink';
import { PostRow } from './components/blog/PostCard';
import Pagination from './components/blog/Pagination';
import useBlogLinkCopy from './components/blog/useBlogLinkCopy';
import { blogPosts, type BlogPost } from './data/blog';
import { blogCategories, blogDescription, getCategory } from './data/blogCategories';

const POSTS_PER_PAGE = 10;

const tabBase =
  'blog-category-link relative block whitespace-nowrap border-b-2 py-3 text-sm font-medium transition-colors';
const tabOn = 'border-accent text-ink';
const tabOff = 'border-transparent text-ink-3 hover:text-ink';

/** Builds `path?q=…&page=…`, leaving out empty values and page 1. */
function withParams(path: string, { q, page }: { q?: string; page?: number }) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (page && page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Every word in the query must appear somewhere in the post (title, description, tags, category, body). */
function matches(post: BlogPost, query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return terms.every((t) => post.searchText.includes(t));
}

function SearchInput({
  value,
  onChange,
  autoFocus,
  className = '',
}: {
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
  className?: string;
}) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">Search posts</span>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onChange('')}
        placeholder="Search posts"
        className="h-9 w-full rounded-lg border border-line bg-canvas pl-8 pr-3 text-sm text-ink placeholder:text-ink-3 focus:border-line-strong focus:outline-none focus:ring-2 focus:ring-accent/20 [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  );
}

/** /blog and /blog/category/:category, with optional ?q= search and ?page= pagination */
export default function BlogPage() {
  const { category: categorySlug } = useParams<{ category?: string }>();
  const category = categorySlug ? getCategory(categorySlug) : undefined;
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = Number(searchParams.get('page') ?? '1');
  const query = searchParams.get('q') ?? '';
  const { copyLink, notice } = useBlogLinkCopy(categorySlug ?? '');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(query !== '');
  const mobileSearchButtonRef = useRef<HTMLButtonElement>(null);

  const setQuery = (q: string) => {
    // Typing resets to page 1; replace so each keystroke isn't a history entry.
    setSearchParams(q ? { q } : {}, { replace: true });
  };

  useEffect(() => {
    document.title = category ? `${category.name} | Factory Flow Blog` : 'Blog | Factory Flow';
  }, [category]);

  // ScrollToTop only reacts to path changes, so handle ?page= changes here.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [requestedPage]);

  // On narrow screens the tab row scrolls sideways; bring the active tab into view.
  const tabsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = tabsRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [categorySlug]);

  if (categorySlug && !category) return <Navigate to={withParams('/blog', { q: query })} replace />;

  const inCategory = category ? blogPosts.filter((p) => p.category.slug === category.slug) : blogPosts;
  const posts = query ? inCategory.filter((p) => matches(p, query)) : inCategory;
  // On the main listing, featured posts go first; otherwise newest first.
  const rows = category ? posts : [...posts.filter((p) => p.featured), ...posts.filter((p) => !p.featured)];

  const basePath = category ? `/blog/category/${category.slug}` : '/blog';
  const totalPages = Math.max(1, Math.ceil(rows.length / POSTS_PER_PAGE));
  const page = Number.isInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1;
  // Out-of-range or junk ?page= values (including ?page=1) go to the canonical URL for that page.
  if (searchParams.has('page') && (page !== requestedPage || page > totalPages || page === 1)) {
    return <Navigate to={withParams(basePath, { q: query, page: Math.min(page, totalPages) })} replace />;
  }
  const pageRows = rows.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);

  const closeMobileSearch = () => {
    setQuery('');
    setMobileSearchOpen(false);
    requestAnimationFrame(() => mobileSearchButtonRef.current?.focus());
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <BlogSkipLink />
      <AppAppBar backLink={category ? { to: '/blog', label: 'All posts' } : { to: '/', label: 'Back home' }} />
      <main id={BLOG_MAIN_ID} tabIndex={-1} className="blog-main pt-40 md:pt-44">
        <Container className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-ink">
              {category ? category.name : 'Blog'}
            </h1>
            {/* Plain <a>: the feed is a static file, not a client-side route. */}
            <a
              href="/blog/rss.xml"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-ink-3 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <Rss className="h-4 w-4" />
              RSS
            </a>
          </div>
          <p className="mt-2 max-w-2xl text-ink-2 text-pretty">
            {category ? category.description : blogDescription}
          </p>
        </Container>

        <Container>
          <div className="relative -mx-6 flex items-center gap-4 px-6 shadow-[inset_0_-1px_0_var(--color-line)]">
            <nav
              ref={tabsRef}
              aria-label="Categories"
              className={`min-w-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${mobileSearchOpen ? 'max-sm:invisible' : ''}`}
            >
              <ul className="flex gap-6">
                <li>
                  <Link
                    to={withParams('/blog', { q: query })}
                    className={`${tabBase} ${!category ? tabOn : tabOff}`}
                    aria-current={!category ? 'page' : undefined}
                  >
                    All
                  </Link>
                </li>
                {blogCategories.map((c) => {
                  const active = c.slug === category?.slug;
                  return (
                    <li key={c.slug}>
                      <Link
                        to={withParams(`/blog/category/${c.slug}`, { q: query })}
                        className={`${tabBase} ${active ? tabOn : tabOff}`}
                        aria-current={active ? 'page' : undefined}
                      >
                        {c.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Larger screens: always-visible search box at the end of the tab row. */}
            <SearchInput value={query} onChange={setQuery} className="hidden sm:block w-56 flex-shrink-0" />

            {/* Phones: an icon that opens the search box over the tab row. */}
            <button
              ref={mobileSearchButtonRef}
              type="button"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Search posts"
              className={`sm:hidden -mr-2 flex-shrink-0 rounded-lg p-2 text-ink-3 hover:text-ink ${mobileSearchOpen ? 'invisible' : ''}`}
            >
              <Search className="h-5 w-5" />
            </button>
            {mobileSearchOpen && (
              <div className="sm:hidden absolute inset-0 flex items-center gap-2 bg-canvas px-6 shadow-[inset_0_-1px_0_var(--color-line)]">
                <SearchInput value={query} onChange={setQuery} autoFocus className="flex-1" />
                <button
                  type="button"
                  onClick={closeMobileSearch}
                  aria-label="Close search"
                  className="-mr-2 rounded-lg p-2 text-ink-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </Container>

        <Container className="pb-20 md:pb-28">
          {query && posts.length > 0 && (
            <p className="pt-4 text-sm text-ink-3" aria-live="polite">
              {posts.length} {posts.length === 1 ? 'result' : 'results'} for “{query}”
            </p>
          )}
          {posts.length === 0 ? (
            <div className="py-12 text-center text-ink-3" aria-live="polite">
              {query ? (
                <>
                  No posts match “{query}”.{' '}
                  <button type="button" onClick={() => setQuery('')} className="font-medium text-accent hover:text-accent-hover">
                    Clear search
                  </button>
                </>
              ) : (
                'No posts here yet. Check back soon.'
              )}
            </div>
          ) : (
            <div className="divide-y divide-line">
              {pageRows.map((post) => (
                <PostRow key={post.slug} post={post} copyLink={copyLink} />
              ))}
            </div>
          )}
          <Pagination page={page} totalPages={totalPages} href={(p) => withParams(basePath, { q: query, page: p })} />
        </Container>
      </main>
      <BlogCopyNotice message={notice} />
      <Footer />
    </div>
  );
}
