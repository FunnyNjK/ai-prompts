// Example route component. Renders server state via the useUser hook and handles
// the three states every query has: loading, error, success.
import { useUser } from '../hooks/useUser';

interface UserProfileProps {
  userId: number;
}

export function UserProfile({ userId }: UserProfileProps) {
  const { data: user, isPending, isError, error } = useUser(userId);

  if (isPending) {
    return <p role="status">Loading…</p>;
  }

  if (isError) {
    return <p role="alert">Could not load user: {error.message}</p>;
  }

  return (
    <section aria-label="User profile">
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </section>
  );
}
