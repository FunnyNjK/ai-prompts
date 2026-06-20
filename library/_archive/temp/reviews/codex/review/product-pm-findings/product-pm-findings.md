# Product/PM Findings - Nucleus-AI

Date: 2026-06-19
Reviewer: Agent 4 - Senior Project Manager / Product Reviewer
Workspace: `C:\Users\tommy\source\repos\nucleus-ai`

## Review Scope And Verification

- Inspected product docs, renderer screens, shared product/domain logic, main services, and tests.
- Ran `npm run typecheck`: passed.
- Ran `npm test`: first attempt failed under sandbox with `spawn EPERM` while Vitest loaded config; reran outside the sandbox with approval. Result: 32 test files passed, 288 tests passed.
- Did not launch the Electron UI, did not change production code, and did not modify anything outside this report.

## 1. Executive Summary

Nucleus-AI has a clear and differentiated product shape: a local desktop app that turns installed AI CLIs into a product-team workflow, keeps Markdown and git as the audit trail, and gives the operator a lifecycle from pitch to design, build, review, secrets, telemetry, and lessons. The strongest product assets are the bounded workspace model, role-specific workflows, rich blueprint/template layer, local CLI diagnostics, run history, and the "Rip it and Ship It" express lane.

The highest-impact gaps are mostly in first-mile usability and release readiness. The app can let a user finish onboarding with an installed but unauthenticated CLI, the dashboard still has placeholder metrics despite run history existing, returning users must manually reload a project every launch, and the public-release posture still depends on a manual naming-mode flip. Operationally, the repo has strong local tests but no repository-level CI/release automation, no end-user quickstart, and no exportable support bundle for diagnosing user issues.

Recommended priority: tighten first-run success, make the dashboard truthful, add release gates, and reduce navigation/control ambiguity before expanding the workflow surface further.

## 2. Inferred Product Purpose And Target Users

### Product Purpose

Nucleus-AI assigns locally installed AI CLI tools to product-team roles and drives a Markdown-first software build lifecycle inside a user-selected workspace folder. The README states the core value proposition directly: "Assign locally installed AI CLI tools to a structured product team" and "run a Markdown-first workflow that builds real applications inside a bounded workspace folder" (`README.md:3-5`). The architecture reinforces that Markdown is the source of truth for planning and execution state (`README.md:83-85`) and that lifecycle rooms move through pitch, product, whiteboard planning, build/review, and telemetry (`README.md:91-94`).

### Target Users

- Solo founders, product builders, and technical operators who already use local AI CLIs and want them organized into a repeatable app-building workflow.
- Power users comfortable selecting workspaces, running local installers, managing CLIs, reviewing generated code, and accepting the risks of local agentic execution.
- The current private/owner build also targets fans of the Silicon Valley parody layer, but the repo documents a distinct-name release mode for public distribution (`src\shared\naming.ts:5-18`, `CLAUDE.md:20-25`).

## 3. Key User Journeys

1. First-run setup: detect installed AI CLIs, install/log in/test a CLI, seed or configure the Default Team, then enter the app (`src\renderer\App.tsx:135-140`, `src\renderer\pages\onboarding\OnboardingScreen.tsx:7-12`).
2. Full lifecycle project: New Project / The Pitch, Investor Pitch, The Whiteboard, approve a plan, run The Bullpen, use The Punch List for changes, manage secrets in The Vault, inspect telemetry in The Garage, and resume runs from Run History (`src\renderer\App.tsx:32-127`, `src\renderer\components\Sidebar.tsx:44-63`).
3. Express build: "Rip it and Ship It" creates a lightweight project, chats with the Stakeholder, attaches references, then sends the build directly to the Developer without design/review gates (`src\renderer\pages\RipItPage.tsx:8-12`, `src\renderer\pages\RipItPage.tsx:109-122`).
4. Ongoing operation: open projects, validate project teams, add backlog/reference material, view run history, inspect CLI activity, curate lessons, and use role terminals (`src\renderer\pages\ProjectDetailPage.tsx:73-155`, `src\renderer\pages\RunHistoryPage.tsx:94-145`, `src\renderer\pages\GaragePage.tsx:44-90`).
5. Configuration and maintenance: manage Default Team, AI CLI install/update status, templates/recipes, naming/theme/ui scale, export conversations, delete/reset projects (`src\renderer\pages\TeamPage.tsx:55-164`, `src\renderer\pages\CliToolingPage.tsx:36-184`, `src\renderer\pages\AboutPage.tsx:81-129`).

