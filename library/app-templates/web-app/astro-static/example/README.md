# example/

A minimal, idiomatic slice showing content collections wired end to end. It is
**not** a standalone Astro app — graft these files onto a fresh scaffold
(`npm create astro@latest`) by copying them under `src/`:

```
example/
  src/
    content.config.ts          → src/content.config.ts   (Zod-validated `blog` collection)
    content/blog/hello-world.md → src/content/blog/...    (one content entry)
    lib/posts.ts               → src/lib/posts.ts         (pure, testable helper)
    pages/blog/index.astro     → src/pages/blog/index.astro (queries via getCollection)
  tests/
    posts.test.ts              → tests/posts.test.ts      (Vitest unit test)
```

Verify it:

- `npx astro check` — type-checks the schema, frontmatter, and the page.
- `npm run test` — runs `tests/posts.test.ts` (after you add Vitest + the `test`
  script; see the root README).
- `npm run build` — renders `/blog/` to static HTML in `dist/`.
