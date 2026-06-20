// Flat ESLint config for an Electron + React + TypeScript (strict) project.
//
// Layers:
//   1. typescript-eslint recommended (+ a few strict, type-aware rules)
//   2. eslint-plugin-react + react-hooks for the renderer
//   3. environment overrides — main/preload run on Node, renderer in the browser,
//      so each gets the right globals.
//   4. disableTypeChecked for build/config files the app tsconfig may not include.
//
// Install: npm i -D eslint @eslint/js typescript-eslint eslint-plugin-react eslint-plugin-react-hooks globals
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default tseslint.config(
  // Never lint build output or deps.
  { ignores: ['out/**', '.vite/**', 'dist/**', 'node_modules/**'] },

  // Base JS + type-aware TS rules across all source.
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        // Type-aware linting needs the project's tsconfig.
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // A few strict additions beyond "recommended".
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  // Renderer: React + browser globals. Merge the recommended config's
  // languageOptions (it carries parserOptions.ecmaFeatures.jsx) rather than
  // letting our `globals` key shallow-overwrite it; the spread already registers
  // the `react` plugin, so only add react-hooks here.
  {
    files: ['src/renderer/**/*.{ts,tsx}'],
    ...react.configs.flat.recommended,
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      globals: { ...globals.browser },
    },
    plugins: {
      ...react.configs.flat.recommended.plugins,
      'react-hooks': reactHooks,
    },
    settings: { react: { version: 'detect' } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // The new JSX transform needs neither import.
      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
    },
  },

  // Main + preload: Node globals, no React.
  {
    files: ['src/main/**/*.ts', 'src/preload/**/*.ts'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },

  // Build/config files (Vite, Forge, this file) are commonly excluded from the
  // app tsconfig, which makes type-aware linting throw "not found by the project
  // service". Turn off type-aware rules for them so the config files lint clean.
  {
    files: [
      'eslint.config.js',
      'forge.config.ts',
      'vite.*.config.ts',
      '*.config.{ts,js}',
    ],
    ...tseslint.configs.disableTypeChecked,
  },
);
