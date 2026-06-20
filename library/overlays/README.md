# UI Overlays

Tool-agnostic guidance for a specific **UI component library or styling system**, meant to layer on top of a web-app template. A template covers the framework, build, and project layout; an overlay adds the conventions, theming model, and accessibility boundaries for the component library you chose to render the UI with.

## Catalog

| Overlay | What it is | Pairs well with |
|---|---|---|
| [bootstrap](bootstrap/) | Conventional, utility-and-component CSS framework; fast to stand up, restrained overrides. | aspnet-core-mvc, django, astro-static |
| [material-ui](material-ui/) | Theme-driven React component system (MUI); brand tokens flow through one theme. | nextjs-tailwind, react-typescript |
| [shadcn-ui](shadcn-ui/) | Radix-based primitives generated **into** your repo as first-party code you own. | nextjs-tailwind, react-typescript |
| [syncfusion](syncfusion/) | Broad enterprise component suite for dashboards and data-dense screens. | aspnet-core-mvc, react-typescript |
| [tailwind-css](tailwind-css/) | Utility-first styling with token discipline and component extraction. | nextjs-tailwind, react-typescript, astro-static |
| [telerik](telerik/) | Enterprise control suite (KendoReact / Kendo UI) for grids, forms, and data workflows. | aspnet-core-mvc, react-typescript |

## How overlays layer onto app templates

Pick a web-app template from [`../app-templates/web-app/`](../app-templates/web-app/) for the framework and build, then add **one** overlay for the UI library you render with: install the library per the overlay's README, and fold its `overlay.md` conventions into your AI context file (append to `AGENTS.md` / `CLAUDE.md`) and into how you build components. Use a single overlay per app — stacking two component systems is exactly the boundary each overlay warns against.
