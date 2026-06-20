# Consolidated Repository Review - Nucleus-AI

Review date: 2026-06-19  
Workspace: `C:\Users\tommy\source\repos\nucleus-ai`

This report consolidates four parallel specialist reviews:

- `codex-review/qe-findings.md`
- `codex-review/security-findings.md`
- `codex-review/architecture-findings.md`
- `codex-review/product-pm-findings.md`

No production source code was modified. The only new files created by the review are markdown reports under `codex-review/`.

## 1. Repo Overview

Nucleus-AI is an Electron + React + TypeScript desktop application that assigns locally installed AI CLIs to structured product-team roles and drives a Markdown-first software build lifecycle inside selected workspace folders.

Key architecture:

- Electron main process owns privileged filesystem, subprocess, dialog, PTY, and project-registry work.
- Preload exposes a closed typed `window.nucleus` bridge; there is no generic invoke surface.
- Renderer is sandboxed with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
- React renderer uses Zustand for app state and Vite for bundling.
- Main/shared logic uses Vitest. Coverage is currently focused on `src/shared/**/*.ts` and `src/main/services/**/*.ts`; renderer and IPC handlers are mostly outside the automated coverage surface.
- Packaging uses Electron Forge and Vite, with native PTY handling through `@homebridge/node-pty-prebuilt-multiarch`.
- The repo has no repository-level CI configuration at the time of review.

Primary runtime entry points:

- `src/main/index.ts`
- `src/preload/index.ts`
- `src/preload/api.ts`
- `src/renderer/main.tsx`
- `src/renderer/App.tsx`
- `index.html`

Primary command surface:

- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run package`
- `npm run make`
- `npm run rebuild:pty`

## 2. Commands Run Across Agents

Commands and checks run during the four-agent review:

| Command / Check | Result | Notes |
| --- | --- | --- |
| `git status --short` | Passed | Clean before the agents wrote reports. |
| `rg --files` and targeted `rg` searches | Passed | Used to inventory source, tests, docs, configs, IPC, Electron, subprocess, path, secret, XSS, and CI surfaces. |
| `npm run typecheck` | Passed | `tsc --noEmit` succeeded. |
| `npm run lint` | Passed | Currently aliases `tsc --noEmit`, so this is typecheck-equivalent rather than ESLint. |
| `npm test` | Initial sandbox failure, rerun passed | Initial failure was `spawn EPERM` while Vitest/Vite loaded config. Reruns outside the sandbox passed: 32 test files, 288 tests. |
| `npm test -- --coverage ...` | Passed | Coverage: statements 42.58%, branches 39.29%, functions 45.74%, lines 42.49%. `main/services` was about 25% statements. |
| Direct Vite main/preload/renderer builds | Initial sandbox failure, rerun passed | Renderer build warned about a 634.48 kB JS chunk exceeding Vite's 500 kB warning threshold. |
| `npm audit --audit-level=low` | Passed | `found 0 vulnerabilities`. |
| CI config search | No CI found | No repository-level `.github`, Azure Pipelines, GitLab CI, CircleCI, Jenkins, or Buildkite config found. |
| `npx electron-forge package --help` | Passed | No temp/output-directory flag was exposed. Full Forge packaging was not run because the package hook would mutate `node_modules`, which conflicts with this review's write constraints. |

## 3. Top 10 Highest-Priority Findings

### 1. Export and factory-reset flows can lose or overwrite user safety exports

- Severity: High
- Areas: QE, Product/PM
- Evidence:
  - `src/main/ipc/projectHandlers.ts:301`
  - `src/main/ipc/projectHandlers.ts:303`
  - `src/main/ipc/projectHandlers.ts:305`
  - `src/main/ipc/projectHandlers.ts:336`
  - `src/main/ipc/projectHandlers.ts:348`
  - `src/main/ipc/projectHandlers.ts:366`
  - `src/main/ipc/projectHandlers.ts:367`
  - `src/main/ipc/projectHandlers.ts:421`
  - `src/main/ipc/projectHandlers.ts:423`
  - `src/shared/projectExport.ts:48`
- What was checked:
  - QE reviewed single-project export and factory reset export logic, then validated the Windows path-casing bypass with a read-only path check.
- Why it matters:
  - The app promises export-before-delete safety, but Windows case-insensitive paths can bypass the "do not export inside workspace" check.
  - Factory reset can export into a project folder that is immediately moved to Trash.
  - Batch export filenames can overwrite existing exports without prompting.
- Recommended fix:
  - Extract a tested Windows-aware `isPathInsideOrEqual(parent, child)` helper using `path.relative` plus case normalization where appropriate.
  - Apply it to single export and factory-reset export destination validation.
  - Seed factory-reset export filenames from existing directory contents or write with exclusive create and retry suffixes.
- Estimated effort: Small to Medium
- Confidence: High

### 2. Renderer-exposed terminal API creates a broad local shell execution boundary

- Severity: High
- Areas: Security, QE
- Evidence:
  - `src/preload/api.ts:138`
  - `src/preload/api.ts:149`
  - `src/main/ipc/terminalHandlers.ts:50`
  - `src/main/ipc/terminalHandlers.ts:72`
  - `src/main/services/terminalManager.ts:64`
  - `src/main/services/terminalManager.ts:69`
  - `src/main/services/terminalManager.ts:145`
  - `src/main/services/terminalManager.ts:160`
  - `src/main/services/terminalManager.ts:211`
  - `src/main/services/terminalManager.ts:218`
- What was checked:
  - Security traced `window.nucleus.terminal.start/input/resize/kill` through preload, IPC, and `node-pty`.
- Why it matters:
  - Any future renderer compromise or XSS can become local command execution under the user's account.
  - The no-project shell path can start in the user's home directory, outside any selected workspace.
- Recommended fix:
  - Remove or tightly gate no-project/home-directory shell creation.
  - Require explicit user gesture or native confirmation for free-form shell sessions.
  - Consider launching external terminals for unrestricted shell work instead of piping shell control through renderer JavaScript.
- Estimated effort: Medium
- Confidence: High

### 3. Terminal sessions are not scoped to project or initiating renderer

- Severity: Medium
- Areas: Security, QE
- Evidence:
  - `src/main/ipc/terminalHandlers.ts:114`
  - `src/main/ipc/terminalHandlers.ts:118`
  - `src/main/ipc/terminalHandlers.ts:121`
  - `src/main/ipc/terminalHandlers.ts:142`
  - `src/main/services/terminalManager.ts:211`
  - `src/main/services/terminalManager.ts:249`
  - `src/main/services/terminalManager.ts:252`
  - `src/main/services/terminalManager.ts:257`
  - `src/main/services/terminalManager.ts:261`
  - `src/main/services/terminalManager.ts:279`
- What was checked:
  - QE and Security independently found that `listTerminals(projectId)` ignores `projectId`, returns all descriptors, and input/resize/kill operate by session id without checking `_event.sender`.
- Why it matters:
  - Session IDs are random, but the design relies on secrecy rather than authorization.
  - A future second window, compromised renderer, or DevTools context can enumerate, kill, resize, or write to existing sessions.
- Recommended fix:
  - Store `projectId` in each terminal session.
  - Filter terminal lists by project and sender.
  - Pass `event.sender` into write/resize/kill paths and reject mismatches.
  - Add fake-`WebContents` tests for cross-project and cross-sender denial.
- Estimated effort: Small to Medium
- Confidence: High

### 4. Autopilot/unrestricted CLI trust model conflicts with user-facing safety claims and inactive controls

- Severity: High
- Areas: Security, Architecture, Product/PM
- Evidence:
  - `README.md:95`
  - `README.md:96`
  - `src/shared/cli.ts:6`
  - `src/shared/cli.ts:14`
  - `src/shared/cli.ts:103`
  - `src/shared/cli.ts:108`
  - `src/shared/cli.ts:197`
  - `src/shared/cli.ts:317`
  - `src/main/services/bullpenEngine.ts:63`
  - `src/main/services/bullpenEngine.ts:86`
  - `src/renderer/components/ExecutionModeSelector.tsx:33`
  - `src/renderer/components/ExecutionModeSelector.tsx:49`
  - `docs/TODO.md:448`
  - `docs/TODO.md:458`
- What was checked:
  - Security traced dangerous autopilot flags through CLI presets and `cliInvoker`.
  - Architecture traced `executionMode: prompted` from shared types/UI to Bullpen execution.
  - Product reviewed the user-facing role controls and TODO notes.
- Why it matters:
  - Bullpen invokes role CLIs with `autopilot: true`, enabling flags like permission/sandbox bypasses where available.
  - The app cannot enforce workspace boundaries over third-party child processes running as the current OS user.
  - Users can see or configure controls that imply review/prompted behavior, while the execution path still runs autonomously.
- Recommended fix:
  - Immediately align README/product copy with the real trust model.
  - Add a native confirmation or clear warning for unrestricted mode.
  - Prefer safer CLI flags by default where supported.
  - Either implement prompted mode as a real paused-run approval flow or remove/disable the inactive controls until they are wired.
- Estimated effort: Medium for documentation/UI honesty; Large for real prompted execution mode or OS sandboxing
- Confidence: High

### 5. Public release naming mode depends on a manual code flip

- Severity: High
- Area: Product/PM
- Evidence:
  - `src/shared/naming.ts:5`
  - `src/shared/naming.ts:18`
  - `src/shared/settings.ts:103`
  - `src/shared/settings.ts:109`
  - `CLAUDE.md:20`
  - `CLAUDE.md:25`
  - `README.md:9`
  - `README.md:23`
- What was checked:
  - Product reviewed naming mode implementation, default settings, README, and project guide.
- Why it matters:
  - The project intentionally distinguishes private/fan naming from legally distinct public naming, but the current default is manually controlled by a one-line code change.
  - A missed flip before public packaging can create legal, marketplace, or reputation risk.
- Recommended fix:
  - Introduce an explicit release profile or build-time flag that defaults public/package builds to `distinct`.
  - Add a packaging preflight or test that fails public release builds if the default naming mode is `canon`.
- Estimated effort: Small to Medium
- Confidence: High

### 6. No repository-level CI or automated cross-platform release gates

- Severity: High
- Areas: QE, Architecture, Product/PM
- Evidence:
  - `package.json:8`
  - `package.json:17`
  - `docs/TODO.md:184`
  - `docs/TODO.md:186`
  - `docs/TODO.md:367`
  - `docs/TODO.md:396`
  - Repository-level `.github` search returned no CI files.
- What was checked:
  - All agents looked for CI/release automation and reviewed local command scripts and TODO release notes.
- Why it matters:
  - This app's riskiest surfaces are OS-specific: Electron packaging, native PTY assets, Windows command behavior, installer outputs, and real local CLI flows.
  - Local typecheck/tests can pass without proving package/make, installer boot, or terminal rendering.
- Recommended fix:
  - Add a fast PR lane: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`.
  - Add direct Vite builds for main/preload/renderer.
  - Add OS-specific packaging smoke checks for release branches/tags.
  - Keep a manual Windows/macOS/Linux release checklist for real CLI and installer validation.
