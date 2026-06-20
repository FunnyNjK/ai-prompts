import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Minimal Vitest setup for React component tests with Testing Library.
// Requires dev deps: vitest @vitejs/plugin-react jsdom
//   @testing-library/react @testing-library/jest-dom
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    // Keep Playwright e2e specs out of the Vitest run.
    exclude: ['**/node_modules/**', '**/e2e/**', '**/*.spec.ts'],
  },
  resolve: {
    // Mirror the `@/*` -> `src/*` alias create-next-app adds to tsconfig.json.
    alias: { '@': resolve(__dirname, './src') },
  },
});
