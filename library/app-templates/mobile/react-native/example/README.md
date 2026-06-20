# example/

Illustrative, idiomatic source for the **Expo Router + typed-fetch** pattern. It
lives under `example/` so it never clashes with the app `create-expo-app` scaffolds
for you (and so this template ships no competing `package.json` — the scaffold owns that).

To use a piece: move the file into your project tree and adjust imports.

| File | Move to | What it shows |
|---|---|---|
| `app/user/[id].tsx` | `app/user/[id].tsx` | An **Expo Router** screen on a dynamic route. Reads the param, drives the hook, and handles **loading / error / empty / success** explicitly. |
| `lib/api.ts` | `lib/api.ts` | A **typed API client** — one function per endpoint, no `any`. Reads the base URL from `EXPO_PUBLIC_API_BASE_URL` (public, no secrets). |
| `hooks/useUser.ts` | `hooks/useUser.ts` | A **custom hook** wrapping the client with `AbortController` cleanup and the three async states. |
| `__tests__/UserScreen.test.tsx` | next to the screen, or keep in `__tests__/` | A **React Native Testing Library** test covering loading, error, empty, and success — mocks the route param and the API client. |

The point: data fetching is typed and isolated in `lib/`, the hook owns async state,
and the screen renders every state. No secrets ever reach the bundle — see the
repo-root `app.config.ts` and `.env.example` for the `EXPO_PUBLIC_` / expo-constants
pattern.
