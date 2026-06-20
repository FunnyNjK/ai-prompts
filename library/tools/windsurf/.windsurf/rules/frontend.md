---
trigger: glob
description: "UI conventions — components, state, accessibility"
globs: "**/*.{tsx,jsx,vue,svelte,css,scss}"
---

# Frontend conventions

- **Match the existing component patterns** — structure, props, naming, and styling should look like their neighbors.
- **Small, composable components.** One responsibility each; lift shared logic into hooks/utilities and keep state minimal and local.
- **Handle loading, empty, and error states** explicitly — no silent failures in the UI. No business logic in render paths.
- **Semantic HTML first** (`button`, `nav`, `label`, headings in order); reach for ARIA only when no native element fits.
- **Every interactive element is keyboard-operable** with a visible focus state. Form controls have associated labels; images have meaningful `alt` (empty for decorative).
- **Don't rely on color alone** to convey meaning; meet WCAG AA contrast and respect reduced-motion preferences.
- **Format with the project's formatter** and follow the design system / token conventions already in use.

Full baselines: `library/shared/standards/coding-standards.md` (+ accessibility above).
