// Component test: render UserProfile with a mocked API client, wrapped in a fresh
// QueryClient so tests don't share cache. Asserts the success render.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { UserProfile } from './UserProfile';
import * as api from '../lib/api';

function renderWithClient(ui: ReactNode) {
  // Disable retries so an error test fails fast instead of retrying.
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('UserProfile', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the user once the query resolves', async () => {
    vi.spyOn(api, 'fetchUser').mockResolvedValue({
      id: 1,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    });

    renderWithClient(<UserProfile userId={1} />);

    expect(await screen.findByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument();
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
  });

  it('shows an error message when the query fails', async () => {
    vi.spyOn(api, 'fetchUser').mockRejectedValue(new Error('boom'));

    renderWithClient(<UserProfile userId={1} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('boom');
  });
});
