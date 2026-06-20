---
type: agent_requested
description: "Apply when working on UI code — components, state, styling, or accessibility (React, Vue, Svelte, CSS)."
---

# Frontend conventions

- **Match the existing component patterns** — structure, props, state, and styling should look like their neighbors.
- **Small, composable components.** Keep one responsibility each; lift shared logic into hooks/utilities.
- **State minimal and local.** Derive rather than duplicate; avoid prop-drilling deep trees.
- **Accessibility is not optional.** Semantic markup, labels, keyboard support, and sufficient contrast.
- **Handle loading, empty, and error states** explicitly — no silent failures in the UI.
- **No business logic in the view.** Keep data fetching and rules out of render paths.
- **Format with the project's formatter** and follow the design system / token conventions already in use.
