# Electron + React (Forge + Vite + TypeScript)

A starter for a cross-platform desktop app on **Electron 33 + Electron Forge 7 +
Vite 5 + React 18 + TypeScript (strict)**. It ships **security-hardening config you
paste into your scaffold** plus a **minimal, secure worked example** — the
main / preload / renderer 3-process split with a single typed `contextBridge` IPC
surface — so you start from a locked-down baseline instead of the permissive defaults.

This template deliberately does **not** ship a competing `package.json` or root
config files. The Forge scaffold generates those; this template gives you the
**deltas** (Fuses hardening, secure `webPreferences`, optional native-module
handling) as documented snippets, and the runnable code under `example/`.

## 1. Scaffold

```bash
npm init electron-app@latest my-app -- --template=vite-typescript
```

That generates `package.json`, `forge.config.ts`, `tsconfig.json`, and the three
Vite configs (`vite.main.config.ts`, `vite.preload.config.ts`,
`vite.renderer.config.ts`). It also bundles `electron-squirrel-startup` and the
`MAIN_WINDOW_VITE_DEV_SERVER_URL` / `MAIN_WINDOW_VITE_NAME` globals (declared in
the scaffold's `forge.env.d.ts`) — the example `main.ts` assumes both. Then add
React:

```bash
npm install react react-dom
npm install -D @types/react @types/react-dom @vitejs/plugin-react
npm install -D vitest                       # tests
npm install -D eslint @eslint/js typescript-eslint eslint-plugin-react eslint-plugin-react-hooks globals  # lint
```

If you copy `example/main.ts` into a non-Forge or trimmed scaffold that lacks
`electron-squirrel-startup`, add it explicitly: `npm install electron-squirrel-startup`.

Copy this template's files in. `example/` stays self-contained so it never collides
with the scaffold's generated `src/`.

## 2. Recommended layout

The scaffold drops everything in `src/`. Split it into the three process
boundaries plus a shared contract folder — this is the spine of an Electron app and
the boundary your security depends on:

```
src/
  main/         # Node/Electron main process — ALL privileged work lives here
    main.ts     # app lifecycle, createWindow(), ipcMain.handle(...)
  preload/      # the ONLY bridge between main and renderer
    preload.ts  # contextBridge.exposeInMainWorld — named methods, nothing generic
  renderer/     # the React app — sandboxed, untrusted, no Node access
    main.tsx    # mounts <App>
    App.tsx
    global.d.ts # types the API exposed on window
  shared/       # types/constants shared across processes (no runtime imports)
    ipc.ts      # the IPC channel contract: request/response types + channel names
```

Point Forge at these entries in `forge.config.ts`:

```ts
new VitePlugin({
  build: [
    { entry: 'src/main/main.ts', config: 'vite.main.config.ts', target: 'main' },
    { entry: 'src/preload/preload.ts', config: 'vite.preload.config.ts', target: 'preload' },
  ],
  renderer: [{ name: 'main_window', config: 'vite.renderer.config.ts' }],
})
```

## What ships in this template

| File | Purpose |
|---|---|
| `.gitignore` | Electron / Node / Forge ignore rules (`node_modules`, `out/`, `.vite/`, `dist/`) |
| `.prettierrc` | Formatter config |
| `eslint.config.js` | Flat config: TS-strict + React + react-hooks, with main/preload (Node) vs renderer (browser) overrides and a `disableTypeChecked` escape for build/config files |
| `.github/workflows/ci.yml` | OS matrix (Windows / macOS / Linux) → typecheck, lint, test, then `electron-forge make` per OS |
| `example/` | The full 3-process slice: typed IPC contract, hardened window (CSP/navigation/permissions), typed preload bridge, a React caller, a Vitest test of the handler's validation, plus `index.html` and `vite.renderer.config.ts` so the slice is runnable-shaped |
| `AGENTS.md` | Stack rules for AI tools |

## 3. Strict TypeScript (`tsconfig.json`)

The scaffold's `tsconfig.json` already sets `"strict": true`. Confirm it, and add
the companions this template's "no `any`" discipline assumes:

```jsonc
{
  "compilerOptions": {
    "strict": true,
    "noImplicitOverride": true,
    "noUncheckedIndexedAccess": true,
    "noFallthroughCasesInSwitch": true
  },
  // Type-aware ESLint (eslint.config.js uses recommendedTypeChecked with
  // projectService) needs every linted .ts file covered by a tsconfig. If you
  // lint the build configs, make sure they're included here (or rely on the
  // disableTypeChecked override this template ships for them).
  "include": ["src", "forge.config.ts", "vite.*.config.ts"]
}
```

> If a file is linted but not in any tsconfig `include`, type-aware ESLint fails
> with "… was not found by the project service". The shipped `eslint.config.js`
> sidesteps this for build/config files via a `disableTypeChecked` override.

## 4. Harden the build (`forge.config.ts`)

The scaffold's `forge.config.ts` is functional but not hardened. Add the
**FusesPlugin** so the packaged binary can't be coerced into running as a generic
Node process or loading code from outside the asar:

```ts
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';

// ...inside config.plugins, alongside VitePlugin:
new FusesPlugin({
  version: FuseVersion.V1,
  // Don't let the app be relaunched as a plain Node process (ELECTRON_RUN_AS_NODE).
  [FuseV1Options.RunAsNode]: false,
  // Encrypt cookies at rest (uses the OS keychain).
  [FuseV1Options.EnableCookieEncryption]: true,
  // Ignore NODE_OPTIONS and the --inspect family in the packaged app.
  [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
  [FuseV1Options.EnableNodeCliInspectArguments]: false,
  // Refuse to boot if the asar has been tampered with.
  [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
  // Only ever load app code from the asar, never a loose directory.
  [FuseV1Options.OnlyLoadAppFromAsar]: true,
})
```

Install it: `npm install -D @electron-forge/plugin-fuses @electron/fuses`.

## 5. Secure the window (`webPreferences`)

Every `BrowserWindow` must be created with these `webPreferences`. They are the
load-bearing line between a desktop app and a remote-code-execution surface — the
renderer runs web content and must be treated as untrusted:

```ts
const win = new BrowserWindow({
  width: 1024,
  height: 768,
  webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    contextIsolation: true,   // renderer and preload get separate JS contexts
    nodeIntegration: false,   // no require()/process in the renderer
    sandbox: true,            // renderer runs in an OS sandbox
    webSecurity: true,        // keep same-origin policy on
  },
});
```

See `example/src/main/main.ts` for the full, runnable version. Never set
`nodeIntegration: true`, never disable `contextIsolation`, and never load remote
URLs into a window that has a privileged preload attached.

### Lock down content + navigation

Hardened `webPreferences` is necessary but not sufficient. Add the remaining
Electron security-checklist items (#7 CSP, #13/#14 navigation) — the example
`main.ts` wires all of these:

- **Content-Security-Policy (#7)** — the last defense once a renderer is
  compromised. Ship a restrictive policy via response header in main, and an
  in-document `<meta>` fallback in `index.html`. The Vite dev server needs a
  looser policy (`'unsafe-inline'`, `ws:` for HMR), so branch on dev vs prod:

  ```ts
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': ["default-src 'self'; script-src 'self'"],
      },
    });
  });
  ```

- **Navigation + new windows (#13/#14)** — the renderer should never navigate
  away from the app or open windows. Deny both; send vetted external links to
  the OS browser:

  ```ts
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(MAIN_WINDOW_VITE_DEV_SERVER_URL ?? '')) event.preventDefault();
  });
  ```

- **Permissions** — deny camera/mic/geolocation by default with
  `session.defaultSession.setPermissionRequestHandler((_wc, _p, cb) => cb(false))`;
  grant explicitly per feature.
- **Single-instance lock** — `app.requestSingleInstanceLock()` so a relaunch
  focuses the existing window instead of opening a second one.
- **Never add `@electron/remote`.** It re-opens the main process to the renderer
  and defeats the whole boundary; use a named IPC method instead.

## 6. Native modules (only if you use one)

**Skip this section unless you actually ship a native module** (e.g. `node-pty`,
`better-sqlite3`, `serialport`). Native `.node` binaries are compiled against a
specific Node ABI; Electron uses a *different* ABI, so a module installed by npm
must be **rebuilt against the Electron ABI** and **kept out of the asar** or it
won't load in the packaged app. Three pieces:

**a. Externalize it from the main bundle** (`vite.main.config.ts`) — Vite must not
try to bundle a `.node` binary; require it at runtime instead:

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      external: ['node-pty'],          // your native module(s)
      output: { entryFileNames: 'main.js' },
    },
  },
});
```

**b. Unpack it from the asar** (`forge.config.ts` → `packagerConfig`) — the loader
can't `dlopen` a binary that's still inside the asar archive. Unpack the whole
module directory, not just `*.node`, since some native modules exec sibling helper
binaries at runtime:

```ts
packagerConfig: {
  asar: { unpack: '**/node_modules/node-pty/**' },
},
```

**c. Rebuild against the Electron ABI in a Forge hook.** The Forge Vite plugin ships
*no* `node_modules` in the package, so the externalized module is absent after
pruning. Re-inject the module's source into the pruned package, then rebuild it
**in `buildPath`** — the canonical Forge pattern — so the compiled `.node` lands
in `buildPath/node_modules/<mod>` already built for the target arch/ABI. Rebuild
in `buildPath`, *not* `process.cwd()`: rebuilding in the dev tree mutates your
working copy against the target arch and breaks the next cross-arch `npm start`.

```ts
import { FusesPlugin } from '@electron-forge/plugin-fuses';
// ...
const NATIVE_MODULE = 'node-pty';