## 4. Usability / Ease-Of-Use Issues

### Finding 1: Onboarding can finish before any CLI is proven usable

- Severity: Medium
- Area: Product/PM
- Evidence:
  - The first-run Continue button is disabled only when `installed.length === 0`, not when no CLI test has passed (`src\renderer\pages\onboarding\OnboardingScreen.tsx:95-114`).
  - The "Test" result is local to `CliInstallPanel`; it is not passed back to `OnboardingScreen` or persisted as a prerequisite (`src\renderer\pages\onboarding\CliInstallPanel.tsx:35-63`, `src\renderer\pages\onboarding\CliInstallPanel.tsx:151-166`).
  - The shared CLI test contract explicitly distinguishes a real model response from an auth-required notice (`src\shared\cli.ts:182-185`).
- What I checked: First-run onboarding state, detection list, install/test panel, and shared CLI test contract.
- Why it matters: The app's first value moment depends on a working, authenticated CLI. A CLI can be installed on PATH but not logged in, rate-limited, or otherwise unable to answer. Letting the user proceed sets them up for their first pitch/room to fail.
- Reproduction / validation method: On a fresh install, install a supported CLI but do not authenticate it. Re-check detection so it appears installed. The Continue button becomes available even without a successful "Test <CLI>" response.
- Recommended fix or improvement: Require at least one CLI to pass `cli.test` before completing onboarding, or add an explicit "Continue unverified" escape hatch with clear risk copy. For multi-CLI users, show which CLI passed and offer "Assign this to empty lifecycle roles" before sending them to Default Team.
- Estimated effort: Medium
- Confidence: High

### Finding 2: The dashboard is not a truthful overview of project/run progress

- Severity: Medium
- Area: Product/PM
- Evidence:
  - `completedProjectCount` is hardcoded to `0` with a comment saying completion tracking lands later (`src\renderer\pages\DashboardPage.tsx:26-27`).
  - "Recent runs" always renders an empty state (`src\renderer\pages\DashboardPage.tsx:110-117`).
  - Run history is already implemented and can list project runs (`src\renderer\pages\RunHistoryPage.tsx:94-145`).
- What I checked: Dashboard, run history page, and store run-loading paths.
- Why it matters: The home screen is the operator console. Placeholder metrics reduce trust because the app can have real runs while the dashboard still claims "No runs yet" and "0 projects completed."
- Reproduction / validation method: After a Bullpen run is recorded for a project, return to the dashboard. The current code path has no run loading or completed-count derivation, so the dashboard remains static.
- Recommended fix or improvement: Hydrate active or recent project run summaries into the dashboard. Replace "Projects completed" with a reliable metric if project completion is not defined yet, such as "Runs completed" or "Last run status." Show recent runs and a direct resume/open action.
- Estimated effort: Small to Medium
- Confidence: High

### Finding 3: Returning users must manually reload a project every launch

- Severity: Medium
- Area: Product/PM
- Evidence:
  - Hydration intentionally loads project registry but clears `activeProject` and `activeProjectId` on every startup (`src\renderer\state\appStore.ts:1476-1484`).
  - The dashboard exposes "Load a project" and says the app starts fresh each launch (`src\renderer\pages\DashboardPage.tsx:93-100`).
  - The status bar shows "No active project" until one is opened (`src\renderer\components\ShellLayout.tsx:31-38`).
- What I checked: App hydration, dashboard quick actions, and shell status.
- Why it matters: This is a desktop workflow app where users are likely to return to the same project repeatedly. Requiring a manual load on every app start adds friction and hides the most likely next action.
- Reproduction / validation method: Open or create a project, quit, relaunch. Hydration loads the registry but deliberately does not reopen the prior project.
- Recommended fix or improvement: Keep the stale-state safety, but store `lastActiveProjectId` and show a prominent "Continue <project>" action on the dashboard. Optionally restore automatically only after workspace health validation passes, with a fallback to Projects if validation fails.
- Estimated effort: Medium
- Confidence: High

