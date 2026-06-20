# Example — a secure IPC slice

A minimal, complete walk through the 3-process split: the renderer asks the main
process to greet a name, main validates the input and replies, and the result
renders with loading/error states. It's intentionally tiny — the point is the
**boundary discipline**, which is the pattern you copy for every real feature.

## The flow

```
renderer (App.tsx)
  └─ window.app.greet({ name })            // typed bridge, no Node access
       └─ preload (preload.ts)
            └─ ipcRenderer.invoke('app:greet', request)   // named method only
                 └─ main (main.ts)
                      └─ ipcMain.handle('app:greet', …)
                           ├─ parseGreetRequest(raw)       // validate untrusted input
                           └─ handleGreet(request)         // pure logic → response
```

The channel name, request type, response type, and the exposed-API interface all
live in **one shared contract** (`src/shared/ipc.ts`) so the three processes can't
drift apart.

## Where each file goes

Copy these into your scaffold's `src/` (this folder mirrors that layout):

| File | Process | Role |
|---|---|---|
| `src/shared/ipc.ts` | shared | Channel constants + request/response types + the `AppApi` interface. No runtime imports. |
| `src/main/main.ts` | main | App lifecycle, `createWindow()` with hardened `webPreferences` + CSP/navigation/permission/single-instance hardening, registers `ipcMain.handle`. Assumes the scaffold's `electron-squirrel-startup` dep and `MAIN_WINDOW_VITE_*` globals. |
| `src/main/greet.ts` | main | Pure validation + handler logic (Electron-free, so it's unit-testable). |
| `src/main/ipc.test.ts` | main | Vitest tests for the validation/handler logic — no Electron runtime needed. |
| `src/preload/preload.ts` | preload | `contextBridge.exposeInMainWorld('app', …)` — named methods, no generic passthrough. |
| `src/renderer/App.tsx` | renderer | React component that calls `window.app.greet` with loading/error states. |
| `src/renderer/main.tsx` | renderer | Mounts `<App>` into `#root` (referenced by the scaffold's `index.html`). |
| `src/renderer/global.d.ts` | renderer | Augments `Window` with the `app` API so `window.app` is typed. |
| `index.html` | renderer | Vite renderer entry; loads `main.tsx` and carries the production CSP `<meta>` fallback. The scaffold generates this — shown here so the slice is runnable-shaped. |
| `vite.renderer.config.ts` | build | The renderer Vite config with `@vitejs/plugin-react`. Lives at the project root (not `src/`); referenced by `forge.config.ts`. |

## Run the tests

```bash
npm test          # vitest run — exercises parseGreetRequest + handleGreet
```

## Add your own channel (the recipe)

1. Add a channel name + request/response types to `src/shared/ipc.ts`, and a method
   to `AppApi`.
2. In main, write a `parse*` that narrows the untrusted payload (throw on bad
   shapes) and a handler; register it with `ipcMain.handle`.
3. In preload, add the matching named method to the exposed `api` object.
4. The renderer can now call `window.app.<method>` — fully typed, no `any`.
5. Unit-test the `parse*`/handler logic with Vitest — no Electron runtime required.

> **Note on thrown errors:** when a handler throws (e.g. `parseGreetRequest`
> rejects bad input), Electron serializes the `Error` back across `invoke`, so the
> renderer sees a message prefixed with `Error invoking remote method 'app:greet':`.
> If you want the clean validation message in the UI, have the handler catch and
> return a discriminated result (`{ ok: false, error }`) instead of throwing.
