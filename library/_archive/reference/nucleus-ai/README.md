# Nucleus-AI

Assign locally installed AI CLI tools to a structured product team — Architect, Developer,
QA, Security, Stakeholder, Project Lead, Ops — and run a Markdown-first workflow that builds
real applications inside a bounded workspace folder.

**Powered by Hoolisoft · Created by Pipeline Labs**

> ## Parody / Fan-Tribute Notice
>
> Nucleus-AI is an **unofficial, non-commercial parody and affectionate fan tribute**. It is
> **not** affiliated with, endorsed by, or sponsored by Warner Bros. Discovery, HBO, or the
> creators of the television series *Silicon Valley*. Character, company, and product names
> shown in the app's "No Lawyers Present" naming mode are the property of their respective
> owners and are referenced here purely as parody and homage — no infringement is intended,
> and no challenge to any trademark or copyright is implied. The names committed to this
> repository (Richard Henderstack, Gilfoyle Zerotrust, Hoolisoft, Pipeline Labs, …) are
> original, legally-distinct riffs; the app can switch to the show-accurate names at runtime
> as a fan's wink. This project exists solely to keep the spirit of the show alive.
>
> The in-app **naming switcher** has three tiers: *No Lawyers Present* (as aired) →
> *Legally Questionable* (the same names with a fig-leaf "NOT") → *Lawyers Are Circling*
> (the original distinct names). It is the affectionate joke at the center of the tribute.

## Stack

- Electron + Electron Forge (`@electron-forge/plugin-vite`) for packaging
- React 18 + TypeScript + Vite in the renderer
- Typed IPC over a closed `contextBridge` surface (`window.nucleus`)
- Sandboxed renderer: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`
- Electron Fuses hardening (no `RunAsNode`, no `NODE_OPTIONS`, ASAR integrity on)
- Zustand for renderer state (single small store, no boilerplate)
- `node-pty` (Windows ConPTY) for CLIs that only emit to a real terminal (e.g. Antigravity)
- Vitest for the pure/decision logic and the security boundaries

## Run it

```sh
npm install
npm run rebuild:pty # one-time after install: builds node-pty for Electron's ABI
                    # (scripts/rebuild-pty.mjs). macOS/Linux use electron-rebuild.
                    # WINDOWS needs VISUAL STUDIO 2022 (v17) Build Tools — the "Desktop
                    # development with C++" workload incl. a Windows SDK — plus Python.
                    # node-pty has no win32 prebuild for the Electron 33 ABI (v130), so
                    # it compiles from source; the script builds inside the VS 2022 dev
                    # environment (vcvars) so the toolset + SDK resolve. NOTE: VS 2026
                    # (v18) does NOT work — node-gyp can't use it yet, so VS 2022 must be
                    # installed even if you have 2026. Without a working toolchain the
                    # PTY-only paths (Antigravity `agy`, role terminals) fail to load.
npm start          # dev app with HMR
npm run typecheck  # strict TS across main, preload, renderer, shared
npm test           # vitest (decision logic, parsers, path guard, sanitizers)
npm run package    # packaged build (Forge injects + rebuilds node-pty)
npm run make       # platform installers
```

## Architecture

```
src/
  main/        Electron main process — owns ALL subprocess/PTY/file work
    ipc/         one registration module per IPC domain, inputs validated
    services/    stores + engines: settings, project registry/team, CLI
                 validate + invoke (spawn or PTY), markdown workspace,
                 room / whiteboard / bullpen engines, telemetry
  preload/     the only bridge — exposes the typed NucleusApi, nothing else
  renderer/    React app; never touches Node APIs
    pages/       Dashboard, The Pitch, Investor Pitch, The Whiteboard, The Bullpen,
                 The Garage, Projects, Project, Default Team, AI CLIs, Run History,
                 Run Detail, Templates, About
    components/  shell layout, sidebar, role cards, room chat, persona avatars,
                 badges, theme / naming / scale switchers, brand mark
    state/       zustand app store
    styles/      tokens.css (3 themes) + theme.css + app.css + effects.css
  shared/      domain contracts used by all three layers
    roles · personas · cli · settings · naming · theme · ipc · project · templates
    markdown · taskfile · escalations · prompts · room · roomPrompts
    operatingPrinciples · bullpen · bullpenPlan · bullpen-guards · banter · whiteboard · terminal
```

Key design decisions:

- **Markdown is the source of truth** for project planning/execution state
  (`docs/`, `planning/`, `tasks/`, `reviews/`, `handoffs/` in each workspace).
  The `.nucleus/` JSON layer holds app metadata only (plan, telemetry, run state).
- **Capability-aware CLI model** — each role assignment carries a `CliCapabilities`
  record so the UI never assumes every CLI exposes models or thinking levels.
- **One shared invoker** (`cliInvoker`) runs every assigned CLI the same way —
  resolving the command, honoring per-CLI delivery (stdin vs argv), autopilot
  flags, and a PTY path for terminal-only CLIs — so engines never special-case a tool.
- **Lifecycle rooms** — each stage is a project-scoped CLI session: the Incubator
  Pitch (Erlich), the Investor Pitch (Monica), the Whiteboard (Richard → phases/tasks),
  the Bullpen (Dinesh/Big Head/Gilfoyle build→test→secure loop), and the Garage
  (Jared's telemetry). Iteration budgets + escalation-to-human are built in.
- **Execution modes** — `prompted`, `autopilot`, `workspace-unrestricted`; all three
  remain bounded to the selected workspace folder, enforced at the app level.
- **Themes** — `nucleus-night` (default), `clarity-cloud`, `series-b-fever-dream`,
  switched via `<html data-theme>`; components consume semantic tokens only.

## Milestones

**Done**

1. ✅ App shell, secure preload bridge, typed IPC, theme system, shared domain types
2. ✅ Settings store + Team configuration UI (personas, CLI assignment, models, modes, triggers)
3. ✅ CLI validation (PATH/PATHEXT resolution, spawn probes, persona-voiced results)
4. ✅ Project creation + Markdown workspace (folder picker, seeded docs, path safety)
   - workspace contract (task files, batons, ESC-NNN escalations, validator)
   - vocabulary refresh (Project/Run; `.nucleus/` metadata)
   - projects first-class (registry, Projects + Project pages, per-project teams)
5. ✅ Shared CLI invoker + run engine — spawn-or-PTY per CLI, autopilot flags,
   output → Markdown/handoffs, telemetry, iteration budgets + escalation-to-human
6. ✅ Lifecycle rooms — Incubator Pitch, Investor Pitch, The Whiteboard, The Bullpen,
   The Garage
7. ✅ All five CLIs verified end-to-end through the real invoker — Claude, Codex,
   Antigravity (via PTY), Copilot, Cursor — autopilot PASS/FAIL round-trip (v0.6.0)

8. ✅ Role terminals (xterm.js + node-pty) for interactive, long-running sessions
9. ✅ Run history + resume (the Markdown task files are the checkpoint)
10. ✅ Template library + recipes, branding/logo, cross-platform installer packaging

**Now**

Depth + hardening on the shipped lifecycle — governance/security passes, blueprint
archetype depth, secrets management (The Vault), lessons-memory (The Ledger), a
per-role operating-principles layer, plus ongoing Windows/Linux runtime
verification. See `CLAUDE.md` and `docs/TODO.md` for live status.