- Estimated effort: Medium
- Confidence: High

### 7. IPC handlers, renderer workflows, and privileged services are under-tested

- Severity: High
- Areas: QE, Architecture
- Evidence:
  - `vitest.config.ts:5`
  - `vitest.config.ts:12`
  - `src/main/ipc/projectHandlers.ts:266`
  - `src/main/ipc/projectHandlers.ts:323`
  - `src/main/ipc/terminalHandlers.ts:36`
  - No `src/main/ipc/*.test.ts` files were found.
  - Coverage run: 42.58% statements overall; `src/main/services` about 24.98% statements.
- What was checked:
  - QE ran coverage and inspected test inventory.
  - Architecture reviewed where the current tests do and do not exercise real workflow orchestration.
- Why it matters:
  - The export and terminal defects live at IPC boundaries, which are not covered by the current test shape.
  - Renderer flows such as onboarding, destructive actions, terminal controls, and Bullpen start/stop/resume are effectively untested.
- Recommended fix:
  - Extract pure decision helpers from IPC handlers and test them.
  - Add tests for export destination validation, factory reset export planning, terminal authorization, and project id validation.
  - Add a renderer test layer for onboarding, projects, terminals, Bullpen, references, and destructive flows.
  - Add staged coverage thresholds after the first service/IPC tranche lands.
