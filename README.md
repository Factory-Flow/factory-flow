# Factory Flow marketing site

Marketing site built with React, TypeScript, Vite, and Material UI.

## Beta signup configuration

The hero section includes an inline beta signup form backed by Loops. Set `VITE_LOOPS_FORM_ID` to your Loops newsletter form ID (for example, `cmgql2ir8e5fo180ietgz744n`) so submissions post to `https://app.loops.so/api/newsletter-form/{id}`.

Without this environment variable the form stays disabled and shows a reminder banner in development.

## Gateway download

The Factory Flow Gateway section has a "Download Gateway" button that opens a modal collecting the
visitor's platform and email, verifying them with Cloudflare Turnstile, then posting to the
[`download-factory-flow-gateway`](https://github.com/Factory-Flow/factory-flow-cloudflare) Worker's
`/request` endpoint — the Worker emails a one-time, one-hour download link for the matching installer.

Set `VITE_TURNSTILE_SITE_KEY` to the Turnstile Site Key for this domain (from the Cloudflare Turnstile
dashboard — the matching Secret Key lives on the Worker, not here). Without it, the modal skips
rendering the Turnstile widget and the Worker's Turnstile check will reject every submission.

This repo deploys via GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)), which
doesn't read `.env.production` — it only sees whatever env vars the workflow itself passes to
`npm run build:gh`. So the real key needs to be a repo secret, passed to that build step:

```yaml
- name: Build (GitHub Pages)
  run: npm run build:gh
  env:
    VITE_TURNSTILE_SITE_KEY: ${{ secrets.VITE_TURNSTILE_SITE_KEY }}
```

`.env.production` is only consulted for a local `vite build --mode production`.

`VITE_DOWNLOAD_API_URL` optionally overrides the Worker origin (defaults to
`https://downloads.factoryflow.io`) — useful for pointing a local build at `wrangler dev`.

Set `VITE_SHOW_GATEWAY_DOWNLOAD=false` (as a repo variable/secret passed to the build step, same as
above) to hide the "Download Gateway" button and skip mounting the modal entirely — e.g. while the
Worker's R2 bucket isn't populated yet. It defaults to shown; any value other than the literal
string `"false"` keeps it visible.

## Comparison pages

The comparison pages (`/compare` and `/compare/:slug`), the "How Factory Flow compares" section on
the homepage, and the footer's Compare link sit behind `VITE_SHOW_COMPARISONS`. They're off unless it
is set to the literal string `"true"`; while off, the `/compare` URLs redirect to the homepage. Set it
in `.env.development` to work on them locally, or pass it to the build step to ship them.

## Blog

The blog (`/blog`, `/blog/:slug`, `/blog/category/:category`) and the footer's Blog link sit behind
`VITE_SHOW_BLOG`. Like comparisons, it's off unless set to the literal string `"true"`, and its URLs
redirect home while off.

- **Posts** are Markdown files in `src/content/blog/`. The filename is the URL slug. The frontmatter
  fields (title, description, date, category, author, cover, tags, featured, draft) are documented at
  the top of `src/data/blog.ts`.
- **Categories** live in `src/data/blogCategories.ts`. A post whose `category` isn't listed there
  fails loudly in dev and is skipped in production builds. Every category gets a filter chip on /blog,
  even before it has posts.
- **Edits**: add `updated: YYYY-MM-DD` after a meaningful change and the post page shows
  "Updated <date>" next to the publish date. Skip it for typo fixes.
- **RSS**: the build writes `/blog/rss.xml` (newest 30 published posts, no drafts) and adds the
  feed link to the page head. `npm run dev` serves it too. Only generated while the blog flag is on.
- **Search**: the search box on /blog filters by title, description, tags, category, and body text,
  in the browser. Results live at `/blog?q=…`, so they can be shared.
- **Drafts** (`draft: true`) show only under `npm run dev`, marked with a Draft badge.
- **Cover images** go in `public/blog/` and are referenced as `cover: /blog/your-image.jpg` (add
  `coverAlt` to describe it, and `badge: Beta` or similar to put a small label on it). Posts without one show a logo placeholder.

## About page

`/about` and its footer link (under Company) sit behind `VITE_SHOW_ABOUT`, off unless `"true"`.
All of its content is in constants at the top of `src/AboutPage.tsx`. Its pricing and cancellation
claims mirror the Pricing and FAQ sections, so update both together. The team section stays hidden
until the `team` list has someone in it; photos go in `public/about/`.

## Analytics

Google Analytics 4 is wired up with measurement ID `G-MBRSNLKTMD` in production builds only. The tracker initializes automatically and records page views for every route change when deployed.
