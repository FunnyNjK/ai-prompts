# example/

Illustrative source showing the Next.js **server/client split**. It lives under
`example/` so it never clashes with the app `create-next-app` generates for you.

To use a piece: move the file into your `src/` tree (e.g. `page.tsx` ->
`src/app/page.tsx`, the test next to the component it covers) and adjust imports.

| File | What it shows |
|---|---|
| `app/page.tsx` | A **Server Component** page (no `"use client"`). Reads data server-side, renders the client island. |
| `components/counter.tsx` | A `"use client"` component with `useState` — the interactive island. |
| `components/counter.test.tsx` | A **Vitest** + Testing Library component test for the client component. |
| `e2e/home.spec.ts` | A **Playwright** smoke test driving the rendered page. |

The point: data fetching and secrets stay in the Server Component; only the small
interactive `Counter` opts into the client bundle with `"use client"`.
