// Typed API client. One thin function per endpoint; callers get a narrowed type,
// not `any`. Reads the base URL from a VITE_-prefixed env var (public — no secrets).

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export interface User {
  id: number;
  name: string;
  email: string;
}

/** Generic JSON GET that throws on non-2xx so TanStack Query can surface the error. */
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
