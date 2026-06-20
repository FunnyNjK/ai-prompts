# Material UI overlay

A theme-driven React component system (MUI). A single `ThemeProvider` carries brand tokens — palette, typography, spacing, shape — and every component reads from it, so the look stays consistent without per-component styling.

## When to use it

- React/Next.js apps that want a complete, accessible component set out of the box.
- Teams that prefer centralized theming over hand-rolling a design system.
- Data-rich app UIs (forms, tables, dialogs) where MUI's component depth pays off.

Prefer Tailwind or shadcn/ui if you want utility-first styling or to own the component source; prefer Bootstrap for server-rendered, non-React stacks.

## Install

```bash
npm install @mui/material @emotion/react @emotion/styled
# optional: icon set
npm install @mui/icons-material
```

Wrap the app once and apply the baseline reset:

```tsx
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';

const theme = createTheme({
  palette: { primary: { main: '#2b5cff' } },
  shape: { borderRadius: 8 },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
```

For Next.js App Router, follow MUI's setup for `@mui/material-nextjs` so Emotion styles render correctly on the server.

## Pairs with

- [`../../app-templates/web-app/nextjs-tailwind/`](../../app-templates/web-app/nextjs-tailwind/) (use MUI as the component layer; keep Tailwind for layout only, or drop it)
- [`../../app-templates/web-app/react-typescript/`](../../app-templates/web-app/react-typescript/)

Add the template first, install MUI, then fold [`overlay.md`](overlay.md) into your `AGENTS.md` / `CLAUDE.md` and your component conventions.
