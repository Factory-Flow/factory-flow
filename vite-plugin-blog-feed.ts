/*
 * Blog build plugin:
 *  - Excludes draft content from production bundles and exports. Local development includes drafts.
 *  - Generates /blog/rss.xml from src/content/blog/*.md and adds the feed's <link> to the page head.
 *  - Writes static HTML entry points for listings and published posts.
 *  - Exports Markdown for published posts and advertises it as an alternate format.
 */
import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'
import { parseFrontmatter, type Frontmatter } from './src/data/frontmatter'
import { blogCategories, blogDescription, getCategory } from './src/data/blogCategories'
import { blogPostMarkdownPath, blogPostPath } from './src/data/blogRoutes'

const SITE = 'https://factoryflow.io'
const FEED_PATH = '/blog/rss.xml'
const MAX_ITEMS = 30
const defaultImage = {
  url: `${SITE}/social/og-image.png`,
  type: 'image/png',
  width: '1200',
  height: '630',
  alt: 'Factory Flow logo',
}

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Dates are YYYY-MM-DD; noon UTC keeps the day stable in every timezone.
const rfc822 = (isoDate: string) => new Date(`${isoDate}T12:00:00Z`).toUTCString()

function readPost(contentDir: string, file: string) {
  const { data, body } = parseFrontmatter(fs.readFileSync(path.join(contentDir, file), 'utf8'))
  const { title, date } = data
  if (typeof title !== 'string' || !title || typeof date !== 'string' || !date) return
  return { slug: file.slice(0, -3), title, date, data, body }
}

function readPublishedPosts(contentDir: string) {
  return fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith('.md'))
    .flatMap((file) => {
      const post = readPost(contentDir, file)
      return post && post.data.draft !== true ? [post] : []
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

type SourcePost = NonNullable<ReturnType<typeof readPost>>

const postUrl = (slug: string) => `${SITE}${blogPostPath(slug)}`

function articleMarkdown(post: SourcePost) {
  const { author, description } = post.data
  const byline = typeof author === 'string' && author ? `${post.date} · ${author}` : post.date
  return [
    `# ${post.title}`,
    typeof description === 'string' ? description : '',
    byline,
    `[Original article](${postUrl(post.slug)})`,
    post.body.trim(),
  ].filter(Boolean).join('\n\n') + '\n'
}

const dimension = (value: Frontmatter[string] | undefined) =>
  typeof value === 'string' && /^[1-9]\d*$/.test(value) ? value : undefined

function previewImage(post: SourcePost, publicDir: string) {
  const { cover, coverAlt, coverWidth, coverHeight } = post.data
  if (typeof cover !== 'string' || !/^\/(?!\/).+\.(?:jpe?g|png)$/i.test(cover)) return defaultImage

  const filename = path.resolve(publicDir, `.${cover}`)
  const relative = path.relative(publicDir, filename)
  if (relative.startsWith('..') || path.isAbsolute(relative)) return defaultImage

  const file = fs.statSync(filename, { throwIfNoEntry: false })
  if (!file?.isFile() || file.size === 0 || file.size >= 5_000_000) return defaultImage

  const url = new URL(cover.split('/').map(encodeURIComponent).join('/'), SITE).href
  return {
    url,
    type: /\.png$/i.test(cover) ? 'image/png' : 'image/jpeg',
    width: dimension(coverWidth),
    height: dimension(coverHeight),
    alt: typeof coverAlt === 'string' && coverAlt ? coverAlt : `Cover for ${post.title}`,
  }
}

type BlogPageMetadata = {
  title: string
  description: string
  url: string
  type?: 'website' | 'article'
  image?: ReturnType<typeof previewImage>
  markdownPath?: string
}

function blogPageHtml(html: string, { title, description, url, type = 'website', image = defaultImage, markdownPath }: BlogPageMetadata) {
  const meta = [
    ['name', 'description', description],
    ['property', 'og:type', type],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', image.url],
    ['property', 'og:image:type', image.type],
    ['property', 'og:image:width', image.width],
    ['property', 'og:image:height', image.height],
    ['property', 'og:image:alt', image.alt],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image.url],
    ['name', 'twitter:image:alt', image.alt],
  ] as const

  const keys = meta.map(([, name]) => name).join('|')
  const existing = new RegExp(`^[ \\t]*<meta\\s+(?:name|property)="(?:${keys})"[^>]*>\\r?\\n`, 'gm')
  const tags = meta.flatMap(([attribute, name, value]) =>
    value ? [`    <meta ${attribute}="${name}" content="${escapeXml(value)}" />\n`] : [],
  ).join('')
  const alternate = markdownPath
    ? `    <link rel="alternate" type="text/markdown" href="${markdownPath}" title="Markdown" />\n`
    : ''
  const documentTitle = `${title} | ${type === 'website' && title === 'Blog' ? 'Factory Flow' : 'Factory Flow Blog'}`

  return html
    .replace(existing, '')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeXml(documentTitle)}</title>`)
    .replace(/<link rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${escapeXml(url)}" />`)
    .replace('</head>', () => `${tags}${alternate}  </head>`)
}

