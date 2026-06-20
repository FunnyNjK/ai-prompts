# example/

A minimal, idiomatic slice showing the patterns this template recommends. It lives
under `example/` so it never clashes with the `src/` tree the Vite scaffold generates.
Copy what you need into `src/`, then delete this folder.

```
example/
  lib/api.ts                 # typed API client — one function per endpoint, no `any`
  hooks/useUser.ts           # TanStack Query hook wrapping the client
  routes/UserProfile.tsx     # route component consuming the hook (loading/error/success)
  routes/UserProfile.test.tsx# Vitest + Testing Library component test (mocked API)
```

## The flow it demonstrates

1. **`lib/api.ts`** — fetch wrapper that throws on non-2xx and returns typed data.
   Base URL comes from `VITE_API_BASE_URL` (public; never put secrets in `VITE_` vars).
2. **`hooks/useUser.ts`** — `useQuery` keyed by `['user', id]`, so caching, retries,
   and loading/error state are handled for you instead of in `useEffect`.
3. **`routes/UserProfile.tsx`** — renders the three query states explicitly.
4. **`routes/UserProfile.test.tsx`** — mocks the client, wraps the component in a fresh
   `QueryClient`, and asserts both the success and error renders.

The app must be wrapped in a `QueryClientProvider` for the hook to work:

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* your routes */}
    </QueryClientProvider>
  );
}
```
