// Types the API the preload exposes on `window`. With contextIsolation on, the
// renderer can only reach main through this surface — so this is the renderer's
// complete, type-checked view of what's privileged.
import type { AppApi } from '../shared/ipc';

declare global {
  interface Window {
    app: AppApi;
  }
}

export {};