function writePage(folder: string, html: string) {
  fs.mkdirSync(folder, { recursive: true })
  fs.writeFileSync(path.join(folder, 'index.html'), html)
  // Serve the same metadata on URLs with and without a trailing slash.
  fs.writeFileSync(`${folder}.html`, html)
}

function buildFeed(contentDir: string): string {
  const items = readPublishedPosts(contentDir).slice(0, MAX_ITEMS)

  const itemXml = items.map(({ slug, title, date, data }) => {
    const url = escapeXml(postUrl(slug))
    const category = typeof data.category === 'string' ? getCategory(data.category) : undefined
    return [
      '    <item>',
      `      <title>${escapeXml(title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${rfc822(date)}</pubDate>`,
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

  const lastBuild = items[0] ? rfc822(items[0].date) : new Date().toUTCString()

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Factory Flow Blog</title>
    <link>${SITE}/blog/</link>
    <description>${escapeXml(blogDescription)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${SITE}${FEED_PATH}" rel="self" type="application/rss+xml" />
${itemXml.join('\n')}
  </channel>
</rss>
`
}

export default function blogFeed(root: string): Plugin {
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
      const publish = parseFrontmatter(raw).data.draft !== true
      return `export default ${JSON.stringify(publish ? raw : '')}`
    },

    transformIndexHtml(html) {
      return html.replace(
        '</head>',
        `  <link rel="alternate" type="application/rss+xml" title="Factory Flow Blog" href="${FEED_PATH}" />\n  </head>`,
      )
    },

    // Serve the feed and both Markdown formats during local development.
    configureServer(server) {
      server.middlewares.use(FEED_PATH, (_req, res) => {
        res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
        res.end(buildFeed(contentDir))
      })
      server.middlewares.use((req, res, next) => {
        const requestPath = req.url?.split('?')[0] ?? ''
        if (!/^\/blog\/[^/]+\.(?:md|txt)$/.test(requestPath) || (req.method !== 'GET' && req.method !== 'HEAD')) {
          next()
          return
        }

        const extension = requestPath.endsWith('.md') ? 'md' : 'txt'
        const file = fs.readdirSync(contentDir).find((name) =>
          name.endsWith('.md') && blogPostMarkdownPath(name.slice(0, -3), extension) === requestPath,
        )
        const post = file ? readPost(contentDir, file) : undefined
        if (!post || typeof post.data.category !== 'string' || !getCategory(post.data.category)) {
          res.statusCode = 404
          res.end()
          return
        }

        const type = extension === 'md' ? 'text/markdown' : 'text/plain'
        res.setHeader('Content-Type', `${type}; charset=utf-8`)
        res.end(req.method === 'HEAD' ? undefined : articleMarkdown(post))
      })
    },

    generateBundle() {
      this.emitFile({ type: 'asset', fileName: FEED_PATH.slice(1), source: buildFeed(contentDir) })
    },

    writeBundle({ dir }) {
      if (!dir) return
      const template = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
      const publicDir = path.join(root, 'public')
      const blogDir = path.join(dir, 'blog')
      writePage(blogDir, blogPageHtml(template, { title: 'Blog', description: blogDescription, url: `${SITE}/blog/` }))

      for (const category of blogCategories) {
        writePage(path.join(blogDir, 'category', category.slug), blogPageHtml(template, {
          title: category.name,
          description: category.description,
          url: `${SITE}/blog/category/${category.slug}/`,
        }))
      }

      for (const post of readPublishedPosts(contentDir)) {
        if (typeof post.data.category !== 'string' || !getCategory(post.data.category)) continue
        const folder = path.join(blogDir, post.slug)
        writePage(folder, blogPageHtml(template, {
          title: post.title,
          description: typeof post.data.description === 'string' ? post.data.description : '',
          url: postUrl(post.slug),
          type: 'article',
          image: previewImage(post, publicDir),
          markdownPath: blogPostMarkdownPath(post.slug),
        }))
        const markdown = articleMarkdown(post)
        fs.writeFileSync(`${folder}.md`, markdown)
        // Browsers need a UTF-8 marker when static hosts omit the charset for plain text.
        fs.writeFileSync(`${folder}.txt`, `\uFEFF${markdown}`)
      }
    },
  }
}
