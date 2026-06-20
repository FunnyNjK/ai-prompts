// Playwright smoke test for the home page. Drives the real rendered app:
// the server-rendered greeting is present and the client counter is interactive.
// Run with: npm run test:e2e
import { test, expect } from '@playwright/test';

test('home page renders and the counter works', async ({ page }) => {
  await page.goto('/');

  // Server-rendered content.
  await expect(page.getByTestId('greeting')).toBeVisible();

  // Client island is interactive after hydration.
  await expect(page.getByTestId('count')).toHaveText('0');
  await page.getByRole('button', { name: 'increment' }).click();
  await expect(page.getByTestId('count')).toHaveText('1');
});
