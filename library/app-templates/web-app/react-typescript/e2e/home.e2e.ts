import { test, expect } from '@playwright/test';

// Minimal smoke test. Boots the dev server (see playwright.config.ts) and checks
// the app shell renders. Replace with real user-flow assertions.
test('app loads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/.+/);
});
