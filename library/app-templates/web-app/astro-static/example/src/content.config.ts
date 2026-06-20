import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// A `blog` content collection: Markdown files in src/content/blog/,
// each validated against a Zod schema. `getCollection('blog')` returns
// fully typed entries derived from this schema.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
