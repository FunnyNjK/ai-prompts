// React Native Testing Library test for the user screen. Covers the three states
// every async view must handle: loading, error, and empty. Success is covered too.
// The route param hook and the API client are mocked so the test is deterministic.
import { render, screen, waitFor } from '@testing-library/react-native';
import type { User } from '../lib/api';
import { fetchUser } from '../lib/api';
import UserScreen from '../app/user/[id]';

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: '1' }),
}));

jest.mock('../lib/api', () => ({
  fetchUser: jest.fn(),
}));

const mockFetchUser = fetchUser as jest.MockedFunction<typeof fetchUser>;

afterEach(() => {
  jest.clearAllMocks();
});

describe('UserScreen', () => {
  it('shows a loading state before the request resolves', () => {
    mockFetchUser.mockReturnValue(new Promise(() => {})); // never resolves
    render(<UserScreen />);
    expect(screen.getByTestId('loading')).toBeTruthy();
  });

  it('shows an error state when the request rejects', async () => {
    mockFetchUser.mockRejectedValueOnce(new Error('Network down'));
    render(<UserScreen />);
    await waitFor(() => expect(screen.getByTestId('error')).toBeTruthy());
    expect(screen.getByText(/Network down/)).toBeTruthy();
  });

  it('shows an empty state when the API returns no user', async () => {
    mockFetchUser.mockResolvedValueOnce(null as unknown as User);
    render(<UserScreen />);
    await waitFor(() => expect(screen.getByTestId('empty')).toBeTruthy());
  });

  it('renders the user on success', async () => {
    mockFetchUser.mockResolvedValueOnce({
      id: 1,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    });
    render(<UserScreen />);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());
    expect(screen.getByText('ada@example.com')).toBeTruthy();
  });
});