- Estimated effort: Medium to Large
- Confidence: High

### 8. Run history can race because append and finish writes are fire-and-forget

- Severity: Medium
- Area: Architecture
- Evidence:
  - `src/renderer/state/appStore.ts:1013`
  - `src/renderer/state/appStore.ts:1037`
  - `src/renderer/state/appStore.ts:1114`
  - `src/renderer/state/appStore.ts:1170`
  - `src/renderer/state/appStore.ts:1171`
  - `src/main/services/runHistoryStore.ts:100`
  - `src/main/services/runHistoryStore.ts:105`
  - `src/main/services/runHistoryStore.ts:125`
  - `src/main/services/runHistoryStore.ts:139`
- What was checked:
  - Architecture traced the renderer-owned Bullpen loop into `run:*` IPC calls and the run history store's read-modify-write behavior.
- Why it matters:
  - A terminal `finishRun` can race with the last `appendStep`, producing run records that lose the final step or overwrite terminal status.
  - Task files remain the checkpoint, but Run History and Resume can mislead users.
- Recommended fix:
  - Await `appendStep` and `finish` at least for terminal steps.
  - Prefer a per-run write queue/mutex in the main process.
  - Longer term, move Bullpen run-loop ownership into a main-process coordinator that records progress transactionally.
- Estimated effort: Small for awaiting calls; Medium for a queue; Large for coordinator refactor
- Confidence: High

### 9. Diagnostics can retain sensitive fragments, while support export is not yet productized

- Severity: Medium
- Areas: Security, Product/PM
- Evidence:
  - `src/shared/diagnostics.ts:45`
  - `src/shared/diagnostics.ts:50`
  - `src/shared/diagnostics.ts:57`
  - `src/shared/diagnostics.ts:58`
  - `src/main/services/cliInvoker.ts:89`
  - `src/main/services/cliInvoker.ts:107`
  - `src/main/services/invocationLog.ts:6`
  - `src/main/services/invocationLog.ts:23`
  - `src/main/ipc/diagnosticsHandlers.ts:6`
  - `src/main/ipc/diagnosticsHandlers.ts:23`
  - `src/renderer/pages/GaragePage.tsx:44`
  - `src/renderer/pages/GaragePage.tsx:90`
- What was checked:
  - Security reviewed diagnostic record construction, persistence, and renderer exposure.
  - Product reviewed support flows in Garage/About.
- Why it matters:
  - Prompt first lines and output tails can contain secrets, PII, file paths, or customer data.
  - The app has local diagnostics but no sanitized support bundle, so troubleshooting remains manual and privacy risk is not centrally managed.
- Recommended fix:
  - Redact secret-shaped values from prompt snippets, output tails, errors, args, and cwd before persistence and IPC return.
  - Consider making output tails opt-in debug mode.
  - Add retention/clear controls.
  - Add an "Export support bundle" with runtime info, recent sanitized invocations, project health, run summary, and CLI validation results.
