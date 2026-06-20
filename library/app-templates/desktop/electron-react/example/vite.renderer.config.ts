// Renderer Vite config — the one place React actually needs wiring. The Forge
// vite-typescript scaffold generates a bare vite.renderer.config.ts; add the
// @vitejs/plugin-react plugin so JSX/Fast Refresh work. Referenced from
// forge.config.ts's VitePlugin `renderer` entry (see README §2).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config
export default defineConfig({
  plugins: [react()],
});
