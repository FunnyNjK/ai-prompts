// Typed API client. One thin function per endpoint; callers get a narrowed type,
// not `any`. Reads the base URL from an EXPO_PUBLIC_-prefixed env var — anything
// with that prefix is inlined into the JS bundle and is PUBLIC. Never put secrets here.

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';

export interface User {
  id: number;
  name: string;
  email: string;
}

/** Generic JSON GET that throws on non-2xx so callers can surface the error. */
async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export function fetchUser(id: number, signal?: AbortSignal): Promise<User> {
  return getJson<User>(`/users/${id}`, signal);
}
