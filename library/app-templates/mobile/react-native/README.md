# React Native + Expo (mobile)

A starter for a cross-platform mobile app on React Native with Expo + TypeScript.

## Scaffold

```bash
npx create-expo-app@latest my-app --template
cd my-app
```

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
- **Commands**: `npx expo start` · `npm test` · `npm run lint`.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from [`../../../tools/`](../../../tools/).
