<!-- JetBrains AI Assistant rule. Register in Settings | Tools | AI Assistant | Rules: add this file and set Rule type = By file patterns, with patterns covering your UI code, e.g. `*.tsx, *.jsx, *.vue, *.svelte, *.css, *.scss`. -->

# Frontend rules

Apply when generating or editing UI components, styles, and client code.

## Coding

- Match the surrounding code — component structure, naming, and idioms should look like the file you're editing.
- Small, single-purpose components; prefer composition over deeply nested conditionals.
- Names say intent. Handle loading, empty, and error states explicitly — no silent failures.
- No dead code or commented-out blocks. Comments explain *why*, not *what*.
- Dependencies are a cost — don't add a UI library without justification. Format with the project's formatter.

## Accessibility

- Use semantic HTML first (`button`, `nav`, `label`, headings in order); reach for ARIA only when no native element fits.
- Every interactive element is keyboard-operable and has a visible focus state.
- Form controls have associated labels; images have meaningful `alt` (empty `alt` for decorative).
- Don't rely on color alone to convey meaning; meet WCAG AA contrast.
- Respect reduced-motion preferences; keep accessible names in sync with visible text.