### Finding 4: Lifecycle navigation exposes too much sequence at once

- Severity: Medium
- Area: Product/PM
- Evidence:
  - The Incubator group shows 11 entries at once: Project Team, Pitch, Investor Pitch, Whiteboard, Bullpen, Punch List, Vault, Garage, Run History, Ledger, and Terminals (`src\renderer\components\Sidebar.tsx:44-63`).
  - Page metadata defines many similarly weighted lifecycle pages (`src\renderer\App.tsx:32-127`).
  - Many pages rely on empty states to redirect the user back to an earlier prerequisite instead of showing one guided next step (`src\renderer\pages\InvestorPitchPage.tsx:42-53`, `src\renderer\pages\WhiteboardPage.tsx:50-61`, `src\renderer\pages\BullpenPage.tsx:93-103`).
- What I checked: Sidebar IA, app route map, and empty states on lifecycle pages.
- Why it matters: The workflow is powerful but concept-heavy. A new user must understand the whole product vocabulary before completing one successful path.
- Reproduction / validation method: After onboarding, inspect the default shell navigation before any project exists. All lifecycle destinations are visible, even though most are not actionable until prior steps are complete.
- Recommended fix or improvement: Add a project lifecycle progress rail or "Current next step" panel that shows the active project state and one primary CTA. Consider progressive disclosure: keep advanced pages visible but de-emphasized until prerequisites are met.
- Estimated effort: Medium
- Confidence: Medium

### Finding 5: The core Pitch page has a known layout/positioning debt

- Severity: Medium
- Area: Product/PM
- Evidence:
  - The TODO explicitly flags the Erlich pitch page for a layout/positioning pass: "the element positions are off" (`docs\TODO.md:76-83`).
  - The Pitch page is the first project-creation and first CLI-interaction surface (`src\renderer\pages\NewRunPage.tsx:227-477`).
- What I checked: TODO status and the Pitch page structure.
- Why it matters: The Pitch is the first major value moment. Layout friction here has outsized impact because it affects project creation, workspace selection, references, role selection, and the first persona reply.
- Reproduction / validation method: I did not launch the UI in this pass. Validation needs a desktop screenshot pass across typical Windows/macOS viewport sizes.
- Recommended fix or improvement: Run a focused layout QA pass on `NewRunPage` and relevant `.form-grid`, `.field`, `.pitch-msg`, and reference panel styles. Add screenshot checks for the first project pitch flow.
- Estimated effort: Small to Medium
- Confidence: Medium

## 5. Functionality Improvement Opportunities

### Finding 6: Visible role controls are still advisory and can mislead users

- Severity: Medium
- Area: Product/PM
- Evidence:
  - Review trigger is labeled "not active yet" and says the Bullpen uses fixed gates plus per-run cadence (`src\renderer\components\ReviewTriggerSelector.tsx:20-32`).
  - Execution mode is labeled "not active yet" and says the Bullpen runs autopilot regardless (`src\renderer\components\ExecutionModeSelector.tsx:33-49`).
  - The TODO notes `reviewTrigger`, `executionMode`, and per-role `enabled` are still advisory, and calls out prompted mode as the genuinely valuable future feature (`docs\TODO.md:448-458`).
- What I checked: Role configuration card, selectors, Bullpen run controls, and TODO rationale.
- Why it matters: Users may spend time configuring controls that do not affect execution. In a tool that runs autonomous local CLIs, perceived control needs to match actual control.
- Reproduction / validation method: Change a role's Execution mode to Prompted, then inspect the code path and UI copy. The selector itself says Bullpen runs autopilot regardless.
- Recommended fix or improvement: Either remove/hide advisory controls behind an "experimental" disclosure or implement the prompted approval mode as a real run state. Short-term, prioritize one source of truth by making Bullpen cadence controls the visible execution controls.
- Estimated effort: Small if hidden/removed; Large if prompted mode is implemented
- Confidence: High

