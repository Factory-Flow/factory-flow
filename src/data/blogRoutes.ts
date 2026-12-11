export function blogPostPath(slug: string) {
  return `/blog/${encodeURIComponent(slug)}/`;
}

export function blogPostMarkdownPath(slug: string, extension: 'md' | 'txt' = 'md') {
  return `/blog/${encodeURIComponent(slug)}.${extension}`;
}
