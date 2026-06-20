// Flat-config ESLint for an Astro project.
// Requires: eslint eslint-plugin-astro (and typescript-eslint for the recommended TS rules).
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';

export default [
  js.configs.recommended,
  // Pulls in the Astro parser + recommended rules for .astro files.
  ...astro.configs.recommended,
  {
    ignores: ['dist/', '.astro/', 'node_modules/'],
  },
];
