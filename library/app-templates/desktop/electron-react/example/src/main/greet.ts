// Pure IPC logic for the `app:greet` channel — kept free of any Electron import
// so it can be unit-tested without an Electron runtime (see ipc.test.ts).
//
// This is the pattern to copy for every channel: a `parse*` that narrows the
// untrusted `unknown` payload (or throws) and a handler that runs on the
// validated request.
import type { GreetRequest, GreetResponse } from '../shared/ipc';

const MAX_NAME_LENGTH = 100;

/**
 * Validate and narrow an untrusted IPC payload into a GreetRequest.
 * Throws on any shape that isn't exactly what we expect — the renderer is
 * untrusted, so reject rather than coerce.
 */
export function parseGreetRequest(raw: unknown): GreetRequest {
  if (typeof raw !== 'object' || raw === null) {
    throw new TypeError('greet: payload must be an object');
  }
  const name = (raw as Record<string, unknown>).name;
  if (typeof name !== 'string') {
    throw new TypeError('greet: "name" must be a string');
  }
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    throw new RangeError('greet: "name" must not be empty');
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    throw new RangeError(`greet: "name" must be <= ${MAX_NAME_LENGTH} characters`);
  }
  return { name: trimmed };
}

/** Handle a validated greet request. */
export function handleGreet(request: GreetRequest): GreetResponse {
  return {
    message: `Hello, ${request.name}!`,
    at: Date.now(),
  };
}