### Finding 7: Templates are browsable but not actionable from the Templates page

- Severity: Low
- Area: Product/PM
- Evidence:
  - The dashboard has a "Browse Templates" quick action (`src\renderer\pages\DashboardPage.tsx:104-106`).
  - The Templates page renders archetype cards and recipe cards, but no "Use this template" CTA or navigation hook (`src\renderer\pages\TemplatesPage.tsx:11-66`).
  - Template selection only becomes actionable inside the New Project form (`src\renderer\pages\NewRunPage.tsx:246-260`).
- What I checked: Dashboard quick actions, Templates page, and New Project template selection.
- Why it matters: Browse-to-create is a natural funnel. Users who find a suitable archetype must remember it, leave the page, start a project, and select it again.
- Reproduction / validation method: Open Templates from the dashboard and inspect available actions. There is no action to start a project from a selected template.
- Recommended fix or improvement: Add "Use template" on each archetype card. It should route to The Pitch with `templateId` preselected and optional overlay hints. Add "Insert recipe" only where prompt editing context exists, or clarify recipes are reference-only here.
- Estimated effort: Small
- Confidence: High

### Finding 8: Express builds cannot be promoted into the full lifecycle

- Severity: Medium
- Area: Product/PM
- Evidence:
  - Rip-it is described as "No Monica, no Richard, no QA/security gates" (`src\renderer\pages\RipItPage.tsx:8-12`).
  - Rip-it project creation enables only Stakeholder and Developer roles (`src\renderer\pages\RipItPage.tsx:117-121`).
  - The TODO calls "graduate this build" a v2 follow-up and notes the data already supports it (`docs\TODO.md:483-488`).
  - After a successful rip-it build, the Bullpen completion card offers "Rip another" and "View in Projects," but no review/promotion path (`src\renderer\pages\BullpenPage.tsx:377-397`).
- What I checked: RipIt page, Bullpen completion UI, project creation inputs, and TODO backlog.
- Why it matters: The express lane is likely to create the fastest user delight. Once a quick build works, the next natural action is to harden it with planning, QA, security, docs, and secrets.
- Reproduction / validation method: Create a rip-it project and inspect available post-completion actions. The code does not expose a promotion action.
- Recommended fix or improvement: Add "Graduate to full lifecycle" that backfills the missing roles from the Default Team, opens Monica/Richard review over the existing workspace, and then lets QA/security/ops run on the already-built app.
- Estimated effort: Medium to Large
- Confidence: High

### Finding 9: AI CLI setup and team assignment remain split across pages

- Severity: Medium
- Area: Product/PM
- Evidence:
  - AI CLIs page detects installs and shows install/update commands (`src\renderer\pages\CliToolingPage.tsx:69-175`).
  - Role assignment happens separately in RoleConfigCard on Default Team or Project Team (`src\renderer\components\RoleConfigCard.tsx:158-274`).
  - Onboarding only auto-seeds when exactly one CLI is installed; with multiple CLIs it completes onboarding and sends users to Default Team (`src\renderer\pages\onboarding\OnboardingScreen.tsx:36-47`).
- What I checked: AI CLIs page, onboarding branch, and role assignment UI.
- Why it matters: Users likely think in terms of "I installed Codex/Claude, now use it." The current flow asks them to mentally bridge installation status to role assignment.
- Reproduction / validation method: Install or update a CLI from AI CLIs. The page does not offer to assign it to one or more roles.
- Recommended fix or improvement: Add assignment shortcuts: "Use for all empty lifecycle roles," "Assign to Developer/QA/etc.," and "Validate after assignment." For multi-CLI onboarding, provide a guided role-mapping step before entering the full app.
- Estimated effort: Medium
- Confidence: High

## 6. Documentation / Onboarding / Support Gaps

### Finding 10: Public-release naming posture depends on a manual code flip

- Severity: High
- Area: Product/PM
- Evidence:
  - Runtime naming modes include "No Lawyers Present" with names exactly as aired (`src\shared\naming.ts:5-8`, `src\shared\naming.ts:26-37`).
  - The shipped default is `canon`, with a comment: "Flip to 'distinct' before any public release" (`src\shared\naming.ts:17-18`).
  - The project guide repeats that owner private builds default to `canon` and public release needs `distinct` (`CLAUDE.md:20-25`).
  - README carries a parody/fan-tribute notice and distinguishes runtime naming from repo static names (`README.md:9-23`).
