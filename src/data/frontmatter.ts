/*
 * Frontmatter parser for blog posts. Shared by the site (src/data/blog.ts) and the RSS
 * feed builder in vite.config.ts, so it must stay free of browser- or Vite-only APIs.
 */

export type Frontmatter = Record<string, string | string[] | boolean>;

/** Parses the small YAML subset we use: `key: value`, `key: [a, b]`, true/false. */
export function parseFrontmatter(raw: string): { data: Frontmatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };

  const data: Frontmatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*?)(?:\s+#.*)?$/);
    if (!m) continue;
    const [, key, rawValue] = m;
    let value = rawValue;
    if (/^\[.*\]$/.test(value)) {
      data[key] = value
        .slice(1, -1)
        .split(',')
        .map((v) => unquote(v.trim()))
        .filter(Boolean);
    } else if (value === 'true' || value === 'false') {
      data[key] = value === 'true';
    } else {
      value = unquote(value);
      data[key] = value;
    }
  }
  return { data, body: match[2] };
}

function unquote(v: string) {
  return v.replace(/^(['"])(.*)\1$/, '$2');
}
