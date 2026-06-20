// Preload — the narrow, audited bridge between main and renderer. Runs with
// contextIsolation on, so it can use ipcRenderer but the page cannot.
//
// Expose NAMED methods only. Never hand the renderer `ipcRenderer` itself or a
// generic `invoke(channel, ...args)` — that would give untrusted page code the
// entire IPC surface. Each method maps to exactly one channel.
import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannels, type AppApi, type GreetRequest } from '../shared/ipc';

const api: AppApi = {
  greet: (request: GreetRequest) => ipcRenderer.invoke(IpcChannels.greet, request),
};

// Exposed as `window.app` in the renderer; typed via renderer/global.d.ts.
contextBridge.exposeInMainWorld('app', api);
