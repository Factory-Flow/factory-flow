/* Build-time feature flags, read from VITE_* env vars. Off unless set to the literal string "true". */

/** Comparison pages (/compare, /compare/:slug), the homepage comparisons section, and the footer link. */
export const SHOW_COMPARISONS = import.meta.env.VITE_SHOW_COMPARISONS === 'true';

/** Blog (/blog, /blog/:slug, /blog/category/:slug) and the footer link. */
export const SHOW_BLOG = import.meta.env.VITE_SHOW_BLOG === 'true';

/** About page (/about) and its footer link. */
export const SHOW_ABOUT = import.meta.env.VITE_SHOW_ABOUT === 'true';