- What I checked: Naming mode implementation, README, and project guide.
- Why it matters: This is an explicit release-readiness gate. A manual one-line flip is easy to miss and could create legal, marketplace, or reputational risk if a public build ships with show-accurate names by default.
- Reproduction / validation method: Inspect fresh settings default: `createDefaultSettings` uses `DEFAULT_NAMING_MODE`, which is currently `canon` (`src\shared\settings.ts:103-109`, `src\shared\naming.ts:17-18`).
- Recommended fix or improvement: Introduce an explicit release profile or build-time flag that defaults public/package builds to `distinct`, plus a test or packaging preflight that fails if public release config uses `canon`.
- Estimated effort: Small to Medium
- Confidence: High

### Finding 11: Release readiness lacks repository-level CI and cross-platform acceptance gates

- Severity: Medium
- Area: Product/PM
- Evidence:
  - `package.json` has local scripts for typecheck, test, package, and make (`package.json:8-17`).
  - No repository-level `.github` directory exists in the workspace; `Test-Path .github` returned `False`.
  - TODO says macOS builds/tests pass, but Windows and Linux runtime remain unverified (`docs\TODO.md:184-186`).
  - TODO lists owed runtime checks for live xterm typing, Linux make/boot, and running an installer (`docs\TODO.md:387-396`).
- What I checked: Root files, package scripts, TODO release notes, and local verification commands.
- Why it matters: This app's value is cross-platform local execution of native CLIs and PTYs. That is exactly the kind of product surface most likely to regress without automated matrix checks and explicit manual acceptance criteria.
- Reproduction / validation method: Inspect repo root for CI config and TODO owed checks. Local typecheck passed; test suite passed only after sandbox approval.
- Recommended fix or improvement: Add CI for `npm run typecheck` and `npm test`; add platform-specific packaging smoke checks where feasible; maintain a release checklist for Windows/macOS/Linux including installer launch, role terminal typing, CLI detection, onboarding, and a short real-CLI flow.
- Estimated effort: Medium
- Confidence: High

### Finding 12: User-facing documentation is thin and roadmap docs have drifted

- Severity: Medium
- Area: Product/PM
- Evidence:
  - `README.md` has developer setup and architecture but not an end-user app walkthrough (`README.md:36-55`, `README.md:57-99`).
  - Docs currently consist of `docs\TODO.md`, `docs\persona-voice-staging.md`, and design docs; no `docs\user-guide.md` exists (`Get-ChildItem -Recurse docs`; `Test-Path docs\user-guide.md` returned `False`).
  - No `CONTRIBUTING.md` or `AGENTS.md` exists at repo root (`Test-Path CONTRIBUTING.md` and `Test-Path AGENTS.md` returned `False`).
  - TODO appears stale in places: it says room-engine lesson injection is still owed (`docs\TODO.md:428-441`), but `roomEngine` now injects known pitfalls into room turns (`src\main\services\roomEngine.ts:242-260`, `src\main\services\roomEngine.ts:348-364`).
  - TODO also lists surfacing `ReferencesPanel` on Project Detail as a follow-up (`docs\TODO.md:489-492`), while Project Detail already includes Reference material (`src\renderer\pages\ProjectDetailPage.tsx:73-80`).
- What I checked: README, docs tree, root docs existence, TODO backlog, and current implementation.
- Why it matters: A product this workflow-heavy needs user docs, operator docs, and trustworthy roadmap notes. Stale TODOs make it harder to prioritize and harder for future contributors/agents to distinguish shipped behavior from planned behavior.
- Reproduction / validation method: Inspect docs and compare TODO claims to current code.
- Recommended fix or improvement: Split docs into `user-guide.md`, `operator-runbook.md`, `release-checklist.md`, and `roadmap.md`. Move chronological implementation notes out of the active TODO, or mark them as archived. Add acceptance criteria for each major journey.
- Estimated effort: Small to Medium
- Confidence: High

