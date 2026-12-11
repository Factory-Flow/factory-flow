export const BLOG_MAIN_ID = 'blog-content';

export default function BlogSkipLink() {
  return (
    <a
      href={`#${BLOG_MAIN_ID}`}
      className="fixed left-3 top-3 z-[60] -translate-y-[calc(100%+1rem)] rounded-md bg-canvas px-4 py-2 font-semibold text-ink focus:translate-y-0 focus:outline-2 focus:outline-offset-2 focus:outline-accent"
    >
      Skip to content
    </a>
  );
}
