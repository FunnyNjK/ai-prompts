# Nucleus-AI — Project Guide

Electron + React + TypeScript desktop app that assigns locally installed AI CLIs
(Claude `claude`, Codex `codex`, Cursor `cursor-agent`/`agent`, Antigravity `agy`,
GitHub Copilot `copilot`) to team roles (Architect, Developer, QA, Security,
Stakeholder, Ops, Project Lead) and runs a Markdown-first app-building workflow
inside a bounded workspace folder. All five CLIs verified working end-to-end
through the shared invoker — autopilot PASS/FAIL round-trip on the owner's Windows
machine (2026-06-14, v0.6.0).

**Identity:** a valid, working productivity tool whose content deliberately
parodies the TV show *Silicon Valley* (HBO) — its characters, company names,
and products — as an affectionate homage by the owner (it's their favorite
show). Tone: dry, professional, slightly absurd on close inspection. Preserve
this theme in all future work — do not genericize it away. This is the third
iteration; two proof-of-concept predecessors exist in sibling folders.

**Naming modes (`src/shared/naming.ts`):** a runtime switcher (like the theme
switcher) renders all persona/company/product names in one of three tiers —
`canon` "No Lawyers Present" (real show names), `cover` "Legally Questionable"
(`NOT ` + canon), `distinct` "Lawyers Are Circling" (original legally-distinct riffs:
Richard Henderstack, Gilfoyle Zerotrust, Hoolisoft, Pipeline Labs). Default is
`canon` (owner's private build); `DEFAULT_NAMING_MODE` is a one-line flip to
`distinct` before any public release. **Repo static files (README, package.json,
forge.config.ts) always use the distinct names**; only runtime UI follows the
mode. CONVENTION: never hardcode a persona/company name in UI/user-facing text —
route it through `personaDisplayName`/`effectivePersonaName` (personas.ts) or
`brandName` (naming.ts). Persona names are stored as `personaNameOverride`
(null = follow the mode). README carries the parody/fan-tribute disclaimer
(not affiliated with WB/HBO/the creators).

## Commands

- `npm start` — dev app (Electron Forge + Vite, HMR)
- `npm run typecheck` — strict TS across main/preload/renderer/shared
- `npm run package` / `npm run make` — Forge packaging

## Architecture rules (do not break)

- **Typed IPC only.** Channels + `NucleusApi` live in `src/shared/ipc.ts`; preload
  (`src/preload/api.ts`) exposes exactly that surface as `window.nucleus`. No generic
  invoke escape hatch. Renderer never touches Node/Electron APIs.
- **Main process owns everything privileged:** filesystem, subprocess, dialogs, PTY.
  Every IPC handler validates/sanitizes its inputs — the renderer is untrusted.
- **Markdown is the source of truth** for project workflow state (docs/, planning/,
  tasks/, reviews/, handoffs/). JSON (`.nucleus/`) is app metadata only.
- **Workspace boundary:** all file access goes through `resolveWorkspacePath` in
  `src/main/services/markdownWorkspace.ts` (rejects traversal). All CLI execution
  must stay inside the selected workspace folder.
- **Safe spawning:** `spawn(file, args)`, never shell strings. Windows `.cmd`/`.bat`
  shims run via explicit `cmd.exe /d /s /c "<quoted path>" …` (see `cliValidator.ts`).
- **Settings:** persisted by `src/main/services/settingsStore.ts` (sanitizing,
  atomic writes). Renderer mirrors via zustand (`appStore.ts`) with optimistic
  updates + 450ms debounced saves; never write IPC responses back over newer edits.
- **Theming:** semantic CSS tokens only (`styles/tokens.css`), three themes via
  `data-theme`. Fever Dream effects stay scoped in `effects.css`. Type scale is
  rem-based clamp() behind `--ui-scale`. No italics; muted color instead.

## Conventions

- Strong types everywhere; small modules; no giant files.
- Verification pattern: pure/Node-only services get a throwaway harness in
  `scratch/` bundled with `npx esbuild --bundle --platform=node`, run, then deleted.
  UI changes get `npm start` smoke tests (check Electron process count + clean log).
- Parody copy: dry, professional, never breaks immersion. Persona-voiced messages
  (e.g. "Gilfoyle Zerotrust distrusts this path configuration").
- Personas are legally distinct originals; users can rename them.

## Predecessors (proofs of concept — mine these, don't rebuild blindly)

- **POC 1 (first attempt):** `C:\Users\tommy\source\repos\ai-starter` — the
  memory/discipline system: session contract (`/ai/START_HERE.md`), CURRENT_STATE
  (≤80 lines) + HANDOFF (≤50 lines) batons with end-of-session compaction into
  DONE_LOG, task template with required subsections (Goal/Prerequisites/Acceptance
  Criteria/Verification/Rollback), hard-rule blocks (`/ai/AI_RULES.md` — esp.
  Blocked Escalation), planning linter. Hard-won lessons: wizard intake beats long
  interviews; local-first beats CI-as-debug-loop.
- **POC 2 (second attempt):** `C:\Users\tommy\source\repos\ai-app-factory` — the
  team operating model: 5 roles + gates, phase→slice tasks, status taxonomy
  (pending|in-progress|awaiting-review|approved|blocked|human-needed), **iteration
  budgets (3/slice, 2/phase) with ESC-NNN escalation records**, bash orchestrator
  reference in `scripts/orchestrator/`, lessons in `docs/adr/` (esp. 0008 gating,
  0013 configurable roles).
- **Current (third iteration):** this repo — productizes both as a desktop app
  with the Silicon Valley parody identity.

## Roadmap state

Milestones 1–4 done (see README.md): shell + secure bridge, settings + Team UI,
CLI validation, project creation + Markdown workspace. Prompt template system
(role-level, `{{variables}}`, `renderTemplate` in `src/shared/prompts.ts`) done.

Agreed plan (owner-approved 2026-06-12):

- ✅ **Step 4.5 — workspace contract upgrade** (done 2026-06-12): task-file format
  (`src/shared/taskfile.ts`), batons + ESCALATIONS.md seeded at init, escalation
  helpers (`src/shared/escalations.ts`), validator
  (`src/main/services/workspaceValidator.ts`, exposed via `workspace:validate`
  and embedded in `project:create`), WORKSPACE_PROTOCOL appended to all default
  role prompts.
- ✅ **Step 4.6 — vocabulary** (done 2026-06-13): dropped "Factory" — UI uses
  Project/Run; metadata dir `.ai-factory/` → `.nucleus/` (META_DIR). POC folder
  names (ai-app-factory/ai-starter) in comments are proper nouns, left intact.
- ✅ **Step 4.7 — projects first-class** (done 2026-06-13): project **registry**
  (`projectRegistryStore` → `projects.json` in userData) indexes all projects +
  active id; **Projects** page (list/open/switch/remove) + **Project** detail page
  (per-project team, add-to-backlog, workspace health, Start Run stub); per-project
  **team.json** (`projectTeamStore`) seeded from the global default roster with the
  wizard's role selection applied, editable independently; `RoleConfigCard` is now
  prop-driven (reused by the global Team page and the project team). Active project
  persists across restarts. Files, not a DB. Reviewed by a 10-agent adversarial
  workflow; fixed the debounced project-team save race (snapshot target + flush on
  switch), split the validation in-flight flag, added per-project single-role
  validate, applied wizard role selection, reset the New Project form on success.
  Durable Project (idea → planning → **Phases → Tasks** → gated reviews) vs **Run**
  (team working a phase) is the agreed model; testing stays a default, not optional.
- ✅ **Step 5 — run engine** (done): the lifecycle rooms (below) run a phase on the
  **active project** using its team via the shared `cliInvoker`; output → Markdown +
  handoffs, run state in `.nucleus/`, live per-step log UI, **iteration budgets +
  escalation-to-human**, reviews at configurable gates (the `reviewTrigger` knob).
- ✅ **Step 6 — invocation hardening** (done, v0.6.0): one invoker for all CLIs
  (spawn or PTY), per-CLI prompt delivery, autopilot flags. Antigravity runs via
  node-pty (ConPTY); Codex final-message-file capture + settle-on-exit; output
  tail-capture; orphan-pipe cleanup; cursor `.cmd` quoting fix. All five CLIs
  verified end-to-end (autopilot PASS/FAIL round-trip).
- ✅ **Step 7** — role terminals (done 2026-06-15): interactive PTY sessions per role
  (xterm.js renderer + node-pty main). NEW streaming IPC pattern (`terminal:data`/`exit`
  via `webContents.send` → `ipcRenderer.on`, the app's first non-invoke channel);
  `terminalManager.ts` (sessions, trusted cwd/CLI resolution, per-WebContents cleanup),
  shared `ptyLoader.ts`, `terminalHandlers.ts`, `TerminalView.tsx` + `TerminalsPage.tsx`
  (role "stations" + shell). Cross-platform: ConPTY/Windows, forkpty/macOS+Linux;
  Windows `.cmd` shims via `cmd.exe /c` (node-pty quotes args, no `/s` trap).
- ✅ **Step 8** — run history + resume (done 2026-06-15): `runHistoryStore.ts` persists
  one record per Bullpen session at `.nucleus/runs/<id>.json` (atomic, path-guarded);
  `run:*` IPC + `runHandlers.ts`; the renderer mirrors each driven step. Built out the
  `RunHistoryPage`/`RunDetailPage` stubs (list + step timeline). **Resume** is inherent:
  the task files ARE the checkpoint, so re-entering the Bullpen continues from their
  state (`resumeFromRunId` links the continuation).
- ✅ **Step 9** — templates + recipes + the prompt-template reconciliation (done
  2026-06-15): `renderCustomRolePrompt` (prompts.ts) now wires the per-role editable
  `promptTemplate` into the room AND bullpen engines — appended as an operator block,
  rendered with `{{variables}}`, and **byte-identical to before when unedited** (no
  regression). The whiteboard's JSON-draft prompt is intentionally excluded. Added
  prompt **recipes** (`recipes.ts` + "insert recipe" in `PromptEditor`) and a real
  Templates library page (archetypes + recipes).
- ✅ **Step 10** — logo + cross-platform packaging (done 2026-06-15): refined the
  nucleus mark (`NucleusMark.tsx`, owner picked concept A) + master `assets/icon.svg`;
  `scripts/generate-icons.mjs` (`npm run icons`) builds `.icns`/`.ico`/`.png` from the
  SVG with zero deps (qlmanage + sips + iconutil + a hand-packed PNG-embedded ICO).
  Forge wired for all three OSes with icons + a macOS DMG maker. `npm run package`
  verified on macOS (the bundle's `.icns` is a SHA match for our generated icon).

**Current status (v0.9.9, 2026-06-16):** Milestones 1–6 + Steps 7–10 done. Security
pass from the owner-approved plan (`docs/TODO.md` "Review first"): v0.7.1 hardened the
P0 `project:delete` (marker + OS-trash + native confirm + content refusal); v0.7.2
stripped process-hijacking env vars (`NODE_OPTIONS`/`LD_*`/`DYLD_*`, P1 #3) and fixed
stale-response/debounced-save races (P1 #4/#5, six appStore guards). P1 #2 (cmd.exe
arg-injection) was DEFERRED to a Windows session — now CLOSED in v0.9.1 (see below).
Governance build began: v0.7.3 made the
bullpen architect/security gates BLOCKING (a configured reviewer that fails escalates
+ pauses instead of marking the gate done regardless — `gateOutcome`) and added a
`planRevisionId` so re-drafting resets gate state (TODO #6, `isPhaseProgressStale`).
v0.7.4 added two workspace-validator findings: committed secret-like files (security)
and non-portable Windows paths in generated Markdown (cross-platform). v0.7.5 gave
acceptance criteria stable `[ACn]` ids and made QA verdict each one (covered/gap/n-a):
any gap fails the task even on an overall PASS, falling back to the PASS/FAIL sentinel
when a CLI doesn't emit per-criterion lines (`combineQaVerdict`, no regression).
v0.7.6 seeds an agent instruction pack into NEW projects (`agentPack.ts`) so each CLI
is steered in its own native channel (read from cwd); PHASED — only `CLAUDE.md` is
enabled; flip the others in `AGENT_PACK_TARGETS` once confirmed each CLI reads its
file on a real autopilot run. **The owner-approved governance/security plan is now
complete** — P1 #2 (cmd.exe arg-injection) was the last open item, CLOSED in v0.9.1. The
KNOWN GAP is RESOLVED — the prompt-template system is now wired into the engines.
**Cross-platform push (owner-requested 2026-06-15, must run on Windows + macOS +
Linux):** the Windows-verified app now builds, typechecks, boots, packages, and
passes its tests on macOS (Apple Silicon). Fixed a real POSIX bug:
`resolveWorkspacePath` used a naive `startsWith('..')` that wrongly rejected
backslash-containing filenames on POSIX — now separator-aware (`rel === '..' ||
rel.startsWith('..'+sep)`), still rejecting every real traversal. VERIFICATION GAPS
(owner's machines): live UI click-through of the new terminals/run-history/recipe
UIs, the Windows `.cmd` PTY launch path, and `npm run make` installers on Win/Linux
are unverified from the macOS dev box. v0.8.0 pruned `docs/TODO.md` to only what
remains: work that needs the owner's machines (Windows/Linux/the real CLIs) and
decisions to make together — completed items now live in git history.
**Lessons-memory** (cross-build store of recurring AI mistakes that auto-elevates a
pattern to an injected "avoid" rule after 3 sightings; feeds templates/recipes) is
designed in `docs/design/lessons-memory.md` (v0.8.1), not yet built. A 5-agent
improvement scan (mined the two POCs `ai-starter`/`ai-app-factory` + audited
refactor/security/tests) drove four shipped wins: v0.8.2 blocks PATH-family env vars
in `sanitizeEnv`; v0.8.3 ported the POC Hard-Rules body into `agentPack.ts`; v0.8.4
added vitest coverage tooling + tests for the untrusted-output parsers; v0.8.5
extracted `atomicWrite.ts` (`writeJsonAtomic`/`writeFileAtomic`, carrying the Windows
rename-race fallback) and routed every JSON/Markdown store through it.
**Blueprint depth shipped (v0.9.0):** the scan's remaining high-value item — porting
the ai-app-factory archetype depth into nucleus's seams so the team builds what the
user NEEDS and covers every option. New `src/shared/blueprints.ts` carries base
archetype Blueprints (`static-site`, `fullstack-web`) + capability OVERLAYS
(`payments`, `email`) that COMPOSE onto a base (`composeBlueprint` merges + dedups;
`overlaysFor` filters by `appliesTo`); each carries the four things templates lacked —
**intake questions** (NEEDS), a **decision matrix** (recommended default + alternatives
with costs = "cover all options"), **security rules / env vars / data entities**, and
**acceptance-criteria packs**. Wired into every seam: Monica (`roomEngine.buildIntakeBlock`,
projectLead-only) covers the critical NEEDS in conversation; Richard
(`roomEngine.buildTemplateBlock`, architect-only) gets the full decision matrix +
security rules for his lettered A/B/C questions; `whiteboardEngine.draftPlan` injects the
security rules + required acceptance criteria + env vars + entities into Richard's plan
prompt as context **before a final strict-JSON reminder** — no-blueprint projects keep the
old prompt byte-for-byte. `overlayIds` is plumbed through `NewProjectInput`/`ProjectInfo`,
sanitized to the known catalog at the IPC boundary AND re-validated on read. UI: overlay
"Capabilities" checkboxes on `NewRunPage` (filtered by `overlaysFor`, self-pruning on
template change), and clickable A/B/C option chips in `RoomChat` (pure, CRLF-tolerant
`parseLetteredOptions`). Shipped after a 23-agent adversarial pre-ship review: fixed the
CRLF-breaks-chips-on-Windows parser bug, tightened the parser to the `)` form (no prose
false-positives) + markdown-bold tolerance, added overlay membership filters both sides,
and trimmed `payments` `appliesTo` to archetypes that actually have a base. DEFERRED
(content-only adds, the framework makes each cheap): the remaining 8 base archetypes'
blueprint depth, `saas`/`api-service` base blueprints (re-enabling `payments` there), the
`plaid` overlay, and the complexity-tier system.
**Arg-injection P1 CLOSED (v0.9.1, verified on Windows):** `promptVia: 'arg'` CLIs
(copilot, agy) put the untrusted prompt in argv — routing that through a Windows
`.cmd/.bat` shim's `cmd.exe` line can't be safely escaped (the `"`→`""` doubling is the
C-runtime convention, not cmd.exe's; CVE-2024-24576 "BatBadBut"). Fix is
reject-and-require-native: new `resolveNativeExecutable` (cliValidator.ts) resolves
arg-delivery CLIs to a directly-spawnable `.exe`/`.com` ONLY — scanning *past* an
early-PATH shim to a later native binary so an npm `.cmd` can't shadow a WinGet `.exe`
— and `invokeCli` REFUSES (clear error, no spawn) when only a shim exists, never building
an injectable line. stdin CLIs (claude/codex) unchanged: their argv is fixed trusted
flags, prompt on stdin, the `.cmd` cmd.exe path still safe. POSIX: no cmd.exe layer, so
`resolveNativeExecutable` defers to `resolveCommand` (no behavior change). On the owner's
machine both `copilot`/`agy` already resolve to native `.exe`, so it's a runtime no-op for
verified flows — confirmed live: `invokeCli` → real copilot → `ok`, clean output. Covers
both the spawn and PTY paths. Tests: `resolveNativeExecutable` unit + `cliInvoker` E2E
shim-refusal guard (with an injection-shaped prompt). This was the last deferred P-level
security item; the owner-approved security plan is now fully complete.
**Windows node-pty build fixed (v0.9.2, verified on Windows):** the cross-platform
verification push surfaced that node-pty couldn't load on Windows + Electron 33 — its
Windows agent needs `build/Release/conpty.node`, but `@homebridge/node-pty-prebuilt-multiarch`
publishes NO win32 prebuild for the Electron 33 ABI (v130; their electron win32 prebuilds
stop at Electron 29 / v121), so it must compile from source — and `electron-rebuild`
silently SKIPPED node-pty (sees its `prebuilds/` dir), leaving `agy` + ALL role terminals
dead in both `npm start` and the package. Fix: `npm run rebuild:pty` now runs
`scripts/rebuild-pty.mjs` — macOS/Linux keep electron-rebuild; **Windows builds inside a
supported VS's developer environment** (`vcvars64.bat` from the latest VS in [15,18) found
via `vswhere -all -products *`), then `node-gyp configure` (Electron headers) + `MSBuild
/p:SpectreMitigation=false`. The vcvars route was the breakthrough: it sets `VCINSTALLDIR`
(node-gyp uses it directly) AND exports the Windows SDK paths from disk, sidestepping
node-gyp's brittle auto-detection. KEY CONSTRAINT: **node-gyp cannot use VS 2026 (v18) — it
rejects the version even with the toolset present (tested 3 ways incl. node-gyp 13), so VS
**2022** (v17) Build Tools must be installed** ("Desktop development with C++" + a Windows
SDK + Python) even on a box that has 2026. (Spectre off: the winpty sub-target demands
Spectre-mitigated libs a default install omits; we don't use winpty on Win10/11 — ConPTY is
the backend.) Verified end-to-end on Windows: clean `npm run rebuild:pty` → `conpty.node`
(306 KB) → `npm run package` bundles all three native modules in `app.asar.unpacked` → an
Electron-ABI PTY smoke test spawns a real pty (PASS). typecheck + 123 tests green.
(`NoDefaultCurrentDirectoryInExePath=1` in the build env also broke winpty.gyp's
`GetCommitHash.bat` CWD lookup — the script clears it.)
**Windows cross-platform verification wrapped (v0.9.3):** with node-pty loading, `npm run
make` builds the Squirrel installer (`Nucleus-AI-<ver> Setup.exe` + `.nupkg` + `RELEASES`,
app bundles a working `conpty.node`); and the role-terminal Windows `.cmd` launch path is
verified — `buildCliLaunch` exported + unit-tested (`.cmd`/`.bat` → `cmd.exe /d /c <shim>`,
no manual quoting/`/s`), plus a live ConPTY harness that drove the real
`terminalManager.startTerminal` against a temp `.cmd` (launched via cmd.exe, ran, streamed,
exit 0). 127 tests green. STILL OWED (not Windows-doable solo): the live xterm.js
render/typing click-through (a together-walkthrough), and Linux `make` (deb/rpm) + boot pass.
**Claude thinking levels wired (v0.9.4):** the per-role "Thinking level" dropdown
(`RoleConfigCard`, capability-gated, already existed) was a no-op for Claude because the
invoker only applied thinking as a CLI *flag* (Copilot's `--reasoning-effort`) and Claude's
thinking is a prompt KEYWORD. Added `thinkingVia: 'prompt'` + `thinkingPromptKeywords`
(think / think hard / ultrathink) to the claude preset and `applyThinkingKeyword` (cli.ts),
which `cliInvoker` appends to the prompt when a non-default level is set — byte-identical
otherwise, and unchanged for flag CLIs. Unit + echo-stub integration tested (134 tests);
owner still owes a real-run check that the keyword actually deepens reasoning.
**Lessons-memory ENGINE built (v0.9.5):** the designed cross-build learning loop
(`docs/design/lessons-memory.md`) — `src/shared/lessons.ts` (pure model: tags,
`fingerprintOf` with stack excluded per Decision 3, heuristic rules, injection ranking),
`lessonsStore.ts` (`userData/lessons.json`, `recordObservation` upsert + 3× elevation to
`confirmed`, optional summarizer callback), `lessonsInjection.ts` (`knownPitfallsBlock`).
Wired into `bullpenEngine`: 5 capture points (iteration-cap-hit / dev-crash / qa-gap /
qa-indeterminate / gate-failure) + 5 injection seams (dev/qa/security×2/architect),
best-effort and byte-identical when no confirmed lesson matches (so fresh builds are
unchanged). 15 unit tests (149 total). DEFERRED to the surface commit: IPC + a read-only
`LessonsPage` with Mute/save-as-recipe (the curation escape hatch), the summarizer-on-
elevation CLI call (Decision 2 — store has the hook; heuristic rules inject meanwhile),
`roomEngine` injection, and the Templates/Recipes reference loop.
**Lessons-memory SURFACE built (v0.9.6):** `lessons:list`/`lessons:set-status` IPC
(`lessonsHandlers.ts`) + preload + **The Ledger** page (`LessonsPage`, sidebar by The
Garage) — a quiet read-only ledger (confirmed/candidate/muted counts; per-lesson summary,
rule, signal, tags, occurrences, last-seen) with **Mute**/Restore as the curation escape
hatch. Cross-project (no active project needed). typecheck + 149 tests green; `npm start`
boot-smoke clean (4 electron procs, no errors). STILL DEFERRED: save-as-recipe + the
Templates/Recipes loop (needs a user-recipe store — recipes are static), the summarizer-on-
elevation one-shot, and `roomEngine` injection. Owner live-check owed: a multi-build run to
watch a lesson confirm + inject.
**First-run CLI onboarding — Phase 1 (v0.9.7, owner-tested live on macOS 2026-06-16):** the
app's whole value is driving local AI CLIs, but a fresh user landed with every seat
unassigned (the Erlich/Monica rooms dead-ended on "go assign a CLI"). New `onboarded` flag on
`AppSettings` gates `App.tsx` — renders `OnboardingScreen` (outside the shell) until ≥1 CLI is
set up; `settingsStore.sanitizeSettings` defaults it to "any role already assigned" so
upgrades never re-onboard. The flow (`src/renderer/pages/onboarding/`): a detect check/X list,
OS-specific install + login commands (new `src/shared/cliInstall.ts` — commands BEST-EFFORT,
unverified per-OS, esp. antigravity/cursor-on-Windows), an **embedded shell terminal**
(reuses `TerminalView`; `terminalHandlers` now allows a project-less shell rooted at `$HOME`),
and a **Test** button (new `cli:test` IPC → `invokeCli` one-shot + `NUCLEUS_OK` sentinel so an
un-authed CLI reads as fail). Finish: exactly-one installed → `seedRosterWithCli` assigns it to
the 6 `inDefaultChain` roles (ops excluded) + `completeOnboarding`; more-than-one → finish +
route to Default Team. `assignmentFromPreset`/`cloneCapabilities` extracted to shared
`src/shared/cliAssignment.ts` (reused by the seed + the test handler + RoleConfigCard). Also
folded in the deferred **`roomEngine` lessons-memory injection** (the chat rooms now get the
same confirmed-pitfall block as the Bullpen via `pitfallsSuffix`, byte-identical when none
match). typecheck + 150 tests green; clean boot in both modes. DEFERRED: the "connect a
self-hosted CLI (Ollama)" option; **Phase 2 = the sidebar restructure** (Hacker Hostel / THE
INCUBATOR / WORKSHOP groups). Owner still owes real-machine verification of the install
commands + interactive login per CLI.
**Sidebar restructure — Phase 2 (v0.9.8, owner-approved live on macOS 2026-06-16):** the flat
`NAV_ENTRIES` list in `Sidebar.tsx` is now a home item + two collapsible groups (local
`collapsed` state, both expanded by default; `.nav-group*` CSS): **🏠 Hacker Hostel** (home) →
**THE INCUBATOR** (the project lifecycle in run order: Project Team · The Pitch · Investor
Pitch · The Whiteboard · The Bullpen · The Garage · Run History · The Ledger · Terminals) →
**WORKSHOP** (Projects · Default Team · AI CLIs · Templates · About). "Project Team" relabels
the old "Active Project" (`project` page = the ACTIVE project's team) and leads The Incubator so
team setup comes first. `.sidebar-nav` now scrolls on overflow. Run History was placed in The
Incubator (project-scoped) since the owner's spec didn't list it. typecheck clean; HMR live-verified.
**Lifecycle UX + Bullpen cadence/logging (v0.9.9, owner-tested live on macOS through phase 1):**
a batch from the live walkthrough. (1) Rooms: lettered-option chats show a "pick one or type your
own" hint (`RoomChat`); the Erlich pitch now restores **read-only** on revisit (form from
`ProjectInfo` + pitch text from the saved stakeholder room) with a "Pitch another project" escape
(`NewRunPage`); Monica's Continue button moved left to match Erlich/Richard. (2) The Bullpen page
names Big Head/QA in the intro; the **build log** splits Dinesh's build and Big Head's QA into
**separate Dev/QA rows** (was one combined step), shows newest-first (task-001's Dev at the bottom),
and **rehydrates from the latest run record** on re-entry (`appStore.hydrateBullpenLog`). (3) New
**cadence options**: QA "off" and Security "off" (`TestingCadence`/`SecurityCadence` += 'off'), and a
**Jared/Ops documentation pass** (`OpsCadence` endOfPhase/endOfProject/off, default endOfProject —
`opsStep` writes README/setup/runbook, gated like the other reviewers). The decision engine
(`bullpenPlan.decideNextAction`) is now cadence-aware (afterEachTask QAs a finished task before
devving the next) and one-step mode advances a whole task (dev→QA→security) per click. (4) Jared/Ops
is now `inDefaultChain` (Hacker Hostel shows **7**, chain label ends "→ Operations"); the dashboard
counts the canonical chain so label + number always agree (fixed a "-1 unassigned" bug). 157 tests
green. Owner moved to the Windows machine to continue.
**Phase-end reviews auto-fire (v0.9.10, on Windows):** the first owner-flagged Up-next item.
In one-step mode the loop used to pause after a phase's LAST task, forcing an extra click for
each phase-end stage (end-of-phase security → architect → ops → celebrate). Now the engine
computes the NEXT action after each step settles and returns it on `BullpenStepResult.nextActionKind`
(a best-effort re-call of the already-tested `decideNextAction` against the freshly mutated task
files + phase progress); `appStore.startBullpen` auto-continues when that next action is a
phase-level stage, so a finished phase wraps up in ONE advance — pausing only before a NEW task's
dev. Per-task pausing (one click = one whole dev→QA→security task) and the QA-fail auto-retry are
unchanged. Cross-module contract (the kinds the renderer treats as phase-end) locked by a
`bullpenPlan.test.ts` test. typecheck + 168 tests green; clean boot smoke (4 electron procs).
**Findings → remediation work (v0.9.11, on Windows):** the second Up-next item — the build now
self-heals instead of just recording findings and moving on (owner-chosen: auto-create + surface,
high/critical, QA gaps too). Gilfoyle's per-task/per-phase security prompts emit structured
`FINDING [high|critical]: …` lines (`parseSecurityFindings`, pure + tested); HIGH/CRITICAL findings
become **remediation tasks** appended to the current phase (owner=developer, fresh budget, tagged
`- **Remediation:** true`), surfaced in the build log (`⚠ Remediation: … created task-XXX`). The
decision engine picks them up like any todo task before the architect gate. A task that exhausts its
dev↔QA budget now spawns ONE fresh remediation task (seeded with its failing criteria + a pointer to
`qa-review.md`) and is parked `blocked`/superseded, instead of stalling on a human escalation. LOOP
GUARD: a remediation task can't spawn further remediation (one level via `isRemediation`; per-phase
security runs once since `securityDone` is set), capped at 5 fix tasks per review. New shared bits:
`parseSecurityFindings`/`qualifiesForRemediation` (bullpenPlan), `isRemediation`/`remediation` on the
taskfile model; engine `createRemediationTask`/`remediateSecurityFindings`. typecheck + 175 tests
green; clean boot smoke (4 procs). KNOWN LIMIT: end-of-phase fixes are QA-verified but not
auto-re-security-reviewed (re-run the manual security pass) — bounded re-review is a possible
follow-up.
**Mid-task work injection (v0.9.12, on Windows):** the third Up-next item — first shipped as a
fire-and-forget "Add a work item" box on The Bullpen (`bullpen:inject-task` → `injectWorkItem`,
auto-placed via `activePhaseOf`). **Superseded by The Punch List in v0.9.13 (owner redesign).**
**The Punch List (v0.9.13, on Windows):** the work-injection UX, reimagined as a **1-on-1 chat with
Richard** (sidebar, right under The Bullpen — `punch-list` page). The owner describes a change;
Richard, kept TERSE here (1–2 sentences, a gatekeeper — unlike his Whiteboard ramble), either pushes
back / asks for detail or ACCEPTS and files a task in the most plausible existing phase. He signals a
filing with a structured final line `CREATE-TASK :: <phase> :: <title> :: <work>` that the app parses
(`parseFileDirective`/`stripFileDirective`, pure + tested) and acts on — **the app writes the task
(`appendTaskToPhase`), never the CLI** (boundary + canonical format). Phase resolution: Richard's hint
if it names/matches an existing phase, else `activePhaseOf`. New `workRequestEngine.ts` (own transcript
`.nucleus/rooms/work-request.json`, distinct from the architect's Whiteboard room) + `work-request:*`
IPC (added to `roomHandlers`) + preload + appStore (`workRequestMessages`/`sendWorkRequest`) + a
`PunchListPage` reusing `RoomChat`. The old box + `bullpen:inject-task` IPC were REMOVED (replace, not
augment). typecheck + 186 tests green (+7 directive parser); clean boot smoke (4 procs). **All three
2026-06-16 Up-next items are shipped (v0.9.10–v0.9.13); `docs/TODO.md` "Up next" is clear.** Remaining
work is the "needs your machine" verification items + the "decide together" backlog (blueprint depth,
lessons-memory surface follow-ups, dep-currency lane).
**Live-walkthrough UX fixes + roadmap batch (v0.9.14, on Windows):** the owner started the first real
lifecycle walkthrough on Windows (project `socialwatch`, a political-social-media dashboard) and it
surfaced a batch of fixes and gaps. SHIPPED this commit (two UI fixes from the walkthrough): (1)
**"New Project" now opens a blank, editable pitch** even when a project is active — it used to drop you
into the read-only *review* of the active project (the lock/pre-fill bug). New `startFreshPitch` flag +
`beginNewProject()` action (appStore); `NewRunPage`'s mount effect consumes it (blank form, skips the
review restore); wired into all three "New Project" buttons (Dashboard + 2 on Projects). The sidebar
"The Pitch" still restores review (its job). (2) **Removed the top "Active project" strip**
(`ActiveProjectBar` — eyebrow + dropdown + workspace path + its two buttons); deleted the component +
its CSS. Switching lives on the Projects page; the footer still shows the active project. typecheck
clean; HMR-verified live in the running app. LOGGED to `docs/TODO.md` (NOT yet built — owner-requested
during the walkthrough, a new **"Up next — surfaced by the live walkthrough"** section): (1) **diagnostic
logging** at the `invokeCli` choke point (rotated JSONL + a Garage failures panel + sharper timeout
message); (2) **retry-on-timeout** in `RoomChat` (a timed-out chat turn loses the typed message — add a
Retry that re-sends the last user turn + preserve the draft); (3) **reconcile thinking levels with the
chat 120s timeout** (ultrathink on Richard timed out his chat — raise the room budget and/or per-context
timeouts; near-term keep chat on `think hard`, save `ultrathink` for the Bullpen); (4) **git-track all
work** — `git init` on a local `main` at project setup + a structured commit after EACH Bullpen actor's
step, best-effort/safe-spawn, default-on toggle. OWNER NOTE: the walkthrough is mid-flight (owner logging
off soon, app left running) — pick the roadmap batch up next session. Also confirmed in conversation:
high thinking helps autonomous **code** work (Bullpen) but not interactive **chat** (adds latency, hits
the timeout, can overthink) — match the level to the surface.
**Timeout triad shipped (v0.9.15, built + verified on macOS):** the three follow-ups from the
walkthrough's ultrathink-chat-timeout incident (`docs/TODO.md` "surfaced by the live walkthrough"
#1–3). (1) **Diagnostic logging at the one choke point** — every CLI call routes through
`invokeCli`, which now appends a sanitized **JSONL** record to `userData/logs/invocations.jsonl`
(new `src/main/services/invocationLog.ts`, best-effort, rotated at 1 MB w/ one backup, serialized
writes, NEVER throws). The userData dir is injected at startup (`initInvocationLog`, no `electron`
import in the service → vitest-safe + no packaging dynamic-import risk). Each record: time, surface
(`pitch`/`room`/`work-request`/`whiteboard`/`bullpen`/`cli-test`), role, CLI, **sanitized** command +
args (the untrusted prompt is redacted from argv for arg-delivery CLIs), cwd, **timeout budget**,
**thinking level**, durationMs, outcome (`ok`/`error`/`timeout`), exit code, error, ~2 KB output tail —
prompts are reduced to length + sha + first line, never stored raw (pure helpers in new
`src/shared/diagnostics.ts`). Surfaced via a read-only `diagnostics:recent` IPC + a **"Recent CLI
activity"** panel in The Garage (cross-project — renders even with no project open, failures
highlighted). Paired with a **sharper timeout message** that quotes elapsed/budget/thinking level.
(2) **Retry-on-timeout** — `RoomChat` gained an `onRetry` (a Retry button when a turn errored and the
last message is an unanswered user turn) + draft preservation (restores the typed text on failure);
new `retryRoomMessage`/`retryWorkRequest` store actions re-send the existing transcript without
re-appending; wired into Investor Pitch, Whiteboard chat, and The Punch List. `roomError` was scoped
to its owning role (`{roleId, message}`) so a failure can't surface (or arm Retry) under the wrong
persona across navigation. (3) **Thinking↔timeout** — `roomTimeoutMsForThinking(level, supportsThinking)`
(`src/shared/cli.ts`) raises chat from the flat 120s to 300s, and 600s for `ultrathink`, but only when
the seat's CLI actually does thinking; Whiteboard draft/Bullpen budgets unchanged. typecheck + 189
tests green; clean boot smoke (4 procs). Reviewed by a 4-dimension adversarial workflow (logging /
retry / IPC-wiring / thinking-regression) — 4 low/nit findings, all fixed (the `roomError` scoping,
the cross-project Garage panel, the capability-gated budget, and tagging the Erlich pitch as the
`pitch` surface). **Live-machine verification still owed** (the keyword/log/retry effects aren't
observable from a stub): confirm a real ultrathink chat fits the raised budget, a real timeout lands
in the log + Garage panel, and Retry re-sends a real CLI turn. **Up-next items 4 (git-track all work)
and 5 (gate New Project on a validated Default Team) remain.**
**Git-track all work shipped (v0.9.16, built + verified on macOS):** walkthrough item #4 — the app now
version-controls each project so an auto-approve CLI's writes are always revertible. New
`src/main/services/gitTracker.ts` owns all git: **(a)** `project:create` calls `initWorkspaceRepo` →
`git init -b main` (old-git fallback) + an "Initial project scaffold" commit, with a `.gitignore` seeded
into the scaffold (`markdownWorkspace.ts` — ignores `node_modules`/build output + the high-churn
`.nucleus/telemetry.json` + `bullpen-activity.json`, KEEPS the rest of `.nucleus/` as the audit trail).
**(b)** `bullpenEngine.runNextStepInner` commits after every actor's step (gated `actor !== null &&
!error`) with a structured message from the pure, tested `bullpenCommitMessage` (`shared/bullpenPlan.ts`):
`task-003: dev (attempt 2/5)`, `…: QA PASS`, `…: QA FAIL → back to dev`, `Security review: Auth`,
`Architecture review: Auth`, `Docs pass: Auth`, `Phase complete: Auth`, and `…: escalated to human —
build paused`. **Safety:** safe-spawn via `runResolvedCommand` (never shell strings; commit message
sanitized to one safe line); **best-effort & non-blocking** — a missing git / failed hook / 30s-hung
commit degrades to a no-op and can NEVER break project creation or a Bullpen step; bot identity via
per-commit `-c user.name/email` + `commit.gpgsign=false` + `gc.auto=0` + `commit --no-verify`, so it
never reads/writes the user's global config or stalls on a signing-key prompt. A `repoState`
(root/nested/none, realpath + Windows case-insensitive compare) makes it act ONLY when the workspace IS
the repo root — never inits a nested repo or commits into a parent (monorepo/home); an already-existing
root repo is left to its own branch. Global settings toggle **`gitTracking`** (default ON, sanitized
default-true on upgrade; Header control + `setGitTracking`). `.git`/`.gitignore` added to the deletion
guard's `ROOT_MANAGED`. Reviewed by a 4-dimension adversarial workflow (git-safety / never-break-build /
wiring / gitignore-xplat) — 5 low findings, all fixed (Windows drive-case fallback compare, deletion-guard
managed set, honest escalation message that doesn't overclaim "budget exhausted" for an indeterminate QA,
and gpg/hook isolation). typecheck + 197 tests green (incl. a real-git integration test: init→main→commit,
empty-commit skip, nested-repo left alone) + an E2E `.gitignore` audit-trail check; clean boot smoke.
**Owner live-check owed:** a real build, to watch the per-step commits land. NOTE: Codex keeps
`--skip-git-repo-check` (harmless once a repo exists; still needed for opt-out / not-yet-a-repo). **Only
walkthrough item 5 (gate New Project on a validated Default Team) remains.**
**Gate New Project on a set-up team shipped (v0.9.17):** the LAST live-walkthrough item — a new project
copies the global roster, so an unconfigured Default Team would seed **dead seats** and the whole
lifecycle (pitch → design → build) can't run. Owner-chosen bar: the **full lifecycle chain assigned**
(validation encouraged, not hard-gated). New pure helpers `isDefaultTeamReady` / `unassignedChainRoles`
(`src/shared/settings.ts`, unit-tested) check every `defaultChainRoles()` seat has a non-blank CLI.
`beginNewProject` (appStore) now gates on that: if not ready it sets a `pendingNewProject` intent and
routes to the **Default Team** page instead of the pitch; the Team page shows a banner (lists the
still-unassigned roles) + a **"Continue to New Project →"** CTA that enables once the chain is assigned
(re-calls `beginNewProject`, which then falls through to the fresh pitch). `pendingNewProject` clears on
continue / project create / open. Belt-and-suspenders to the v0.9.7 onboarding (which already seeds all
7 chain roles incl. ops for a single-CLI install — so a freshly-onboarded user is **never** gated; the
gate only catches a partially-configured roster, e.g. a removed assignment). The sidebar "The Pitch"
entry (restores the active project's review) is intentionally NOT gated. typecheck + 201 tests green
(4 new gate-helper tests); clean boot; adversarially reviewed (no-trap guarantee confirmed; fixed a
lingering-banner + a stale onboarding comment + softened the banner copy to match the assigned-only bar).
**All five 2026-06-16 live-walkthrough items are now shipped (v0.9.15–v0.9.17);** what remains is the
"Needs your machine" verification items and the "decide together" backlog (`docs/TODO.md`).
**"Decide together" backlog triaged + two builds (v0.9.18, 2026-06-17):** walked the owner through all
six `docs/TODO.md` "For discussion" items one at a time. Decisions recorded in the TODO: **build**
`dashboard` blueprint depth + **label** the UI-only role settings; **defer** the other four
(lessons-memory follow-ups until the live-check, "approve custom binary" as a low-probability local
risk, the dependency-currency lane to its own branch + Windows time, the governance items per the
original plan — #3 refresh-agent-pack flagged as most likely to graduate). Shipped: (1) the **`DASHBOARD`
blueprint** (`src/shared/blueprints.ts`) — the internal-RBAC-tool archetype now has full depth (intake
questions, a 6-row decision matrix, RBAC + record-level-authz + immutable-audit-trail + bounded-query
security rules, `User`/`AuditLog` entities, and acceptance-criteria packs incl. safe bulk operations);
now 3 of 10 archetypes are deep. `email` overlay composes onto it (`appliesTo: 'any'`); `payments` does
not. (2) **Labeled the advisory role settings** — `ReviewTriggerSelector` + `ExecutionModeSelector` now
carry a "not active yet" tag + honest hint (the lifecycle hard-codes them; the cadence knobs cover the
practical need), so the UI stops implying they're wired. typecheck + 203 tests green (2 new blueprint
tests); clean boot.
**Export-on-delete + factory reset (v0.9.19):** two owner-requested data features, both built on the
hardened deletion guard (`assertSafeToDeleteFolder` → native OS confirm → `shell.trashItem`, recoverable).
(1) **Export a project's conversations** — new pure `buildProjectExportMarkdown` (`src/shared/projectExport.ts`)
turns the four lifecycle-room transcripts (Erlich / Monica / Richard Whiteboard / Punch List) into one Markdown
doc; `project:export` IPC reads `.nucleus/rooms/*.json`, writes via a Save dialog (defaulted to Documents, and
REFUSES a path inside the workspace so it survives a folder trash). Surfaced as an "Export conversations" button
in the Projects delete modal (export-then-delete, so the file survives). (2) **Factory reset** (About → Danger
zone) — a modal picks which projects to export (none/some/all), then `project:factory-reset` exports the chosen
ones into a picked folder (filenames de-duped via `uniqueExportFileName` so slug-collisions can't overwrite; a
failed export is surfaced LOUDLY in the native confirm, not swallowed), shows an un-fakeable native confirm,
trashes every project folder the guard permits (else just `.nucleus`, folder kept; the guard-check is split from
the trash so a trash failure isn't misreported as a deliberate keep), and clears `projects.json` / `lessons.json`
/ `logs/` + resets settings to defaults (fresh install → re-onboard, owner-chosen scope). New store `clear()` on
the registry + lessons + `clearInvocationLog()`; the appStore re-hydrates into onboarding after a reset. Reviewed
by a 3-dimension adversarial workflow (data-safety / export+IPC / renderer-state) — NO data-safety invariant
broken (nothing hard-deleted or wrong-folder trashed; order-of-ops correct; all to recoverable Trash); 7 findings,
all the substantive export-safety-net ones fixed. typecheck + 210 tests green (7 new export tests); clean boot.
**Setup-page capability checkboxes + git per-project (v0.9.20):** owner-requested. (1) **Git tracking moved
off the global header onto the Erlich setup page** as a per-project checkbox — `settings.gitTracking` + the
`GitTrackingToggle` header control + `setGitTracking` are REMOVED; `gitTracking` is now on `NewProjectInput` /
`ProjectInfo` (persisted in `current-run.json`, default true). `initWorkspaceRepo(workspacePath, enabled)` gates
init on the per-project flag; `commitWorkspaceStep` relies on repo existence AND re-checks the project's flag via
`readProjectInfo` (closes the edge case where a workspace was ALREADY a git repo and the user opted out — it
won't auto-commit to their repo). (2) **Two new blueprint overlays** — `database` and `authentication`
(`src/shared/blueprints.ts`, `appliesTo: 'any'`) with full depth (intake / decision matrix / security rules /
env vars / entities / criteria); their decision-ids/entity-names match the base blueprints so they **dedup**
where a base already covers them (base wins) and supply content for base-less archetypes. (3) **`OVERLAYS`
reordered** to the owner's display order; the setup "Capabilities" section now always shows, leading with the
**Git** checkbox, then **database, authentication, email, payments** (filtered by applicability). typecheck +
214 tests green (4 new); clean boot. The point: checking these at setup pre-answers the team's design questions
(does it need a DB? auth? email? payments? version control?) and saves round-trips.
**Branding tweaks (v0.9.21–.22, owner-requested):** the tagline is now the Silicon Valley line
**"Making the world a better place"** — on BOTH the **sidebar subtitle** (was "Build apps with a team" — the
left-navbar line the owner actually meant) and the **About-page hero** (was the two-line "Assign locally
installed AI CLIs… Ship real software… Markdown is the source of truth"). The **`NucleusMark` logo was removed
from the sidebar brand** to give the wordmark more room (the mark stays on About, Onboarding, and as the app
icon — owner likes those); dropped the now-dead `.sidebar-brand .brand-mark` CSS + the Sidebar import. NOTE for
future visual tweaks: `npm start` hot-reloads instantly; the packaged `out/*.app` is a frozen snapshot that only
changes on `npm run package` — a stale package once looked like "the change didn't apply".
**Architect-review capture + chat UX (v0.9.23, 2026-06-17):** surfaced by the first real Bullpen run
(project `social-tracks`). (1) **Richard's end-of-phase architecture review now auto-creates follow-up
tasks from his findings** — the owner caught that the architect gate was a dead end (8 findings, 0 tasks)
while Security/QA findings became remediation tasks. New `ARCHITECT_FINDING_FORMAT` (Richard emits
`FINDING [high|medium|low]: …` for EVERY issue he wants addressed — all severities, unlike security's
high/critical-only) + `remediateArchitectFindings` (`bullpenEngine`, mirrors `remediateSecurityFindings`,
cap 12), wired into `architectStep` after `architectDone` is set. The decision engine builds the new todo
tasks before the phase closes (verified: gates run after tasks; `architectDone`-once + remediation-tag = no
loop; ops/Jared runs after the fixes). Reviewed by an adversarial agent — all 5 invariants hold. Inherited
limit (per v0.9.11): under endOfPhase security cadence the fix tasks are QA-verified but not re-security-
reviewed. (2) **Per-message "Copy" button** in `RoomChat` (hover-revealed, `navigator.clipboard`) so the
owner can copy a persona's question into another AI to help draft an answer. (3) **Right-click context menu**
(`main/index.ts` `webContents.on('context-menu')`) — cut/copy/paste/select-all on any editable field
(the chat boxes especially; Ctrl/Cmd+V alone wasn't discoverable). (4) **TOP-of-TODO: secrets management**
for built apps (how the team pushes API keys to GitHub/cloud secret stores via scripts WITHOUT the AI seeing
the values) — design-first, build deferred. typecheck + 214 tests green. NEXT BATCH (owner-requested, not yet
built): local DB/storage/cache **simulation** guidance in blueprints, and a **local product-testing +
feedback→tasks** surface (Richard ensures a local-testing section in every plan before CI/CD). Deep-dive
review of social-tracks Phase 1 confirmed QA/Security PASSes are genuine (re-ran: typecheck/lint/13 tests/
build clean) but several MEDIUM findings (unsafe `javascript:`/`data:` URL scheme, env not `server-only`)
were left untracked — reinforcing the capture-gap fix (and a hint that security should maybe capture MEDIUM too).
**Security captures all severities + `.env` gitignore (v0.9.24, owner-requested):** following the deep-dive,
`remediateSecurityFindings` now creates a fix task for EVERY severity (critical/high/medium/low), not just
high/critical — only purely INFORMATIONAL notes are skipped (the parser emits no FINDING line for `info`).
Updated `SECURITY_FINDING_FORMAT` (Gilfoyle flags every actionable issue at any severity), bumped the per-review
cap 5→12, removed the now-dead `qualifiesForRemediation` helper + test. Also seeded **`.env` / `.env.*`
(keep `.env.example`) into the project `.gitignore`** so git tracking can never commit a built app's real
secrets — surfaced by the owner's secrets question. typecheck + 214 tests green. CONTEXT for the secrets work
(TOP-of-TODO, deferred): project JSON lives in TWO places — **per-project state in the workspace
`.nucleus/*.json`** (plan, team, rooms, runs, current-run) and **app-global in userData**
(`~/Library/Application Support/Nucleus-AI/`: projects.json registry, settings.json, lessons.json, logs/). The
secrets design should store a NAMES-ONLY manifest in the project (safe to commit) and NEVER the values — the
user supplies values out-of-band and scripts push them to GitHub/cloud or a gitignored `.env`.
**Lettered-option chips fixed (v0.9.25, on Windows):** the first Windows-handoff item — during the live
`socialwatch` walkthrough Richard's A/B/C options rendered as plain text mid-chat. Repro-first cleared the
parser: fed all 9 of his saved replies (`socialwatch/.nucleus/rooms/architect.json`) to `parseLetteredOptions`
and EVERY decision set parsed (3 chips each) — the v0.9.0 tightening was a red herring. Real cause: the
**"last message must be persona" chip gate** in `RoomChat.tsx` colliding with v0.9.15's no-rollback-on-error.
A room turn is optimistic (the user message is appended immediately, persisted only on a successful reply —
`roomEngine.runRoomTurn`); on timeout/error `sendRoomMessage` **keeps** that user message as the trailing
message (so the Retry button has a turn to re-send). With the trailing message `role === 'user'`, the gate
returned `[]` and the still-standing question collapsed to un-clickable text, forcing a retype — which is why
the saved transcript shows **two adjacent user messages** at the hosting (#4 = "halfway") and IaC (#8)
decisions (`"B) Azure…"` then `"B"`: the chip click timed out, the owner re-sent by hand). FIX: a pure,
unit-tested `chatOptions(messages, {sending, disabled, hasError})` selector (`letteredOptions.ts`) — when the
last turn errored it falls back to the most recent persona message so chips stay clickable (Retry re-sends the
same answer; a chip re-pick sends a different one). Fixes all three rooms (Whiteboard / Investor Pitch / Punch
List share `RoomChat`). 7 new tests; typecheck + 231 tests green; clean boot (4 electron procs — the headless
`AttachConsole` node-pty noise is a no-console launch artifact, not a regression). Owner live-check owed: the
xterm/click-through that a stub can't show. NEXT (still on the Windows-handoff list): local DB/file/cache
**simulation** in blueprints (#1) + a local **product-testing → feedback → tasks** surface (#2).
**Local data-service simulation in blueprints (v0.9.26, on Windows):** Windows-handoff item #1 — every plan
that needs persistence/cache/file-storage must let the founder RUN and TEST it locally. New typed
`LocalServiceSpec` (service · `localVia` · `connectionEnv`) in `src/shared/blueprints.ts`; a shared
`LOCAL_DEV_DECISION` (A docker-compose [rec] / B host install / C cloud dev instance) + `LOCAL_DEV_SECURITY_RULE`
(dev creds in a gitignored `.env.local`, bind to localhost) now ride on the `database` overlay AND the DB-baked
bases (`fullstack-web`, `dashboard`). Two **new overlays**: `cache` (Redis — TTLs / not-the-source-of-truth /
graceful degradation / `REDIS_URL`) and `storage` (S3-compatible object storage with a **MinIO** local sim —
signed URLs, content-type+size limits, server-generated keys, `StoredFile` entity, `STORAGE_*` env). `authentication`
gets a lighter local rule (provider dev instance / test keys — no container, since Clerk/Entra are hosted).
`composeBlueprint` merges + **dedups** `localServices` by service (Postgres lands once across base+overlay) and
the `local-dev` decision by id (asked once). A pure `localServicesPlanNote()` is injected into Richard's plan
prompt (`whiteboardEngine.renderBlueprintForPlan`): it makes "stand up the local data services" an **EARLY**
task — committed `docker-compose.yml` or documented host install, explicitly NOT the final cloud-infra phase —
wires each connection env via `.env.example`/`.env.local`, and requires a one-shot **"verify it runs locally"**
acceptance criterion (no blocking dev server, honoring the existing one-shot-check rule). The decision + rule
also reach Richard's Whiteboard chat through `buildTemplateBlock`, so he ASKS the run-it-locally question. The
two overlays surface automatically in the setup UI (`overlaysFor` → `NewRunPage` checkboxes; data services lead:
database · cache · storage · authentication · email · payments) and through the dynamic `OVERLAYS` sanitization
on both the write (`projectHandlers`) and read (`markdownWorkspace`) sides — **no IPC change**. Byte-identical
for no-data projects (static site / template-less → empty `localServices` → no section). typecheck + 236 tests
green (+5 blueprint tests). Owner live-check owed: a real plan for a DB/cache project, to confirm Richard emits
the early local-services task with a docker-compose deliverable. NEXT on the Windows-handoff list: the local
**product-testing → feedback → tasks** surface (#2) + the Whiteboard-lettered-options bug is already fixed (v0.9.25).
**The Test Bench — product-testing feedback → tasks (v0.9.27, on Windows):** Windows-handoff item #2 (owner chose a
**dedicated page** over reusing The Punch List / a form). A new lifecycle room (sidebar, right under The Punch List;
`test-bench` page) where the owner reports what they found testing the built app and Richard triages each into a
**fix task** — asks for the missing repro/detail, or files via the structured `CREATE-TASK :: <phase> :: <title> ::
<work>` directive the app parses → `appendTaskToPhase` (the app writes the task, never the CLI; canonical format +
workspace boundary). Built by **generalizing `workRequestEngine` into a channel-driven intake engine** — the Punch
List path is preserved byte-for-byte; the Test Bench is a second channel with its **own transcript**
(`.nucleus/rooms/test-feedback.json`), its own Richard prompt (receiving local-test feedback, terse like the Punch
List — not the Whiteboard ramble), its own filed-task attribution + acceptance criterion. Wiring mirrors the Punch
List exactly: new `test-feedback:get-log`/`:send` IPC (`roomHandlers`) + preload + `ipc.ts` type surface + appStore
(`testFeedback*` state + `loadTestFeedback`/`sendTestFeedback`/`retryTestFeedback`, carrying the v0.9.25 chip-options
+ retry-on-timeout fix for free) + a `TestBenchPage` reusing `RoomChat` (gated on an approved plan). New
`test-feedback` `InvocationSurface` so The Garage tells the two intake channels apart. **Part (b):** Richard's plan
prompt (`whiteboardEngine`) now ALWAYS inserts a **"Local product testing" phase BEFORE any CI/CD/deploy phase** —
human-test tasks (`setup:true` + a `manualSteps` checklist) where the owner runs the app locally and exercises every
key flow before anything ships; the issues they find come back as fix tasks via the Test Bench. Ties to #1 (you need
the local data services running to test it). typecheck + 238 tests green (+2 channel-separation round-trip tests);
clean boot smoke (Vite built main+preload, 4 procs, no new-file errors — only the headless `AttachConsole` node-pty
artifact). Owner live-check owed: a real test report filing a fix task, and a fresh plan showing the testing phase
land before deploy. **All three current Windows-handoff build items are now shipped (v0.9.25 bug, v0.9.26 #1,
v0.9.27 #2);** what remains on that list is the lettered-options follow-through (done) and the project-specific
`social-tracks` cleanup (#5) + the planning-commit polish (#4).
**Planning artifacts commit on plan approval (v0.9.28, on Windows):** Windows-handoff item #4 (the minor
finding) — the `whiteboard:approve` handler now, on approve, calls `commitWorkspaceStep(workspacePath,
"Planning complete: N task(s) across M phase(s)")`, committing `plan.json` + the task files + `features.md`
+ the design-room transcripts as a clean checkpoint BEFORE any build code lands (they used to sit uncommitted
until the first Bullpen step swept them in). Reuses the existing best-effort, flag-respecting gitTracker commit
(no-ops when git tracking is off / there's no repo / nothing changed; never throws; bot identity). Fires only
on approve, not on "send back"; a re-draft + re-approve checkpoints the re-planned state. typecheck + 238 tests
green. **Windows-handoff build items #1–#4 are all shipped now (v0.9.25–v0.9.28);** only the project-specific
`social-tracks` cleanup (#5) and the TOP-PRIORITY secrets-management design remain on that list.
**Proof of Concept template (v0.9.29, owner-requested):** added an 11th archetype to `src/shared/templates.ts` —
`poc` "Proof of Concept (POC)", a throwaway demo to prove ONE idea works (smallest thing that runs and convinces;
no auth/cloud/CI-CD/infra unless the idea IS one of those; runs locally with one command). Deliberately **lean**:
`defaultEnabledRoles` = stakeholder · architect · developer · qa (no projectLead/security/ops overhead), QA at
endOfProject only, and **no Blueprint** (so Richard does light shape-discovery instead of forcing the deep decision
matrix — a POC shouldn't drag you through stack debates). Surfaces automatically on `NewRunPage` (dynamic from
`BUILT_IN_TEMPLATES`). typecheck + 238 tests green. (Also logged a backlog note in `docs/TODO.md`: promote the 6
flavor-only **advisory-board personas** — Ron LaFlambé → a legal/license-compliance review gate is the strongest
candidate — to functional roles; owner: "we will for sure use them.")
**File references / uploads (v0.9.30, owner-requested):** the founder can now hand the team reference material —
screenshots, wireframes, a spec, brand assets — and the personas read it when designing and building. Key insight:
the local CLIs run with cwd = the workspace, so "uploading" is just copying a file to a known folder + telling the
personas it's there (the same agent-pack pattern) — NO vision pipeline, NO byte transfer over IPC. New
`src/shared/references.ts` (pure: allow-list of image/doc extensions, filename sanitizing that strips traversal,
`buildReferencesPromptBlock` with ABSOLUTE paths so it works whether the CLI runs in the workspace or a temp cwd,
'' when none → byte-identical prompts). Files live in a new workspace `references/` folder (added to `WORKSPACE_DIRS`
+ a seeded `references/README.md`); per-file notes live in app metadata (`.nucleus/references.json`).
`referencesStore.ts` lists (merging the files actually present with their notes, so a hand-dropped file shows up too),
copies (main reads/validates the bytes from a native multi-select picker — extension + 15 MB + 30-file caps,
path-guarded via `resolveWorkspacePath`), annotates, and removes. `references:*` IPC (`referencesHandlers.ts`) + preload.
The reference block is injected into every build seam — the chat rooms (`roomEngine`), Richard's plan
(`whiteboardEngine`, preserving the byte-identical no-blueprint prompt), and Dinesh's + Big Head's Bullpen steps —
all '' when a project has none. UI: a reusable read/annotate/remove `ReferencesPanel` on the setup page (post-pitch).
The workspace validator treats `references/` as OPTIONAL (created lazily on first upload) so older projects stay
healthy. typecheck + 249 tests green (+11 reference helper tests); clean boot (4 procs).
**Rip it and Ship It — express build (v0.9.31, owner-requested):** the release valve for the deep, gated lifecycle —
an express lane for someone who just wants the thing built. Flow: name + folder → an **Erlich-only chat** (he rejects
it from his incubator with theatrical disdain but lends you Dinesh) + **file uploads** → **"Hand it to Dinesh →"** →
straight to the build, ending with how to test it. Built with **zero Bullpen-engine changes** by leaning on two
existing facts: (a) `devStep` with `testingCadence: 'off'` marks Dinesh's work verified directly (no QA loop), and (b)
every review gate honestly SKIPS when its seat is unassigned (`hasReviewer`). So a Rip-it project **seats only
Stakeholder + Developer** (projectHandlers blanks the rest) and runs the Bullpen with all cadences off — no Monica,
Richard, Big Head, or Gilfoyle. New `ripIt` flag on `NewProjectInput`/`ProjectInfo` (persisted in current-run.json);
`roomEngine` branches the stakeholder seat to a rip-it Erlich prompt + opening (`RIP_IT_STAKEHOLDER_*` in roomPrompts,
byte-identical otherwise). `ripItEngine.buildRipItTasks` synthesizes ONE build task from the Erlich transcript +
references (the app writes it, never the CLI — canonical format, workspace boundary), then `approveSynthesizedPlan`
(whiteboardEngine) marks it approved with a fresh revision id; `ripit:build` IPC + handler. Renderer: a combined
`RipItPage` (name form → Erlich chat + `ReferencesPanel` → hand-off), `handToDinesh` (forces QA/security/ops off +
autopilot, runs the build), a "Rip it and Ship It" Dashboard button, a "Ripped it. Shipped it. 🎉" Bullpen completion
panel pointing at `HOW_TO_TEST.md` (it offers "Rip another" — the Test Bench/Punch List need Richard, absent here),
the lighter `isRipItTeamReady` bar (stakeholder + developer), and a rip-it-aware `createProject` merge so the
stale-cache repair never repopulates the blanked seats. typecheck + 254 tests green (+5: settings + ripItEngine);
clean boot. KNOWN LIMIT: rip-it builds are unreviewed by design; promoting a rip-it project into the full lifecycle
(run Richard/QA/security on it later) is the natural v2 follow-up.
**Icon set → react-icons / Lucide (v0.9.32, owner-requested):** the sidebar was REUSING the 8 hand-rolled inline SVGs
(`IconTemplates` for Whiteboard/Punch List/Ledger, `IconTeam` for three entries) because it had run out of distinct
glyphs. Added **`react-icons`** (one dependency, bundled locally + tree-shaken — NOT the FA CDN/kit, which the offline,
sandboxed, no-remote renderer would block) and rebuilt `icons.tsx` as a thin `makeIcon()` factory over **Lucide**
(`react-icons/lu`) glyphs — same stroke/outline style as before, `currentColor` so they inherit text color + theme.
Every sidebar entry now has its OWN icon (The Pitch=rocket, Investor Pitch=presentation, Whiteboard=pencil-ruler,
Bullpen=hammer, Punch List=list-checks, Test Bench=flask, Garage=gauge, Ledger=book, Default Team=users-round,
AI CLIs=bot, home=house), and the References panel's file-kind markers (were emoji) use the same set (image/document/file).
Owner chose Lucide-outline over Font Awesome's filled look to keep the existing aesthetic. Decided AGAINST the FA
CDN/kit (offline/CSP) — everything ships in the bundle. Lockfile kept clean (only the react-icons entry added; the npm
dedup churn that strips the `@esbuild/*` platform optionals was reverted, per the known lockfile issue). typecheck + 254
tests green; clean boot (4 procs).
**New Project / Rip-it form re-lock bug FIXED (v0.9.33, owner-reported regression):** "New Project" was again landing
on a LOCKED form pre-filled with the last project. Root cause: **React StrictMode double-invokes effects on mount**, and
both pitch pages' mount effects CONSUME a one-shot store flag — `NewRunPage` reads+clears `startFreshPitch`, `RipItPage`
reads+clears `startRipItFresh`. Run 1 consumed the flag and set the blank/editable form; run 2 (seeing the flag already
cleared) fell through to the "restore the active project read-only" branch → `reviewMode` true → locked + last project's
data. Dev-only (StrictMode doesn't double-invoke in the packaged build), which is why it came and went — it only shows
when a project is already active, so the rip-it/references testing surfaced it. FIX: a per-mount `useRef` guard
(`initedFor`, keyed by active project id) so the second StrictMode pass (or any same-key re-render) no-ops, while a
genuine project switch or a real remount still re-initializes. Applied to BOTH `NewRunPage` and the new `RipItPage`
(same class of bug). The general lesson: never consume a one-shot flag inside an effect body without a double-invoke
guard. typecheck + 254 tests green; clean boot.
**References surfacing + Rip-it discoverability (v0.9.34, owner-feedback):** (1) the references uploader was a separate
section on the pitch page — moved it INTO Erlich's verdict panel (the main flow) so it never feels rip-it-specific:
"uploading files helps all projects." Gated by `showReferences = activeProject && (report || reviewMode)` so it attaches
to THIS project only once it exists, never the previous project during a blank fresh pitch; the Erlich panel now also
shows in review mode without a reply so references stay reachable. (2) Added the reusable `ReferencesPanel` to the
**Project Detail** page too, so uploads are reachable for ANY open project at any time (not just at pitch). (3) **Rip it
and Ship It** was only a Dashboard button (owner couldn't find it) — added a prominent top-level **sidebar** entry
(`IconRipIt`, Lucide zap) right under Hacker Hostel; `navigate('rip-it')` = resume-or-new, mirroring how "The Pitch"
resumes the active project. typecheck + 254 tests green; clean boot.
**Clean boot + Load-a-project + pitch-form polish (v0.9.35, verified live on macOS):** the app no longer
auto-opens the last-active project on launch — `hydrate()` loads the project LIST (Projects page + a new
home button) but starts with NO active project; only settings + the Default Team roster persist (auto-
restoring the last project caused stale-state issues). New "Load a project (N)" button on Hacker Hostel
(right after Rip it and Ship It). The references uploader moved out of Erlich's verdict panel INTO the
pitch form (below the Project folder field), same `showReferences` gate. Erlich's pitch page now shows a
SINGLE "Continue to Investor Pitch" button (removed the duplicate); `continueLocked` scoped to an in-flight
fresh pitch so a resumed project without a saved Erlich reply can still advance. typecheck + 244 tests green.
**Secrets management for built apps — Phase 1 (v0.9.36):** how the apps the TEAM builds handle secrets
without the AI ever seeing a value. Design doc (`docs/design/secrets-management.md`) produced by a
research+review workflow, then the Phase-1 backend (3-lens adversarially reviewed; no critical/high). Core:
the team produces a NAMES-ONLY manifest during planning (env-var names + stage + destination, safe to
commit) and generates a push script the FOUNDER runs; values flow founder → store over stdin, never
argv/log/commit. New pure `src/shared/secrets.ts` (names-only model; `sanitizeManifest`/`isValueShaped`
reject value-shaped content on read AND write; `deriveSecretsFromBlueprint`; `buildPushScript` — a FIXED
audited shell skeleton, values via `read -s` → stdin); `secretsManifestStore.ts`
(`.nucleus/secrets-manifest.json`, no value surface); `secrets:*` IPC; prompt-block injection
(whiteboard/room/Bullpen, '' when empty → byte-identical); agent-pack Secrets rule; hardened
`SEED_GITIGNORE`; `isSecretBearingFileName` closes the references door to `.env`/`.pem`/`.key`/SSH-key
uploads; three workspace-validator passes (value-shaped entry, push-script argv leak, manifest↔`.env.example`
drift). typecheck + 264 tests green (+20).
**Secrets management — Phase 2: The Vault (v0.9.37, live-verified on social-tracks):** the founder-facing
surface for the names-only flow. New **The Vault** page (`SecretsPage.tsx`, Incubator sidebar group):
view/edit the manifest (destinations + stages + required + acquire-hint per secret), add/remove, re-derive
from blueprint, save, and "Generate push script" — NO value input anywhere, names only.
`secrets:generate-push-script` IPC over the store's `generatePushScript` (the app writes
`scripts/push-secrets.sh`, never the CLI). `IconVault` (Lucide key); PageId `vault`. Live-verified: the
manifest auto-derived from the blueprint; the generated script uses `read -s` → stdin, `umask 077`, `set
-euo pipefail`, ZERO argv value-delivery. Adversarially reviewed (2 lenses): value-path SOLID; fixed a
stale-response race on project switch + minor UI/safety findings. typecheck + 265 tests green. **The whole
secrets path is now live-testable end to end without the app ever touching a value.**
**AI CLIs page polish + references-remove fix + Test Bench removal + rip-it log fixes (v0.9.38, on Windows):**
a post-secrets cleanup batch surfaced by the first live **Rip it and Ship It** run (which succeeded — the
owner's app built and works). (1) **AI CLIs page** (`CliToolingPage.tsx`): copyable Install/Update commands
under each not-installed CLI (with "Copied!" feedback); ALL `code`/`pre` output is now selectable app-wide
(`theme.css` — the global `body { user-select: none }` only excepted form fields, so update output/errors
couldn't be selected or copied); a Copy button on each "Check for updates" result plus a copyable per-OS
**Update command** line; the page title renders "AI CLIs" not "AI CLIS" (that one heading opts out of the
uppercase `.section-heading h2`). **Codex install/update commands corrected to the owner's real machines**
(`cliInstall.ts`): macOS/Linux `curl …chatgpt.com/codex/install.sh | sh` (Linux first `apt install -y curl
bubblewrap`), Windows the PowerShell `irm …install.ps1 | iex` — all official installers that also UPDATE;
new optional `update?` field + `updateCommandFor` (winget CLIs get `winget upgrade`, npm/script CLIs fall
back to install). (2) **References "Remove" bug FIXED** (`referencesStore.ts`): a re-added file is deduped to
`logo (2).png`, but `removeReference`/`setReferenceNote` re-ran the lossy `sanitizeReferenceFileName` (which
rewrites `(`/`)` → `_`), so the `rm` targeted a non-existent path → silent no-op (the dead "Remove" button).
They now match the EXACT file from the real directory listing instead of re-sanitizing — also a security
tightening (only files actually present can be touched) and it fixes removal of hand-dropped names too.
(3) **The Test Bench REMOVED** (owner-approved as a duplicate of The Punch List — same intake engine,
only the prompt framing differed): stripped the page/route/sidebar entry, the `test-feedback:*` IPC +
preload + handlers, the appStore `testFeedback*` state/actions, the `TEST_FEEDBACK` engine channel + its
prompt, the `test-feedback` diagnostics surface, and the icon. **KEPT** the genuinely-useful half — Richard's
plan ALWAYS inserting a "Local product testing" phase before any deploy phase. (4) **Rip-it build-log
artifacts fixed**: a phase-end review gate skipped for an unassigned reviewer no longer logs a "no
architect/security/ops reviewer assigned" row (new optional `silent` on `BullpenStepResult`, set on
`gateSkippedStep` AFTER its done-flag is persisted, so no loop), and the content-free terminal `emptyStep`
(`allDone`) no longer renders as a blank "Step · —" row — the appStore loop skips displaying/persisting both
(`!step.allDone && !step.silent`) while still driving completion/escalation/auto-continue. Reviewed by a
3-agent adversarial workflow (removal-completeness / log-fix-correctness / regression-sweep) — all clean,
one low by-design note. typecheck + 281 tests green (+4).
**Operating-principles layer — all six build roles (v0.9.39, owner-requested 2026-06-19):** the personas
had a sharp VOICE but almost no encoded senior JUDGMENT. New **fifth prompt layer** (full design in
[`docs/design/operating-principles.md`](docs/design/operating-principles.md), produced by a 14-agent
map→design→3-lens-review→synthesis workflow): `src/shared/operatingPrinciples.ts` holds a role-keyed
`OPERATING_PRINCIPLES` block (HOW a senior in the seat reasons) + a `PRINCIPLES_ENABLED` gate (mirrors
`AGENT_PACK_TARGETS`); `operatingPrinciplesBlock(roleId)` returns the labeled block for an enabled role
or `''` otherwise. The block is appended AFTER the persona's voice prompt — voice intact, reasoning added
— carries NO persona/company names (so the distinct-mode Jian-Yang takeover still overrides cleanly), and
is byte-identical for any role NOT enabled. **Clean division of labor** vs the other four sources (voice /
agentPack Hard Rules in CLAUDE.md / per-archetype blueprints / lessons-memory) — see the design doc's
layering table. Wiring: the room seams (`roomEngine.runRoomTurn`/`runRoomKickoff`, injected after the
operator's `custom` block) cover **Monica** (product: cut scope, measurable success, every UI state,
unhappy paths) and **Richard's chat** (size before you pick, trade-offs/downsizing, data modeling,
de-risk assumptions, stable boundaries); the Bullpen seams inject INSIDE each prompt builder BEFORE the
machine-readable VERDICT/FINDING contract (so the contract stays the last instruction — the "ordering
guard") for **Dinesh** (devPrompt: read-before-write, smallest-correct-change, error paths, idempotent
retries), **Big Head** (qaPrompt: run-the-check-don't-assume, probe past happy path, flag unlisted
defects with severity, repro required), **Gilfoyle** (securityTask/Phase + the final one-shot: threat-model
first, verify controls were applied, least-privilege/blast-radius, data exposure, supply-chain), **Richard's
review** (architectReviewPrompt), and **Jared** (opsDocsPrompt: clean-clone replay, env reconciliation,
recover-ready runbook). All six enabled; **Erlich (Stakeholder) is intentionally excluded** — his prompt is
untouched. Also surfaced Monica's archetype **non-goals** (the existing `blueprint.nonGoals`, shown to no
one before) via `roomEngine.buildNonGoalsBlock` (empty-when-absent). Decisions locked with the owner: phased
`PRINCIPLES_ENABLED` flag (all on); the strict-JSON whiteboard `draftPlan` is **NOT** a seam (parse-hazard +
would break its byte-identical path); the punch-list seam dropped (net-new plumbing). STILL OPEN (design doc
§7): the one-shot `securityPrompt` doesn't yet emit `SECURITY_FINDING_FORMAT` (its findings stay advisory —
not auto-remediated); blueprint depth fields (`nfrDefaults`, `entityRelationships`) deferred; `references`/
`secrets` not wired into `opsStep`. typecheck + 288 tests green (+7). Shipping to the owner's Windows machine
for a big end-to-end test.

## Run flow (owner-specified 2026-06-13 — the Step 5 build spec)

The pipeline a project moves through. Personas shown in canon names (the app's
default "No Lawyers Present" mode); role + distinct name in parentheses.

1. **New Project** — idea captured.
2. **Stakeholder — Erlich Bachman** (stakeholder / Erlich Bachlund): **INTERACTIVE**.
   A high-level pitch: the user pitches the idea; Erlich decides if it's good enough
   to "enter his incubator" — his approval + his 10%. Back-and-forth until he's in.
3. **Project Lead — Monica Hall** (projectLead / Monica Hallmark): **INTERACTIVE**.
   Monica does the real design work with the user — lays out exactly what's needed and
   how it works: where it's hosted/installed (if an app), the stack, programming
   language, and other concrete decisions. Then hands a design brief to the Architect.
4. **Architect — Richard Hendricks** (architect / Richard Henderstack): turns the
   design into concrete **phases and tasks (1..X per phase)** and **presents the plan
   to the user for approval**. Once approved → Developer. (Owner also said "Kevin
   Hendricks" — same person/role; no separate Kevin persona.)
   — At this approval point, **ask the user about autopilot for Development**: let
   Dinesh code until ALL tasks in the phase are done, with testing EITHER after each
   dev task OR all at the end of the phase (user's choice).
5. **Developer — Dinesh Chugtai** (developer / Dinesh Chugbyte): implements a **whole
   phase at once** — all tasks 1..X.
6. **QA — Big Head Bighetti** (qa / Big Head Bignetti): tests each task individually
   (after each dev task, or at end of phase, per the autopilot choice). Failures go
   **back to the Developer**; loop until clean. Iteration budgets apply — escalate to
   the human rather than loop forever.
7. **Security — Gilfoyle** (security / Gilfoyle Zerotrust): final security check. Done.

**Built so far (2026-06-13):** the **Erlich pitch chat** on the New Project page —
the first interactive Stakeholder slice AND the app's first real CLI invocation.
One-shot via the Stakeholder's assigned CLI (`pitch:send` → `runResolvedCommand`,
cwd-isolated to a tmpdir), Erlich persona baked into the prompt (always loves it,
humor, his 10%). Verified in character against `claude -p`. Also added: AI CLIs
detection page (`cli:detect-all` / `cli:run-update`), a "Make the World a Better
Place" marketing-site template, and removed platform/stack from New Project (now
Monica's job). NOTE: the pitch needs a CLI assigned to the Stakeholder seat.

**Themed lifecycle rooms (owner-approved 2026-06-13 — the IA for the run engine).**
Each room is a project-scoped interactive CLI session (like the Erlich pitch, bound
to the active project); they form a sidebar group acting on the active project and
replace the clunky "Open Project → Active Project" flow:
- **Incubator Pitch** (Erlich) — ✅ built: pitch to get in, create the project.
- ✅ **Investor Pitch** (Monica) — built (v0.2.1): project-scoped interactive design
  chat via the reusable room engine (`roomEngine.ts`, `room:send`/`room:get-log`,
  `RoomChat.tsx`); transcript persists at `.nucleus/rooms/<role>.json`. Stack,
  hosting, how it works. Create → "Continue to Investor Pitch" lands here.
- ✅ **The Whiteboard** (Richard) — built (v0.2.2): `whiteboardEngine.ts` has Richard
  (architect CLI) emit a structured JSON plan from vision + Monica's design; the app
  writes canonical task files (taskfile.ts) + planning/features.md. Read-back +
  Approve (`.nucleus/plan.json`). Plus a Richard RoomChat. Verified end to end.
- ✅ **The Bullpen** (Dinesh · Big Head · Gilfoyle) — built (v0.2.3): autonomous build
  loop (`bullpenEngine.ts`). Dinesh implements tasks with auto-approve flags
  (`autopilotArgs` per preset: claude `--dangerously-skip-permissions`, codex
  `--dangerously-bypass-approvals-and-sandbox`, …), cwd = workspace = boundary; Big
  Head QAs (PASS/FAIL), failures loop back to Dinesh up to the iteration budget
  (**5**, POC lesson); escalates to ESCALATIONS.md when exhausted; Gilfoyle security
  pass at the end. Renderer drives the loop (`bullpen:next-step`), live per-step log,
  cadence choice (after-each-task / end-of-phase). Telemetry → `.nucleus/telemetry.json`
  for The Garage. Verified end to end (Dinesh wrote a real file, Big Head passed it).
- ✅ **The Garage** (Jared Dunn / Ops) — built (v0.2.4): reads `.nucleus/telemetry.json`
  (`bullpen:telemetry`) and shows total agent time, runs, tasks worked, by-CLI and
  by-role breakdowns, and per-task iterations/time/status. Tokens not captured (CLIs
  don't report uniformly) — time/runs/iterations are tracked. All four rooms done
  and live.

Advisory board (flavor-only personas): Gavin Belch, Peter Gregorix, plus
**Russ Hanneman** (Russ Hanneford) and **Laurie Bream** (Laurie Bramwell), added
2026-06-13.

Engine implications: **Erlich AND Monica are interactive** (chat surfaces, not
one-shot — pulls conversational capability forward); Richard presents a plan and
gates on user approval; an **autopilot prompt** appears at the Dev handoff (run the
whole phase; testing per-task vs end-of-phase); QA↔Dev loop is budgeted; security at
the end. **First test project (owner, 2026-06-13):** a "marketing site" — contact
form that emails the owner, Cloudflare Turnstile for spam protection, SEO built in at
the end. Templates: owner is OK with the current set; may add a tailored Marketing
Site template before/at that run.
