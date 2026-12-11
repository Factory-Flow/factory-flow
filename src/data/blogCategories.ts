/*
 * Blog categories. A post's `category` frontmatter must match one of these slugs.
 * Order here is the order of the filter chips on /blog.
 */

export type BlogCategory = {
  /** URL segment — listing lives at /blog/category/{slug} */
  slug: string;
  name: string;
  description: string;
};

export const blogDescription = 'Product updates, guides, and news from the Factory Flow team.';

export const blogCategories: BlogCategory[] = [
  {
    slug: 'product',
    name: 'Product updates',
    description: "What's new in Factory Flow and how to get the most out of it.",
  },
  {
    slug: 'guides',
    name: 'Guides',
    description: 'Step-by-step help connecting machines and setting up lines.',
  },
  {
    slug: 'engineering',
    name: 'Engineering',
    description: 'How we build and run Factory Flow, from the Gateway to the cloud.',
  },
  {
    slug: 'industry',
    name: 'Industry',
    description: 'Notes on manufacturing, operations, and the tools around them.',
  },
];

export function getCategory(slug: string): BlogCategory | undefined {
  return blogCategories.find((c) => c.slug === slug);
}
