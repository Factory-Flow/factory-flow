/*
 * Blog build plugin:
 *  - Keeps unpublished text out of production bundles. In `vite build`, draft posts are replaced
 *    with empty strings, and when the blog flag is off every post is. (`npm run dev` still sees all.)
 *  - Generates /blog/rss.xml from src/content/blog/*.md and adds the feed's <link> to the page head.
 *    Drafts are never included. No feed unless the blog flag is on.
 */
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { parseFrontmatter } from './src/data/frontmatter'
import { getCategory } from './src/data/blogCategories'

const SITE = 'https://factoryflow.io'
const FEED_PATH = '/blog/rss.xml'
const MAX_ITEMS = 30

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Dates are YYYY-MM-DD; noon UTC keeps the day stable in every timezone.
const rfc822 = (isoDate: string) => new Date(`${isoDate}T12:00:00Z`).toUTCString()

function buildFeed(contentDir: string): string {
  const items = fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const { data } = parseFrontmatter(fs.readFileSync(path.join(contentDir, file), 'utf8'))
      return { slug: file.replace(/\.md$/, ''), data }
    })
    .filter(({ data }) => data.draft !== true && typeof data.title === 'string' && typeof data.date === 'string')
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))
    .slice(0, MAX_ITEMS)

  const itemXml = items.map(({ slug, data }) => {
    const url = `${SITE}/blog/${slug}`
    const category = typeof data.category === 'string' ? getCategory(data.category) : undefined
    return [
      '    <item>',
      `      <title>${escapeXml(String(data.title))}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${rfc822(String(data.date))}</pubDate>`,
      typeof data.description === 'string' ? `      <description>${escapeXml(data.description)}</description>` : '',
      category ? `      <category>${escapeXml(category.name)}</category>` : '',
      typeof data.cover === 'string'
        ? `      <enclosure url="${escapeXml(SITE + data.cover)}" type="image/${data.cover.endsWith('.png') ? 'png' : 'jpeg'}" length="0" />`
        : '',
      '    </item>',
    ]
      .filter(Boolean)
      .join('\n')
  })

  const lastBuild = items[0] ? rfc822(String(items[0].data.date)) : new Date().toUTCString()

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Factory Flow Blog</title>
    <link>${SITE}/blog</link>
    <description>Product updates, guides, and news from the Factory Flow team.</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${SITE}${FEED_PATH}" rel="self" type="application/rss+xml" />
${itemXml.join('\n')}
  </channel>
</rss>
`
}

export default function blogFeed({ enabled, root }: { enabled: boolean; root: string }): Plugin {
  const contentDir = path.join(root, 'src/content/blog')

  let isBuild = false

  return {
    name: 'blog-feed',
    // Run before Vite's own ?raw handling so our load() wins for post files.
    enforce: 'pre',

    configResolved(config) {
      isBuild = config.command === 'build'
    },

    load(id) {
      if (!isBuild) return null
      const [file, query] = id.split('?')
      if (!query?.split('&').includes('raw')) return null
      if (path.dirname(path.resolve(file)) !== contentDir || !file.endsWith('.md')) return null

      const raw = fs.readFileSync(file, 'utf8')
      const publish = enabled && parseFrontmatter(raw).data.draft !== true
      return `export default ${JSON.stringify(publish ? raw : '')}`
    },

    transformIndexHtml(html) {
      if (!enabled) return html
      return html.replace(
        '</head>',
        `  <link rel="alternate" type="application/rss+xml" title="Factory Flow Blog" href="${FEED_PATH}" />\n  </head>`,
      )
    },

    // Serve the feed under `npm run dev` too, so it can be checked locally.
    configureServer(server) {
      if (!enabled) return
      server.middlewares.use(FEED_PATH, (_req, res) => {
        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
        res.end(buildFeed(contentDir))
      })
    },

    generateBundle() {
      if (!enabled) return
      this.emitFile({ type: 'asset', fileName: FEED_PATH.slice(1), source: buildFeed(contentDir) })
    },
  }
}
