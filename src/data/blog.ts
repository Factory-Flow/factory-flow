/*
 * Blog posts are Markdown files in src/content/blog/. The filename (minus .md) is the URL slug.
 *
 * Each file starts with a frontmatter block:
 *
 *   ---
 *   title: Your post title
 *   description: One or two sentences for the card and the page header.
 *   date: 2026-12-09
 *   updated: 2026-12-20         # optional, shown as "Updated …" when later than date
 *   category: guides            # must match a slug in blogCategories.ts
 *   author: Factory Flow Team   # optional
 *   cover: /blog/my-image.jpg   # optional, file in public/blog/ (falls back to a logo placeholder)
 *   coverAlt: Line 3 dashboard  # optional, describes the cover for screen readers
 *   badge: Beta                 # optional, small label shown on the cover
 *   tags: [plc, setup]          # optional
 *   featured: true              # optional, lists it first on /blog
 *   draft: true                 # optional, shown in `npm run dev` only
 *   ---
 */

import { marked } from 'marked';
import { parseFrontmatter, type Frontmatter } from './frontmatter';
import { getCategory, type BlogCategory } from './blogCategories';

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  /** ISO date of the last meaningful edit, if later than `date` */
  updated?: string;
  category: BlogCategory;
  author?: string;
  cover?: string;
  coverAlt?: string;
  badge?: string;
  tags: string[];
  featured: boolean;
  draft: boolean;
  readingMinutes: number;
  html: string;
  /** Lowercased title, description, tags, category, and body, for the blog search box. */
  searchText: string;
};

const files = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function str(v: Frontmatter[string] | undefined): string | undefined {
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

function loadPost(path: string, raw: string): BlogPost | null {
  // Production builds blank out drafts (and every post when the blog flag is off).
  if (!raw.trim()) return null;
  const slug = path.split('/').pop()!.replace(/\.md$/, '');
  const { data, body } = parseFrontmatter(raw);

  const title = str(data.title);
  const date = str(data.date);
  const categorySlug = str(data.category);
  const category = categorySlug ? getCategory(categorySlug) : undefined;

  const problems = [
    !title && 'missing title',
    !date && 'missing date',
    !category && `unknown category "${categorySlug ?? ''}" (see src/data/blogCategories.ts)`,
  ].filter(Boolean);
  if (problems.length) {
    const message = `[blog] ${slug}.md: ${problems.join(', ')}`;
    if (import.meta.env.DEV) throw new Error(message);
    console.warn(message);
    return null;
  }

  const words = body.trim().split(/\s+/).length;

  return {
    slug,
    title: title!,
    description: str(data.description) ?? '',
    date: date!,
    updated: str(data.updated) && str(data.updated)! > date! ? str(data.updated) : undefined,
    category: category!,
    author: str(data.author),
    cover: str(data.cover),
    coverAlt: str(data.coverAlt),
    badge: str(data.badge),
    tags: Array.isArray(data.tags) ? data.tags : [],
    featured: data.featured === true,
    draft: data.draft === true,
    readingMinutes: Math.max(1, Math.round(words / 225)),
    html: marked.parse(body, { async: false }),
    searchText: [title, str(data.description), category!.name, ...(Array.isArray(data.tags) ? data.tags : []), body]
      .join(' ')
      .toLowerCase(),
  };
}

/** All published posts, newest first. Drafts are included only in dev. */
export const blogPosts: BlogPost[] = Object.entries(files)
  .map(([path, raw]) => loadPost(path, raw))
  .filter((p): p is BlogPost => p !== null && (import.meta.env.DEV || !p.draft))
  .sort((a, b) => b.date.localeCompare(a.date));

export function getPost(slug: string) {
  return blogPosts.find((p) => p.slug === slug);
}

export function postsInCategory(categorySlug: string) {
  return blogPosts.filter((p) => p.category.slug === categorySlug);
}

export function formatPostDate(iso: string) {
  // Parse as local date so "2026-12-09" doesn't shift a day in western timezones.
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