- Estimated effort: Small to Medium
- Confidence: High

### 10. First-mile product workflow has avoidable friction before the first successful run

- Severity: Medium
- Area: Product/PM
- Evidence:
  - `src/renderer/pages/onboarding/OnboardingScreen.tsx:95`
  - `src/renderer/pages/onboarding/OnboardingScreen.tsx:114`
  - `src/renderer/pages/onboarding/CliInstallPanel.tsx:35`
  - `src/renderer/pages/onboarding/CliInstallPanel.tsx:63`
  - `src/shared/cli.ts:182`
  - `src/shared/cli.ts:185`
  - `src/renderer/pages/DashboardPage.tsx:26`
  - `src/renderer/pages/DashboardPage.tsx:27`
  - `src/renderer/pages/DashboardPage.tsx:110`
  - `src/renderer/pages/DashboardPage.tsx:117`
  - `src/renderer/state/appStore.ts:1476`
  - `src/renderer/state/appStore.ts:1484`
- What was checked:
  - Product reviewed onboarding, dashboard, app hydration, and run-history UI.
- Why it matters:
  - Users can complete onboarding with an installed but unauthenticated CLI.
  - Dashboard metrics are not tied to real run history and can say "No runs yet" after real activity exists.
  - Returning users must manually reload a project every launch.
- Recommended fix:
  - Gate onboarding on at least one successful `cli.test`, or make unverified continuation explicit.
  - Replace hardcoded dashboard metrics with real recent run/last status data.
  - Add "Continue last project" with workspace health validation rather than auto-restoring blindly.
- Estimated effort: Medium
- Confidence: High

## 4. Cross-Functional Themes

### Local Execution Trust Must Be Explicit

Terminal, autopilot, custom CLI, diagnostics, and install-command findings all converge on the same product truth: Nucleus-AI is powerful because it runs local tools as the user. The UI and docs should make that power visible, and dangerous modes should require explicit consent.

### Destructive And Export Flows Need Shared Path-Safety Primitives

The export/factory-reset defects are not conceptual failures; they are repeated path-boundary edge cases. A shared, tested path containment helper would reduce risk across export, delete, references, workspace validation, and future import/backup flows.

### Tests Are Strongest In Shared Logic, Weakest At Product Boundaries

The current 288-test suite is useful, but the defects found here cluster in IPC handlers, renderer workflows, packaging, and OS-specific flows. The next coverage tranche should move toward those boundaries rather than only increasing pure shared coverage.

### Release Confidence Is Still Mostly Manual

The repo has good scripts and detailed TODO notes, but no CI or release gate automates the minimum proof that changes still typecheck, test, bundle, package, and launch across target platforms.

### Workflow Controls Need One Source Of Truth

Per-role execution mode, review trigger, per-run cadence, Bullpen autopilot behavior, and role enablement need a clean product/architecture decision. Controls that are advisory should be hidden or clearly marked; controls that imply safety should change execution behavior.

### Product Value Is Clear, But First-Mile UX Needs Tightening

The core concept is strong. The highest leverage product improvements are not new rooms; they are making the first run succeed, making the dashboard truthful, letting users resume the last project, and creating a support artifact when local CLI/PTY setup fails.

## 5. Duplicated Or Overlapping Findings Merged

- Terminal session scoping:
  - Merged QE Finding 4 and Security Finding 2 into Top Findings 2 and 3.
- Autopilot / prompted mode / advisory controls:
  - Merged Security Finding 3, Architecture Finding 1, and Product Finding 6 into Top Finding 4.
- CI and release automation:
  - Merged QE Risk 1, Architecture Finding 8, and Product Finding 11 into Top Finding 6.
- Test coverage:
  - Merged QE coverage gaps and Architecture orchestration concerns into Top Findings 7 and 8.
- Diagnostics and support:
  - Merged Security hardening Opportunity 2 and Product Finding 13 into Top Finding 9.
