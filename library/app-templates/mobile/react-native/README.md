# React Native + Expo (mobile)

A starter for a cross-platform mobile app on React Native with Expo + TypeScript.

This template is a set of **drop-in config + a minimal example** — it does **not** ship
a `package.json`, because `create-expo-app` generates one for you. Scaffold first, then
copy these files in.

## Scaffold

```bash
# Default tabs starter (TypeScript, Expo Router) — no --template flag needed:
npx create-expo-app@latest my-app
cd my-app

# Or pick a specific starter interactively / by name:
#   npx create-expo-app@latest my-app --template          # opens the picker
#   npx create-expo-app@latest my-app --template tabs      # tabs (default)
#   npx create-expo-app@latest my-app --template blank     # minimal
```

### What the default starter already ships

The default (tabs) starter comes with TypeScript, Expo Router, and these scripts:
`start`, `android`, `ios`, `web`, **`lint`**, **`test`** (jest-expo). It does **not**
ship a `typecheck` script — add one (below).

## Drop in these files

After scaffolding, copy in from this template:

| File | Purpose |
|---|---|
| `app.config.ts` | Dynamic Expo config showing the `EXPO_PUBLIC_` + `extra`/expo-constants secrets pattern. |
| `.env.example` | Public-env template (copy to `.env`). |
| `tsconfig.json` | Extends `expo/tsconfig.base` with `strict: true` turned on. |
| `jest.config.js` · `jest.setup.ts` | jest-expo + RN Testing Library wiring. |
| `.gitignore` | Expo-specific additions to merge into the scaffold's file. |
| `.github/workflows/ci.yml` | CI: lint → typecheck → test. |
| `example/` | A minimal, idiomatic screen + API client + hook + test (see [`example/README.md`](example/README.md)). |

## package.json scripts

The default starter ships `lint` and `test`. **Add `typecheck`** (and confirm the
other two exist):

```jsonc
{
  "scripts": {
    "start": "expo start",
    "lint": "expo lint",                 // ships with the default starter
    "test": "jest --watchAll=false",     // ships with the default starter (jest-expo)
    "typecheck": "tsc --noEmit"          // ADD THIS — the starter does not include it
  }
}
```

If the test deps are missing (blank starter), install them:

```bash
npx expo install jest-expo
npm i -D jest @testing-library/react-native @types/jest
```

## TypeScript

The scaffold's `tsconfig.json` extends `expo/tsconfig.base`, which wires up RN's JSX
and module resolution — **but does not enable `strict`**. The `tsconfig.json` in this
template turns `strict: true` on (and adds an optional `@/*` path alias). Keep strict on
and type API responses + navigation params.

## Secrets

Don't hardcode secrets in the app bundle. The mechanism:

- **Public config** → prefix env vars with `EXPO_PUBLIC_` in `.env`. Expo inlines those
  into the JS bundle; read them via `process.env.EXPO_PUBLIC_FOO` (see
  `example/lib/api.ts`). They ship to the device — public by definition.
- **Non-secret runtime config** → put it under `extra` in `app.config.ts` and read it
  with `Constants.expoConfig?.extra` (expo-constants). `extra` is also bundled, so it is
  **not** a place to hide secrets.
- **Real secrets** (signing keys, private tokens) → never in the client. Keep them
  server-side, or inject at build time with **EAS secrets** (`eas secret:create`).
  Anything in the app binary is extractable.

See `app.config.ts` and `.env.example`.

## .gitignore

`create-expo-app` writes a `.gitignore`. **Merge** this template's `.gitignore` into it
(don't replace) — it adds Expo-specific entries: `.expo/`, `dist/`, `expo-env.d.ts`,
generated `/ios/` + `/android/`, and `.env*` (with `!.env.example`).

## Recommended layout

```
app/                # Expo Router: file-based screens & layouts
components/          # reusable UI
hooks/              # custom hooks
lib/                # API clients, helpers (framework-agnostic)
constants/          # theme, config
assets/             # images, fonts
__tests__/          # Jest + React Native Testing Library
```

## Stack guidance

- **Expo Router** for file-based navigation; keep screens in `app/`, presentational UI in `components/`.
- **TypeScript strict**; type API responses and navigation params.
- **State**: local state + context for small apps; a store (Zustand/Redux) only when needed.
- **Platform differences**: isolate with `Platform.select` / `.ios.tsx` / `.android.tsx`.
- **Networking**: a typed API client in `lib/`; handle loading/error/empty states explicitly.
- **Testing**: Jest + React Native Testing Library for components and hooks.
- **Commands**: `npx expo start` · `npm test` · `npm run lint` · `npm run typecheck`.

## CI

`.github/workflows/ci.yml` runs **lint → typecheck → test** on push/PR. **EAS build and
app-store submission are out of scope** — they need an Expo account and EAS credentials
and run on Expo's infra; wire that up separately via [EAS](https://docs.expo.dev/eas/).

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
