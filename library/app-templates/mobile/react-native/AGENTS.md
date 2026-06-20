# AGENTS.md — React Native + Expo

## Stack
React Native · Expo (Expo Router) · TypeScript (strict).

## Commands
- Run: `npx expo start`
- Test: `npm test` (Jest + RN Testing Library)
- Lint/typecheck: `npm run lint` · `npm run typecheck`

## Conventions
- Screens in `app/` (Expo Router file-based nav); reusable UI in `components/`.
- Type API responses and navigation params.
- Handle loading / error / empty states explicitly on every async view.
- Isolate platform differences with `Platform.select` or `.ios/.android` files.
- Keep API clients/helpers framework-agnostic in `lib/`.

## Do / avoid
- ✅ Test components and hooks with RN Testing Library.
- ✅ Memoize expensive lists; use `FlatList` for long lists.
- ❌ Don't block the JS thread with heavy sync work.
- ❌ Don't hardcode secrets in the app bundle.

## Guardrails
- Match existing patterns; small verified steps; run lint + tests before done.
- Don't add dependencies without flagging them. Don't commit/push unless asked.

(Baselines: `library/shared/standards/`. Review subagents/commands: `library/tools/`.)