- First-mile usability:
  - Merged Product Findings 1, 2, and 3 into Top Finding 10.
- Public release naming:
  - Kept Product Finding 10 as its own top finding because it is a distinct release gate.

## 6. Recommended Action Plan

### Immediate Fixes

1. Fix export/factory-reset destination safety.
   - Add a Windows-safe path containment helper.
   - Reuse it for single export and factory reset.
   - Prevent overwrite of existing export files.

2. Harden terminal ownership.
   - Store session `projectId`.
   - Enforce `event.sender` ownership for list/input/resize/kill.
   - Gate or remove no-project home-directory shell creation.

3. Make execution safety honest.
   - Update README/UI copy to state that third-party CLIs are not app-sandboxed.
   - Add explicit unrestricted/autopilot warnings.
   - Hide or disable inactive prompted-mode controls until they are real.

4. Add release guard for naming mode.
   - Make public/package builds default to distinct naming.
   - Add a preflight/test that fails if a public release uses `canon`.

5. Add first CI lane.
   - `npm ci`
   - `npm run typecheck`
   - `npm run lint`
   - `npm test`

### Next Sprint

1. Add IPC-focused tests for export, factory reset, terminal authorization, and project id validation.
2. Await or serialize run-history append/finish writes.
3. Redact diagnostic log fields and add clear/retention behavior.
4. Gate onboarding on a real CLI test or make "continue unverified" explicit.
5. Make the dashboard use real run/project data and add a "Continue last project" action.
6. Route remaining JSON stores through the shared atomic-write helper.
7. Add request-token guards or a store/hook for project-scoped references.

### Longer-Term Improvements

1. Move Bullpen run-loop ownership into a main-process coordinator with progress events.
2. Split `bullpenEngine.ts` and `appStore.ts` into smaller domain modules/slices.
3. Add renderer integration tests or Playwright flows for onboarding, project create/open/delete/export, terminal start/stop, Bullpen start/stop/resume, and factory reset.
4. Add platform packaging smoke checks for Windows/macOS/Linux.
5. Implement real prompted execution mode if it remains a product promise.
6. Add support bundle export for sanitized diagnostics, app info, project health, run summaries, and CLI validation state.
7. Create user-facing docs: quickstart, first project walkthrough, CLI troubleshooting, release checklist, and operator runbook.

## 7. Risk Matrix

| # | Finding | Severity | Likelihood | Impact | Effort | Owner Role |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Export/factory-reset safety can lose or overwrite exports | High | Medium | High | Small-Medium | QE / App Engineer |
| 2 | Renderer-exposed terminal shell boundary | High | Medium | High | Medium | Security / Platform Engineer |
| 3 | Terminal sessions lack sender/project authorization | Medium | Medium | Medium-High | Small-Medium | Security / Platform Engineer |
| 4 | Unrestricted autopilot and inactive execution controls | High | Medium | High | Medium-Large | Security / Architect / Product |
| 5 | Public release naming mode relies on manual flip | High | Medium | High | Small-Medium | Product / Release Engineer |
| 6 | Missing CI and cross-platform release automation | High | High | High | Medium | QE / Release Engineer |
| 7 | IPC/renderer/privileged-service test gaps | High | High | Medium-High | Medium-Large | QE / Engineering |
| 8 | Run-history append/finish race | Medium | Medium | Medium | Small-Medium | Architect / App Engineer |
| 9 | Diagnostic logs can retain sensitive fragments; no support bundle | Medium | Medium | Medium | Small-Medium | Security / Product |
| 10 | First-mile UX friction before first successful run | Medium | High | Medium | Medium | Product / Frontend Engineer |

## 8. Appendix: Detailed Reports

- QE: `codex-review/qe-findings.md`
- Security: `codex-review/security-findings.md`
- Architecture: `codex-review/architecture-findings.md`
- Product/PM: `codex-review/product-pm-findings.md`

