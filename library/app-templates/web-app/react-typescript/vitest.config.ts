import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Vitest config for unit + component tests (jsdom). Playwright owns e2e separately.
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    css: true,
    // Keep Playwright specs out of the Vitest run.
    exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**', '**/*.e2e.*'],
  },
});