const config: ForgeConfig = {
  // Don't let Forge's built-in rebuild shell out to node-gyp on every `start`.
  rebuildConfig: { onlyModules: [] },
  hooks: {
    packageAfterPrune: async (_cfg, buildPath, electronVersion, _platform, arch) => {
      const fs = await import('node:fs');
      const path = await import('node:path');
      const { rebuild } = await import('@electron/rebuild');
      // 1. Copy the module's source into the pruned package (Vite externalized
      //    it, so it isn't there yet).
      fs.cpSync(
        path.join(process.cwd(), 'node_modules', NATIVE_MODULE),
        path.join(buildPath, 'node_modules', NATIVE_MODULE),
        { recursive: true },
      );
      // 2. Rebuild it in place, in buildPath, for the target Electron ABI/arch.
      await rebuild({
        buildPath,
        electronVersion,
        arch,
        force: true,
        onlyModules: [NATIVE_MODULE],
      });
    },
  },
  // ...packagerConfig, makers, plugins as above
};
```

Install the rebuild tool: `npm install -D @electron/rebuild`.

> **Asar integrity:** `EnableEmbeddedAsarIntegrityValidation` (§4) hashes the
> packed `app.asar`, so anything injected by this hook *after* packaging must be
> in the **asar-unpacked** set — which `node-pty` is, via the unpack glob in (b).
> Files copied into `app.asar.unpacked` are fine; writing into the packed asar
> (or forgetting to unpack a module you inject) yields a hash mismatch and the
> app refuses to boot. Unpack first, inject second.

> **Windows caveat:** compiling a native module needs a node-gyp toolchain —
> Visual Studio Build Tools with the "Desktop development with C++" workload (incl.
> a Windows SDK) and Python. Prefer a module that publishes an Electron-ABI prebuild
> so end users never compile. The CI workflow below installs this toolchain on the
> Windows runner.

## 7. Add the scripts

The scaffold's `package.json` already has `start` / `package` / `make`. Add the
quality scripts so they match `AGENTS.md` and CI:

```jsonc
{
  "scripts": {
    "start": "electron-forge start",
    "package": "electron-forge package",
    "make": "electron-forge make",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "test": "vitest run"
  }
}
```

## Stack guidance

- **3-process split is the architecture.** Main is Node/Electron and trusted;
  renderer is web content and untrusted; preload is the narrow, audited bridge.
- **All privileged work in main.** Filesystem, network to trusted services, child
  processes, native modules — main only. The renderer asks via IPC.
- **One explicit IPC surface.** Define named channels with typed request/response in
  `src/shared/ipc.ts`; expose named methods through `contextBridge`. Never expose a
  generic `invoke(channel, ...args)` passthrough — that hands the renderer the whole
  IPC surface.
- **Validate every IPC argument in main.** The renderer is untrusted; treat IPC
  payloads like network input and narrow them before use.
- **TypeScript strict on**; share types via `src/shared/`, type the exposed API in
  `renderer/global.d.ts`. No `any`.
- **Testing.** Pure logic (IPC validation, reducers, helpers) is unit-tested with
  Vitest and needs no Electron runtime — see `example/src/main/ipc.test.ts`.

## Build & distribute

- `npm start` — run the app in dev (Vite HMR for the renderer).
- `npm run package` — produce an unpackaged app in `out/`.
- `npm run make` — produce installers/distributables for the current OS
  (Squirrel/`.exe` on Windows, `.dmg`/`.zip` on macOS, `.deb`/`.rpm` on Linux).
  Build each OS's artifacts on that OS (the CI matrix does this).

### Next steps for a shipping app

`make` produces installers but stops short of two things every real release needs:

- **Code signing + notarization.** Unsigned apps trip Gatekeeper (macOS) and
  SmartScreen (Windows). Sign in `packagerConfig` (`osxSign` / `osxNotarize`,
  Windows `signtoolOptions` or a `windowsSign` config) with certs supplied via CI
  secrets — never commit them.
- **Auto-update.** Wire Squirrel/`.dmg`/`.deb` artifacts to an update feed: the
  zero-config [update.electronjs.org](https://update.electronjs.org) (public
  GitHub repos) via `update-electron-app`, or self-hosted with `electron-updater`.
  Auto-update on macOS/Windows requires signed builds, so do signing first.

## Wire up AI

Copy [`AGENTS.md`](AGENTS.md) to your repo root, then add a tool kit from
[`../../../tools/`](../../../tools/). For Claude, copy it as `CLAUDE.md`; for Gemini,
`GEMINI.md`.
