---
title: Hello, World
description: The first post — proves the content collection, schema, and page query all wire together.
pubDate: 2026-01-15
tags:
  - astro
  - getting-started
---

Welcome. This Markdown file lives in `src/content/blog/` and is validated
against the Zod schema in `src/content.config.ts`. The frontmatter above must
satisfy that schema or `astro check` / the build will fail.

Query it from a page with `getCollection('blog')` — see
`src/pages/blog/index.astro`.
