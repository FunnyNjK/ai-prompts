// TanStack Query hook wrapping the typed API client. Components consume this
// instead of fetching in useEffect — caching, retries, and loading/error state
// come for free.
import { useQuery } from '@tanstack/react-query';
import { fetchUser, type User } from '../lib/api';

export function useUser(id: number) {
  return useQuery<User>({
    queryKey: ['user', id],
    queryFn: ({ signal }) => fetchUser(id, signal),
    staleTime: 60_000,
  });
}
