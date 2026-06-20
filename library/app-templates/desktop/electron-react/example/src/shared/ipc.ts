// The IPC contract — the single source of truth shared by main, preload, and
// renderer. Channel names and request/response types live here so all three
// processes agree on the shape. This file has NO runtime imports (no electron,
// no Node) so it's safe to import from the renderer bundle.

/** Channel-name constants. One per capability; never a generic catch-all. */
export const IpcChannels = {
  /** Greet a named person. Request: GreetRequest, Response: GreetResponse. */
  greet: 'app:greet',
} as const;

export type IpcChannel = (typeof IpcChannels)[keyof typeof IpcChannels];

/** Request payload for `app:greet`. */
export interface GreetRequest {
  name: string;
}

/** Response payload for `app:greet`. */
export interface GreetResponse {
  message: string;
  /** Epoch milliseconds when the main process handled the request. */
  at: number;
}

/**
 * The API surface exposed on `window` by the preload bridge. The preload
 * implements this with named methods; the renderer consumes it through the
 * `global.d.ts` augmentation. Keep it small and explicit.
 */
export interface AppApi {
  greet(request: GreetRequest): Promise<GreetResponse>;
}