### Finding 13: Support diagnostics are local/read-only and not exportable as a bundle

- Severity: Medium
- Area: Product/PM
- Evidence:
  - Invocation logs are written locally under `userData/logs/` and are best-effort (`src\main\services\invocationLog.ts:6-16`, `src\main\services\invocationLog.ts:18-23`).
  - Diagnostics IPC is read-only and only returns recent invocations (`src\main\ipc\diagnosticsHandlers.ts:6-23`).
  - The Garage renders Recent CLI activity, but does not expose export/copy bundle actions (`src\renderer\pages\GaragePage.tsx:44-90`).
  - About shows runtime information but does not combine it with logs, project health, or support contact (`src\renderer\pages\AboutPage.tsx:81-111`).
  - The package author email is an example-domain address (`package.json:18-21`).
- What I checked: Invocation log service, diagnostics IPC, Garage page, About page, and package metadata.
- Why it matters: When local CLIs, PTYs, PATH, auth, and platform-specific native modules fail, support needs a sanitized snapshot. Today users can inspect recent activity, but there is no "send this to support" artifact.
- Reproduction / validation method: Trigger or inspect a CLI error, open The Garage, and look for export/copy/report actions. Current code renders the table only.
- Recommended fix or improvement: Add "Export support bundle" with app runtime info, recent invocation log records, active project health, run summary, selected CLI validation results, and sanitized errors. Add a clear support/contact route or issue template.
- Estimated effort: Medium
- Confidence: High

### Finding 14: Custom CLI trust approval is documented but not implemented

- Severity: Medium
- Area: Product/PM
- Evidence:
  - The TODO describes an "Approve custom binary" flow to gate unknown executables and remembers approvals (`docs\TODO.md:442-447`).
  - The CLI presets include a `custom` CLI with an empty command that users can configure (`src\shared\cli.ts:330-343`).
  - Role configuration exposes the CLI preset selector and executable input (`src\renderer\components\RoleConfigCard.tsx:158-190`).
- What I checked: CLI preset model, role configuration UI, and TODO discussion.
- Why it matters: Custom CLIs are an important power-user feature, but running arbitrary local binaries is also a trust moment. Product trust improves when the app asks for explicit approval the first time a new executable is used.
- Reproduction / validation method: Configure a role with Custom CLI and an executable path. Current UI lets the assignment be saved and validated without a dedicated first-use approval UX.
- Recommended fix or improvement: Add a main-process approval dialog and persisted allowlist keyed by resolved executable path and file metadata. Surface "approved custom executable" status in Team and Project Team.
- Estimated effort: Medium
- Confidence: High

## 7. Prioritized Roadmap

### Now

1. Gate onboarding on a successful real CLI test, or make unverified continuation explicit.
2. Make the dashboard truthful: recent runs, last status, resume/open actions, and no hardcoded completion count.
3. Add public-release gates: default naming mode/profile, CI for typecheck/tests, and a cross-platform release checklist.
4. Fix and screenshot-test the Pitch page layout because it is the first core value moment.
5. Add a support bundle export for local diagnostics and runtime info.

### Next

1. Add a "Continue last project" dashboard action with workspace health validation.
2. Add a guided lifecycle progress rail/current-next-step panel to reduce navigation ambiguity.
3. Remove or hide advisory-only role controls, or implement prompted execution mode as a real feature.
4. Add "Use template" actions from the Templates page.
5. Add assignment shortcuts from AI CLIs into Default Team / Project Team.
6. Add "Graduate this Rip-it project" to run product/design/QA/security over a successful express build.
7. Create user-facing docs: quickstart, first project walkthrough, CLI troubleshooting, and release notes.

### Later

1. Add opt-in product feedback loops that respect the local/privacy posture, such as local satisfaction prompts after completed runs and manual feedback export.
2. Explore cost/token estimation where CLIs expose usage; keep the current time/run/iteration telemetry as the baseline.
3. Promote the highest-value advisory personas into optional functional gates, especially legal/license/privacy review.
4. Continue remote-backend exploration only after local Windows/macOS/Linux release readiness is stable.
