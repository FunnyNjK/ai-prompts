# AGENTS.md — React Native + Expo

## Stack
React Native · Expo (Expo Router) · TypeScript (strict).

## Commands
- Run: `npx expo start`
- Test: `npm test` (Jest + RN Testing Library)
- Lint/typecheck: `npm run lint` · `npm run typecheck`
  - The default `create-expo-app` starter ships `lint` and `test` but NOT `typecheck`; add `"typecheck": "tsc --noEmit"`.
- Scaffold: `npx create-expo-app@latest my-app` (no `--template` value = default tabs starter).

## Conventions
- Screens in `app/` (Expo Router file-based nav); reusable UI in `components/`.
- Type API responses and navigation params.
- Handle loading / error / empty states explicitly on every async view.
- Isolate platform differences with `Platform.select` or `.ios/.android` files.
- Keep API clients/helpers framework-agnostic in `lib/`.
- TypeScript: extend `expo/tsconfig.base`, but set `strict: true` yourself — the base does not.

## Do / avoid
- ✅ Test components and hooks with RN Testing Library.
- ✅ Memoize expensive lists; use `FlatList` for long lists.
- ❌ Don't block the JS thread with heavy sync work.
- ❌ Don't hardcode secrets in the app bundle.

## Secrets
- Public config: prefix env vars `EXPO_PUBLIC_` in `.env`; read via `process.env.EXPO_PUBLIC_FOO` (inlined into the bundle — public).
- Non-secret runtime config: `extra` in `app.config.ts`, read via `Constants.expoConfig?.extra` (expo-constants). Also bundled — not for secrets.
- Real secrets never reach the client: keep them server-side or inject at build time with EAS secrets (`eas secret:create`).

## Guardrails
- Match existing patterns; small verified steps; run lint + tests before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
