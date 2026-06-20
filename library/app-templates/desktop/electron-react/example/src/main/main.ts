// Main process — the trusted side. Owns the app lifecycle, creates the window
// with hardened webPreferences (+ CSP, navigation, permission, and
// single-instance hardening), and registers the one example IPC handler.
//
// Vite/Forge injects MAIN_WINDOW_VITE_DEV_SERVER_URL and
// MAIN_WINDOW_VITE_NAME at build time (declared in forge.env.d.ts from the
// scaffold). Adjust the constant names if you rename the renderer entry.
import { app, BrowserWindow, ipcMain, session, shell } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { IpcChannels, type GreetRequest } from '../shared/ipc';
import { handleGreet, parseGreetRequest } from './greet';

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
declare const MAIN_WINDOW_VITE_NAME: string;

// Quit on Windows Squirrel install/update events. Scaffold dependency:
// `electron-squirrel-startup` (bundled by the Forge vite-typescript template).
if (started) {
  app.quit();
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      // The preload is the ONLY bridge between main and renderer.
      preload: path.join(__dirname, 'preload.js'),
      // Security baseline — do not weaken any of these.
      contextIsolation: true, // separate JS contexts for preload and page
      nodeIntegration: false, // no require()/process in the renderer
      sandbox: true, // renderer runs in an OS sandbox
      webSecurity: true, // keep same-origin policy enabled
    },
  });

  // Navigation hardening (Electron security checklist #13/#14). The renderer
  // should never navigate away from the app or spawn new windows. Deny both;
  // route vetted external links through the OS browser instead.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    const devUrl = MAIN_WINDOW_VITE_DEV_SERVER_URL;
    // Allow only same-document/dev-server navigation; block everything else.
    if (!devUrl || !url.startsWith(devUrl)) event.preventDefault();
  });

  // Dev: load from the Vite dev server (HMR). Prod: load the built HTML.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    void win.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    void win.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
}

// Restrictive Content-Security-Policy (Electron security checklist #7) — the
// last line of defense if the renderer is compromised. In dev the Vite server
// needs 'unsafe-inline'/ws: for HMR; production locks down to 'self'.
function installContentSecurityPolicy(): void {
  const isDev = Boolean(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  const csp = isDev
    ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws:"
    : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:";
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });

  // Deny powerful permissions (camera/mic/geolocation/etc.) by default —
  // nothing in this app needs them. Grant explicitly if a feature requires one.
  session.defaultSession.setPermissionRequestHandler((_wc, _permission, cb) => {
    cb(false);
  });
}

function registerIpcHandlers(): void {
  // ipcMain.handle pairs with ipcRenderer.invoke in the preload. EVERY argument
  // from the renderer is untrusted: validate before acting, throw on bad input.
  ipcMain.handle(IpcChannels.greet, async (_event, raw: unknown) => {
    const request: GreetRequest = parseGreetRequest(raw);
    return handleGreet(request);
  });
}

// Single-instance lock — a desktop app should have one running instance. If a
// second launch happens, focus the existing window instead of opening another.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  void app.whenReady().then(() => {
    installContentSecurityPolicy();
    registerIpcHandlers();
    createWindow();

    // macOS: re-create a window when the dock icon is clicked and none are open.
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  // Quit when all windows are closed, except on macOS.
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
