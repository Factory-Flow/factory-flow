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
 *   coverWidth: 1200           # optional, actual pixel width for link previews
 *   coverHeight: 630           # optional, actual pixel height for link previews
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
  sections: { id: string; title: string; level: number }[];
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

function renderArticle(body: string): Pick<BlogPost, 'html' | 'sections'> {
  const template = document.createElement('template');
  template.innerHTML = marked.parse(body, { async: false });
  const usedIds = new Set(Array.from(template.content.querySelectorAll('[id]'), (element) => element.id));
  const sections: BlogPost['sections'] = [];
  const headings = template.content.querySelectorAll<HTMLHeadingElement>('h2, h3, h4, h5, h6');

  for (const heading of headings) {
    const title = heading.textContent?.trim();
    if (!title) continue;

    if (!heading.id) {
      const slug = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const base = `section-${slug || 'heading'}`;
      let id = base;
      for (let suffix = 2; usedIds.has(id); suffix++) id = `${base}-${suffix}`;
      heading.id = id;
      usedIds.add(id);
    }

    const level = Number(heading.tagName.slice(1));
    heading.tabIndex = -1;
    sections.push({ id: heading.id, title, level });

    const row = document.createElement('div');
    row.className = 'blog-section-heading';
    row.dataset.level = String(level);

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'blog-section-copy';
    copy.dataset.copySection = heading.id;
    copy.setAttribute('aria-label', `Copy link to ${title}`);
    copy.title = 'Copy link';
    copy.innerHTML = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17H7a5 5 0 0 1 0-10h2m6 0h2a5 5 0 1 1 0 10h-2M8 12h8"/></svg>';

    heading.before(row);
    row.append(heading, copy);
  }

  return { html: template.innerHTML, sections };
}

function loadPost(path: string, raw: string): BlogPost | null {
  // Production builds blank out drafts.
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
    ...renderArticle(body),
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

function parsePostDate(iso: string) {
  // Parse as local date so "2026-12-09" doesn't shift a day in western timezones.
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const NEW_POST_DAYS = 30;

export function isRecentPost(iso: string) {
  const ageMs = Date.now() - parsePostDate(iso).getTime();
  return ageMs >= 0 && ageMs <= NEW_POST_DAYS * 24 * 60 * 60 * 1000;
}

export function formatPostDate(iso: string) {
  return parsePostDate(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
