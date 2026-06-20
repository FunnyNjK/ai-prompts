// Vitest + Testing Library component test for the client island.
// Run with: npm run test
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Counter } from '@/components/counter';

describe('Counter', () => {
  it('renders the initial value', () => {
    render(<Counter initial={5} />);
    expect(screen.getByTestId('count')).toHaveTextContent('5');
  });

  it('increments and decrements on click', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByRole('button', { name: 'increment' }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');

    await user.click(screen.getByRole('button', { name: 'decrement' }));
    await user.click(screen.getByRole('button', { name: 'decrement' }));
    expect(screen.getByTestId('count')).toHaveTextContent('-1');
  });
});
