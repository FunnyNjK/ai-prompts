# AGENTS.md — Electron + React (Forge + Vite + TypeScript)

## Stack
Electron 33 · Electron Forge 7 (`@electron-forge/plugin-vite`) · Vite 5 · React 18 ·
TypeScript (strict) · Vitest · npm. Three-process split: **main** (Node/Electron) ·
**preload** (contextBridge) · **renderer** (React).

## Commands
- Dev: `npm start` (`electron-forge start` — Vite HMR for the renderer)
- Package: `npm run package` (`electron-forge package`, unpackaged → `out/`)
- Make installers: `npm run make` (`electron-forge make`, per-OS distributables)
- Test: `npm test` (`vitest run`)
- Lint/typecheck: `npm run lint` (`eslint .`) · `npm run typecheck` (`tsc --noEmit`)

## Conventions
- **3-process split is non-negotiable.** Code goes in `src/main`, `src/preload`,
  `src/renderer`, or `src/shared` — never blur the boundaries.
- **All privileged work lives in main**, behind a typed `contextBridge` API:
  filesystem, network, child processes, native modules, secrets. The renderer never
  touches Node.
- **The renderer is sandboxed and untrusted.** `contextIsolation: true`,
  `nodeIntegration: false`, `sandbox: true`, `webSecurity: true` on every
  `BrowserWindow`. Treat it like a browser tab you don't control.
- **One explicit IPC surface.** Channel names and request/response types live in
  `src/shared/ipc.ts`. Preload exposes **named methods only** — never a generic
  `invoke(channel, ...args)` passthrough.
- **Validate every IPC argument in main** before acting on it. IPC input is
  attacker-controlled; narrow and reject bad shapes at the handler boundary.
- Type the exposed API in `renderer/global.d.ts`. Share types via `src/shared`; no
  `any`. TypeScript strict stays on.

## Do / avoid
- ✅ Add each new capability as a named, typed IPC method with input validation in main.
- ✅ Keep secrets and credentials in main; pass only the minimum result to the renderer.
- ✅ Externalize native modules in `vite.main.config.ts`, unpack from the asar, and
  rebuild against the Electron ABI in a `packageAfterPrune` hook.
- ✅ Harden every window beyond `webPreferences`: a restrictive CSP, a
  `setWindowOpenHandler`/`will-navigate` deny-by-default, and a permission handler.
- ❌ Never set `nodeIntegration: true` or disable `contextIsolation` / `sandbox`.
- ❌ Never expose `ipcRenderer`, `require`, or a generic invoke through `contextBridge`.
- ❌ Never load remote/untrusted URLs into a window that has a privileged preload.
- ❌ Never add `@electron/remote` — it re-exposes main to the renderer; use a named
  IPC method instead.
- ❌ Don't disable strict TS or the linter to silence errors; fix the type/shape.

## Guardrails
- Match existing patterns; small verified steps; run `npm run lint && npm run typecheck && npm test` before done.
- Don't add dependencies (especially native modules) without flagging them. Don't commit/push unless asked.

(Engineering baselines: follow your team's coding, testing, security, and API standards.)
