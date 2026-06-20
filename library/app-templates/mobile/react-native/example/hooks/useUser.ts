// Custom hook wrapping the typed API client. Screens consume this instead of
// fetching inline — it exposes the three states every async view must handle:
// loading, error, and success (with an empty case the screen can derive from `data`).
import { useCallback, useEffect, useState } from 'react';
import { fetchUser, type User } from '../lib/api';

export interface UseUserResult {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  reload: () => void;
}

export function useUser(id: number): UseUserResult {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(
    (signal?: AbortSignal) => {
      setIsLoading(true);
      setError(null);
      fetchUser(id, signal)
        .then((u) => {
          if (!signal?.aborted) setUser(u);
        })
        .catch((e: unknown) => {
          if (signal?.aborted) return;
          setUser(null);
          setError(e instanceof Error ? e : new Error('Unknown error'));
        })
        .finally(() => {
          if (!signal?.aborted) setIsLoading(false);
        });
    },
    [id],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const reload = useCallback(() => load(), [load]);

  return { user, isLoading, error, reload };
}
