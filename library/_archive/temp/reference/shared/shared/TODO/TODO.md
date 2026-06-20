# Nucleus-AI — TODO (what's left)

## ★ NEXT: big end-to-end test on Windows (2026-06-19)

The owner is about to run a **big end-to-end test** on the Windows machine. Do the
**Windows quick-start** first (see "Needs your machine"): `git pull` → `npm install`
→ `npm run rebuild:pty` → `npm start`. Everything below is shipped to `main` and
will travel with the pull.

## Operating-principles layer (owner-requested 2026-06-19) — SHIPPED (v0.9.39)

A new **fifth prompt layer** giving each build persona senior JUDGMENT on top of its
voice. Full design + per-role principle text in
[`docs/design/operating-principles.md`](design/operating-principles.md). All six
build roles enabled (`src/shared/operatingPrinciples.ts` + `PRINCIPLES_ENABLED`);
Erlich excluded. Room seams (Monica, Richard chat + her archetype non-goals) in
`roomEngine`; Bullpen seams (Dinesh / Big Head / Gilfoyle / Richard review / Jared)
injected inside each prompt builder before the VERDICT/FINDING contract. 288 tests
green; clean boot. **Watch during the big test** whether each persona's reasoning
visibly improves (Monica cuts scope/names non-goals; Gilfoyle threat-models; QA runs
the check instead of assuming). **Still open** (design doc §7, all deferred so v1 is
prompt-only): the one-shot `securityPrompt` `FINDING_FORMAT` fix (#6 — its findings
stay advisory, not auto-remediated); wiring `references`/`secrets` into `opsStep`
(#5); blueprint-depth fields `nfrDefaults` / `entityRelationships` (#7–#8).

## Secrets management for built apps (owner-requested 2026-06-17) — DONE, ready for live test

**PHASE 1 + 2 SHIPPED (2026-06-18, v0.9.36–v0.9.37).** The whole names-only flow is
live-testable: the team derives secret NAMES from the blueprint → the founder refines them
in **The Vault** (sidebar, Incubator group) → generates `scripts/push-secrets.sh` →
runs it themselves (values go founder→store over stdin; the app/AI never see a value).
Phase 2 added The Vault UI (`SecretsPage.tsx`) + `secrets:generate-push-script`.
Live-verified on `social-tracks` (manifest auto-derived; generated script is argv-safe).
Both phases adversarially reviewed (value-path solid; a stale-response race + minor UI/safety
findings fixed). **Owner: do the live test** (a real plan emitting the manifest + a real push
to a store). **Deferred to v2** (the only remaining secrets work — the riskiest surface, not
needed for the live test): the "app runs the push FOR you" convenience (main-collected value
via a user-pointed file / CLI TTY, never a widget) + its push audit log; per-stage push
targeting; a Windows/PowerShell push script. See docs/design/secrets-management.md §8.

<details><summary>Original Phase-1 build notes</summary>

**PHASE 1 BUILT (2026-06-18) — design + backend done; Phase 2 (UI) + live-verify pending.**
Full design lives in [`docs/design/secrets-management.md`](design/secrets-management.md)
(produced by a research+review workflow, all reviewer fixes folded in). Phase 1 shipped:
the pure `src/shared/secrets.ts` (names-only model, `sanitizeSecretEntry`/`isValueShaped`,
`deriveSecretsFromBlueprint`, `buildPushScript` fixed skeleton), `secretsManifestStore.ts`
(`.nucleus/secrets-manifest.json`, no value surface), `secrets:*` IPC + preload + handlers,
prompt-block injection into the whiteboard/room/Bullpen engines (`''` when empty), the
agent-pack Secrets rule, hardened `SEED_GITIGNORE`, the closed references door
(`isSecretBearingFileName`), and three workspace-validator passes (value-shaped manifest
entry, push-script argv leak, manifest↔`.env.example` drift). Built + 3-lens adversarially
reviewed (no critical/high; all low findings fixed). **Phase 2 (deferred):** the deploy-time
Secrets UI (Garage panel / "The Vault") + the main-collected push flow (user-pointed file /
CLI TTY, never a widget) + a push audit log; enrich `Blueprint.envVars`; per-stage targeting;
Windows push script. Owner live-check owed: a real plan emitting the manifest + push-script task.

Original shape: the team produces a **names-only manifest**
(`.nucleus/secrets-manifest.json` — env-var names + stage + destination, safe to commit)
during planning + generates `scripts/push-secrets.sh`; the **founder supplies each value
out-of-band** at deploy time, piped to the store via **stdin/file, never argv/log**. The
AI never sees, logs, or stores a value (reuses the `cliInvoker`/`invocationLog`
never-log-the-prompt precedent). Rides the blueprint env-var catalog, the
`.env.example`/`.env.local` seams, and the `.gitignore` rules. **Open decisions for the
owner are in §7** (which destinations first → recommend `github-actions` + `env-local`;
script-run vs app-collected → recommend script-only Phase 1; no value cache; etc.).
NEXT: walk §7 decisions with the owner, then build Phase 1 (see §8 deliverables).

The original brief (now answered by the design doc): how do the apps the team BUILDS
handle secrets — API keys, tokens, DB/service credentials — and how does the AI team
help push those values into GitHub Actions secrets / cloud secret stores (Azure Key
Vault, AWS SM, Doppler/SOPS) WITHOUT the AI ever gaining access to the secret values?

</details>

## ★ Tomorrow (on macOS, 2026-06-18) — fix the Erlich page element positions

The Erlich pitch page (`src/renderer/pages/NewRunPage.tsx`) needs a layout/positioning
pass — the element positions are off. After v0.9.34 folded the references uploader into
Erlich's verdict panel, the spacing / ordering / alignment of that page's elements wants
cleanup. Owner flagged 2026-06-17 to do next session from the Mac. Pure UI/CSS — the
relevant classes live in `src/renderer/styles/app.css` (pitch form `.form-grid`/`.field`,
the `.pitch-msg`/Erlich panel card, and the inline styles in `NewRunPage`).

## ★ Next build session — Windows handoff (2026-06-17)

Context: the first full lifecycle build ran end-to-end on macOS (project `social-tracks`,
a Next.js + Prisma/Postgres app) and validated the pipeline. A batch shipped that day
(v0.9.15–v0.9.24 — see the CLAUDE.md status section for the full narrative + git log). The
owner is moving to **Windows** to build the two items below + investigate the bug. NOTE for
the picking-up Claude: a fresh `git pull` + `npm start` on Windows automatically includes the
v0.9.23/v0.9.24 main-process changes (architect/security finding-capture, the right-click
context menu, the `.env` gitignore) — no extra step. Do the **Windows quick-start** first
(git pull → npm install → `npm run rebuild:pty` → npm start; needs VS 2022 Build Tools — see
the "Needs your machine" section).

1. ✅ **DONE (v0.9.26) — Local simulation of databases / files / cache (owner-requested
   2026-06-17).** Built into the blueprints (`src/shared/blueprints.ts`): a new typed
   `LocalServiceSpec` concept (service · how to run it locally · the connection env). A shared
   `LOCAL_DEV_DECISION` (A docker-compose [rec] / B host install / C cloud dev instance) +
   `LOCAL_DEV_SECURITY_RULE` (dev creds in a gitignored `.env.local`, bind to localhost) now ride
   on every data-service blueprint — the `database` overlay AND the DB-baked bases (`fullstack-web`,
   `dashboard`), plus two **new overlays**: `cache` (Redis — TTLs, not-the-source-of-truth, graceful
   degradation) and `storage` (S3-compatible object storage / MinIO local sim — signed URLs,
   content-type/size limits, server-side keys, a `StoredFile` entity). `authentication` gets a
   lighter local rule (dev tenant / test keys, no container). `composeBlueprint` merges + dedups
   `localServices` (Postgres lands once even with the base+overlay). A pure
   `localServicesPlanNote(localServices)` is injected into **Richard's whiteboard/plan prompt**
   (`whiteboardEngine.renderBlueprintForPlan`): it makes "stand up the local data services" an
   **EARLY** task (committed `docker-compose.yml` or documented host install — explicitly NOT the
   final cloud-infra phase), wires each connection env via `.env.example`/`.env.local`, and requires
   a one-shot "verify it runs locally" acceptance criterion (no blocking dev server). The local-dev
   decision + rule also flow into Richard's chat via `buildTemplateBlock`, so he asks the
   run-it-locally question. Overlays surface automatically in the setup UI (`overlaysFor` →
   `NewRunPage` checkboxes; data services lead: database · cache · storage · authentication · email ·
   payments) and through the existing dynamic `OVERLAYS` sanitization (no IPC change). Byte-identical
   for no-data projects (static site / template-less). typecheck + 236 tests green (+5 blueprint
   tests). Ties to #7 (the secrets/`.env` work feeds these local services).

2. ✅ **DONE (v0.9.27) — Local product-testing + feedback → tasks (owner-requested 2026-06-17).**
   **⚠ UPDATE (v0.9.38): the dedicated "Test Bench" room was REMOVED** — the first live rip-it run
   confirmed it duplicated The Punch List (same intake engine; only the prompt framing differed), so the
   owner consolidated onto The Punch List. The genuinely-useful half was KEPT: Richard's plan still ALWAYS
   inserts a "Local product testing" phase before any deploy phase (part b below). Original (v0.9.27):
   Owner chose a **dedicated "Test Bench" page** (over reusing The Punch List / a structured form).
   (a) New **Test Bench** lifecycle room (sidebar, right under The Punch List; `test-bench` page) — a
   terse 1-on-1 with Richard where the owner reports what they found testing the built app, and he
   triages each into a **fix task** (asks for the missing repro/detail, or files via the structured
   `CREATE-TASK :: …` directive the app parses → `appendTaskToPhase`; the app writes the task, not the
   CLI). Built by **generalizing `workRequestEngine` into a channel-driven intake engine** (the Punch
   List path is preserved byte-for-byte): the Test Bench has its **own transcript**
   (`.nucleus/rooms/test-feedback.json`), its own Richard prompt (receiving local-test feedback), and
   its own filed-task attribution + acceptance criterion. New `test-feedback:*` IPC + preload +
   appStore (`testFeedback*` state + load/send/retry, mirroring work-request, incl. the v0.9.25
   chip/retry fix) + `TestBenchPage` (reuses `RoomChat`; gated on an approved plan). New
   `test-feedback` diagnostics surface so The Garage tells the channels apart. (b) **Richard's plan
   prompt now ALWAYS inserts a "Local product testing" phase BEFORE any CI/CD/deploy phase**
   (`whiteboardEngine` ordering rule) — human-test tasks (`setup:true` + a `manualSteps` checklist)
   where the owner runs the app locally and exercises every key flow before anything ships; issues
   come back as fix tasks via the Test Bench. typecheck + 238 tests green (+2 channel-separation
   tests). Ties to #1 (you need the app running locally — its data services — to test it).

3. ✅ **BUG FIXED (v0.9.25) — Whiteboard lettered options not clickable.** Repro-first nailed
   it: fed all 9 of Richard's saved replies from `socialwatch/.nucleus/rooms/architect.json` to
   `parseLetteredOptions` — **every** A/B/C set parsed correctly (3 chips each). The parser was
   never the culprit; the v0.9.0 tightening was a red herring. The real cause was the
   **"last message must be persona" chip gate in `RoomChat.tsx`** colliding with the v0.9.15
   no-rollback-on-error behavior: a room turn is optimistic (the user's message is appended
   immediately, persisted only on a successful reply — `roomEngine.runRoomTurn`), and on a
   timeout/error `sendRoomMessage` **keeps** that user message as the trailing message (kept so
   the Retry button works). With the trailing message now `role === 'user'`, the gate returned
   `[]` and Richard's still-standing A/B/C question **collapsed to plain, un-clickable text** —
   forcing the owner to retype the letter. That's the exact symptom, and it's why the saved
   transcript has **two adjacent user messages** at the hosting (#4 = "halfway") and IaC (#8)
   decisions (`"B) Azure…"` then `"B"`): the chip click timed out, the owner re-sent manually.
   FIX: new pure, unit-tested `chatOptions(messages, {sending, disabled, hasError})` selector
   (`letteredOptions.ts`) — when the last turn errored it falls back to the most recent persona
   message so the chips stay clickable (Retry still re-sends the same answer; a chip re-pick
   sends a different one). Helps all three rooms (Whiteboard / Investor Pitch / Punch List share
   `RoomChat`). 7 new tests; typecheck + 231 tests green.

4. ✅ **DONE (v0.9.28) — planning artifacts now commit on plan approval.** The `whiteboard:approve`
   handler, on approve, calls `commitWorkspaceStep(workspacePath, "Planning complete: N task(s) across
   M phase(s)")` — committing `plan.json`, the task files, `features.md`, and the design-room
   transcripts as a clean "planning complete" checkpoint BEFORE any build code lands (previously they
   sat uncommitted until the first Bullpen step swept them in). Reuses the existing best-effort,
   flag-respecting gitTracker commit (no-ops when git tracking is off / no repo / nothing changed;
   never throws; bot identity). Only on approve (not "send back"); a re-draft + re-approve checkpoints
   the re-planned state. typecheck + 238 tests green.

5. **For the live `social-tracks` project (not a tool change):** Phase 1 has known **untracked
   findings** from before the capture fix shipped — Richard's 8 architecture findings + a couple
   of security MEDIUMs the deep-dive found (`optionalUrlSchema` still accepts `javascript:`/`data:`
   URLs; `env.ts` not `server-only`; tenant-FK boundary is mock-tested, not DB-verified). Either
   feed them to **The Punch List** now, or they'll be caught automatically by **Phase 2's**
   architecture/security reviews (capture is now wired). Also confirm `social-tracks/.gitignore`
   ignores `.env` (its `.gitignore` was seeded before v0.9.24's `.env` rule).

The security + governance backlog (the four-agent "Review first" pass of 2026-06-14
and the governance carry-forward plan) was executed across **v0.7.1–v0.7.6**.
Completed items live in git history, not here. What remains is below, in two groups:
work that needs the owner's machines, and decisions to make together.

> Cross-platform status: the app builds, typechecks, boots, packages, and passes its
> tests on **macOS** (Apple Silicon). Windows + Linux runtime is still unverified —
> see the first section.

## Up next (owner-flagged during the live test, 2026-06-16)

> **All three shipped (v0.9.10–v0.9.13).** #3 was then redesigned into **The Punch List**
> (a Richard chat) in v0.9.13. The live walkthrough then surfaced a fresh batch (logging,
> retry-on-timeout, thinking-vs-timeout — next section), plus the "Needs your machine"
> verification items and the "decide together" backlog below.

1. ✅ **Phase-end reviews auto-fire (no extra click)** — done v0.9.10. The engine now
   computes the NEXT action after each step settles and returns it on the step result
   (`BullpenStepResult.nextActionKind`); the one-step loop (`appStore.startBullpen`)
   auto-continues when that next action is a phase-level stage (end-of-phase security →
   architect → ops → celebrate), so a finished phase wraps up in one advance — pausing only
   before a NEW task's dev. Per-task pausing (one click = one dev→QA→security task) is
   unchanged. Pure-decision contract locked by a test in `bullpenPlan.test.ts`.
2. ✅ **Findings → remediation work** — done v0.9.11 (owner-chosen: auto-create + surface,
   high/critical, QA gaps too). Gilfoyle's security prompts now emit structured
   `FINDING [high|critical]: …` lines (`parseSecurityFindings`); per-task and per-phase
   reviews turn HIGH/CRITICAL findings into **remediation tasks** appended to the current
   phase (owner=developer, fresh budget, tagged `Remediation`), surfaced in the build log
   (`⚠ Remediation: … created task-XXX`). The decision engine picks them up like any todo
   task before the architect gate. **QA gaps:** a task that exhausts its dev↔QA budget now
   spawns ONE fresh remediation task (seeded with its failing criteria + a pointer to
   `qa-review.md`) and is parked `blocked`/superseded, instead of stalling on a human gate.
   **Loop guard:** a remediation task can't spawn further remediation (one level — tagged via
   `isRemediation`; per-phase security runs once since `securityDone` is set). Capped at 5
   fix tasks per review. NOTE: end-of-phase remediation fixes are QA-verified but not
   auto-re-security-reviewed (re-run the manual security pass to confirm) — a bounded
   re-review loop is a possible follow-up.
3. ✅ **Mid-task work injection** — done v0.9.12, then redesigned into **The Punch List** in
   v0.9.13 (owner-chosen). A 1-on-1 **chat with Richard** (sidebar, right under The Bullpen):
   the owner describes a change; Richard — kept terse here (1–2 sentences) — either pushes back /
   asks for detail, or accepts and files a task in the most plausible existing phase via a
   structured `CREATE-TASK :: <phase> :: <title> :: <work>` directive the app parses (the app
   writes the task, not the CLI). Own transcript (`.nucleus/rooms/work-request.json`), distinct
   from the Whiteboard's architect room. The original fire-and-forget "Add a work item" box and
   its `bullpen:inject-task` IPC were removed (replaced). Reuses `appendTaskToPhase` (from #2) +
   `activePhaseOf` as the placement fallback. New `workRequestEngine` + `work-request:*` IPC.

## Up next — surfaced by the live walkthrough (owner-flagged 2026-06-16)

During the first real lifecycle walkthrough on Windows, setting Monica/Richard to high
thinking levels (Richard on **ultrathink**) made their **chat turns time out** — the chat
rooms have a hard **120s** budget (`roomEngine` → `invokeCli timeoutMs: 120_000`), and
ultrathink needs minutes. The failures were invisible after the fact, and a timed-out turn
**loses the user's typed message** (they have to retype + resend). Follow-ups (1–3 from the
timeout; 4 is a separate owner request — git-track all work):

> **All five surfaced items are now shipped** — the timeout triad (1–3) in v0.9.15, git-track all
> work (4) in v0.9.16, and gate New Project on a set-up team (5) in v0.9.17. Each was built + verified
> on macOS (typecheck, tests, clean boot) and adversarially reviewed. **Live-machine checks still owed**
> (can't be seen from a stub): a real timeout landing in the log/Garage panel + Retry re-sending a real
> CLI turn + ultrathink chat fitting the raised budget (triad); per-step commits landing in a real build
> (git-track). The "Needs your machine" + "decide together" sections below are what's left.

1. ✅ **Diagnostic logging (instrument the one choke point)** — done v0.9.15. Every CLI call goes
   through `invokeCli` (`cliInvoker.ts`) — log there and every surface (pitch / rooms /
   whiteboard draft / Bullpen / Punch List) is covered for free. Append a rotated **JSONL**
   log under `userData/logs/`, best-effort (wrapped so it can NEVER break an invocation).
   Per record: timestamp, project id (when scoped), role, CLI name, **sanitized** command +
   args (reuse the arg-injection sanitizing — never secrets/env), `cwd`, the **`timeoutMs`
   budget**, the **thinking level** in effect, `durationMs`, outcome (`ok`/`error`/`timeout`),
   exit code, error text, and a **tail of stdout/stderr (~2KB)**. Do NOT log full prompts
   (length + hash + first line only). Cap size/age. Surface file-first, then a read-only
   "recent invocations / failures" panel in **The Garage** (reuse the existing stats page).
   Complements — does not duplicate — telemetry (aggregate stats) and lessons-memory
   (distilled recurring mistakes); this is the raw event log underneath both. Pair it with a
   **sharper timeout error message** that quotes elapsed time, the limit, and the active
   thinking level (a good error message is "logging the user actually reads").
2. ✅ **Re-submit / retry on timeout (don't make the user retype)** — done v0.9.15. A timed-out or errored room
   turn currently leaves the user's message only in renderer state (not persisted), so after a
   reload it's gone and they retype it. Add a **Retry** affordance in `RoomChat` shown when
   `roomError` is set and the last message is an unanswered `user` turn — clicking re-sends the
   existing last user message (new `retryRoomMessage(roleId)` store action that re-invokes the
   turn on the current `roomConversations[roleId]` WITHOUT appending a new user message). Also
   **preserve the typed draft** on failure (don't clear the textarea until the turn succeeds)
   as a belt-and-suspenders. Applies to all chat surfaces (Investor Pitch, Whiteboard chat, The
   Punch List). The Whiteboard **Draft** + the pitch already have a re-click path; this is for
   the free-text rooms.
3. ✅ **Reconcile thinking levels with the chat timeout (the immediate cause; was "fix B")** — done v0.9.15. The
   thinking level is a single per-role setting applied across all of a role's contexts (chat
   120s / whiteboard draft 300s / Bullpen review 600s); the chat's 120s is the binding
   constraint. Options: raise the room-turn budget (e.g. 120s → 300s, matching the draft) so
   `think hard`/`ultrathink` fit in chat; and/or per-context timeouts so ultra can be reserved
   for the draft/build. Near-term guidance (no code): keep chat personas on **think hard** or
   lower; save **ultrathink for the Bullpen build** (10-min budget). Decide the shape together.
   **Built (decision made):** a per-context budget keyed on the seat's thinking level —
   `roomTimeoutMsForThinking(level, supportsThinkingLevel)` in `src/shared/cli.ts` raises chat
   from the flat 120s to **300s** (matching the draft), and **600s** for `ultrathink` (so the
   deep level fits in chat too) — but only when the CLI actually supports thinking, so a stale
   `ultrathink` on a non-thinking seat doesn't double a hung turn's wait. Whiteboard draft
   (300s) and Bullpen (600s) are unchanged.
4. ✅ **Git-track all work (owner-requested 2026-06-16)** — done v0.9.16. New
   `src/main/services/gitTracker.ts`: **(a)** `project:create` calls `initWorkspaceRepo` →
   `git init -b main` (old-git fallback) + an "Initial project scaffold" commit, and a
   `.gitignore` is seeded into the scaffold (ignores `node_modules`/build output + the two
   high-churn `.nucleus` files, keeps the rest of `.nucleus/` as the audit trail). **(b)**
   `bullpenEngine.runNextStepInner` commits after every actor's step with a structured message
   (`bullpenCommitMessage`, pure + tested — `task-003: dev (attempt 2/5)`, `…: QA PASS`,
   `Security review: Auth`, `Phase complete: Auth`, `…: escalated to human — build paused`).
   Safe-spawn via `runResolvedCommand` (never shell strings); **best-effort & non-blocking**
   (a missing git / hook / 30s-hung commit degrades to a no-op, never breaks a build);
   bot identity via per-commit `-c` flags + `commit.gpgsign=false` + `--no-verify` (never
   touches/inherits the user's global config or signing-key prompts). A `repoState` check acts
   ONLY when the workspace IS the repo root — never inits a nested repo or commits into a parent
   (monorepo/home). Global **settings toggle** `gitTracking` (default ON; Header control). Existing
   repos: skipped at init, the per-step commits proceed. Reviewed by a 4-dimension adversarial
   workflow (5 low findings, all fixed: Windows drive-case path compare, `.git`/`.gitignore` in the
   deletion guard's managed set, honest escalation message, gpg/hook isolation). 197 tests green
   (incl. a real-git integration test + the .gitignore audit-trail E2E). **Owner live-check owed:**
   run a real build and confirm the per-step commits land. NOTE: Codex keeps `--skip-git-repo-check`
   (harmless when a repo exists; still needed for the opt-out / not-yet-a-repo cases).

   <details><summary>Original spec</summary>

   The app does NOT version-control the
   workspace today — there's no `git init` / commit anywhere (Codex even runs with
   `--skip-git-repo-check`, [cli.ts:226](../src/shared/cli.ts), because workspaces aren't git
   repos; `.git` is only referenced as a dir to leave alone). Work is tracked as Markdown +
   `.nucleus/` run records, but there's **no rollback** if an auto-approve CLI overwrites or
   breaks a file. Build real version control:
   - **(a) `git init` at project setup (with Erlich).** When the project is created, initialize
     a repo in the workspace on a local **`main`** branch and make an initial commit ("Initial
     project scaffold"). Seed a sensible `.gitignore` (exclude `node_modules`, build output;
     KEEP the `.nucleus/` task files / reviews — that's the audit trail — but consider ignoring
     the high-churn `telemetry.json` / `bullpen-activity.json`). Likely seam: the project-create
     service (`markdownWorkspace` init / `project:create` handler), after the workspace scaffold.
   - **(b) A commit after EACH Bullpen actor's step.** After every step in `bullpenEngine`
     (`devStep` / `qaStep` / `securityTaskStep` / `securityPhaseStep` / `architectStep` /
     `opsStep` / `celebrateStep`) settles its writes, `git add -A` + commit to `main` with a
     structured message built from the step it already has — e.g. `task-003: dev (attempt 2/5)`,
     `task-003: QA PASS`, `task-003: QA FAIL → back to dev`, `Security review: Auth — 2 high
     findings`, `Architecture review: Auth`, `Docs pass: Auth`, `Phase complete: Auth`. Captures
     whatever the CLI wrote that step, whether or not the CLI committed on its own. This gives a
     granular, revertible history and makes the remediation/rollback loops safe.
   - **Constraints / decisions:** safe-spawn `git` (`spawn('git', [...])`, cwd = workspace —
     NEVER shell strings, per the architecture rules); **best-effort & non-blocking** — a missing
     `git` or a hook failure must never break a Bullpen step (try/catch + log via item 1).
     `git init -b main` (fallback for old git: init then `checkout -b main`). Commits need an
     identity — use per-commit `-c user.name=… -c user.email=…` (a "Nucleus" bot identity) so we
     never touch the user's global config. If the workspace is **already** a git repo (user
     opened an existing project), skip init and commit on the current branch. Once workspaces are
     git repos, revisit whether Codex still needs `--skip-git-repo-check`. Likely a settings
     toggle (default ON, opt-out-able).

   </details>
5. ✅ **Gate New Project on a set-up Default Team (owner-requested 2026-06-16)** — done v0.9.17
   (owner-chosen bar: **full lifecycle chain assigned**, validation encouraged not hard-gated).
   `beginNewProject` (appStore) now checks `isDefaultTeamReady(settings.roles)` (new pure helper in
   `src/shared/settings.ts` — every `defaultChainRoles()` seat has a non-blank CLI); if not ready it
   sets `pendingNewProject` + routes to the **Default Team** page instead of the pitch. The Team page
   shows a banner ("Set up your team before pitching", listing the still-unassigned roles) + a
   **"Continue to New Project →"** CTA, enabled once the chain is assigned (re-calls `beginNewProject`,
   which now falls through to the fresh pitch). `pendingNewProject` clears on continue / project
   create / open. Belt-and-suspenders to the v0.9.7 onboarding (which already seeds all 7 chain roles
   incl. ops for a single-CLI install, so a freshly-onboarded user is never gated — verified). Reviewed
   adversarially (no-trap guarantee confirmed); 4 unit tests for the gate helpers; 201 tests green; clean
   boot. The original spec:

   When the
   user starts a new project but the **Default Team** (global roster) isn't set up, send them to set
   up + **validate** the Default Team FIRST, then bring them on to New Project. Why: project creation
   seeds the project's team from the global roster (`seedRosterWithCli` / `project:create`), so an
   unconfigured roster means a new project lands with **dead seats** — the Erlich pitch and the whole
   lifecycle can't run. Shape:
   - **Guard the action.** `beginNewProject()` (appStore) checks whether the Default Team is set up;
     if not, navigate to the **Default Team** page (`team`) instead of `new-run`, with a clear message
     ("Set up and validate your team's CLIs before pitching a project").
   - **Validate, then continue.** On the Default Team page, the user assigns CLIs and runs validation
     (`validation:validate-all` already exists); once it passes, **auto-continue (or offer a button)
     to New Project** — reuse the `startFreshPitch`/pending-intent pattern so it's not a dead-end.
   - **Decide the "set up" bar:** at minimum the lifecycle-chain roles (`inDefaultChain`: stakeholder,
     projectLead, architect, developer, qa, security, ops) each have a CLI assigned **and validate**;
     or a lighter bar — at least the pitch seat (stakeholder) + the build seats (dev/qa). Confirm
     together.
   - **Relationship to onboarding:** the v0.9.7 first-run onboarding already gates the shell until ≥1
     CLI is set up and seeds the chain roles when exactly one CLI exists. This is the belt-and-suspenders
     for partially-configured rosters (multiple CLIs, removed assignments) and makes the "team → validate
     → pitch" order explicit.

## Needs your machine (Windows / Linux / the real CLIs)

Can't be done or verified from the macOS dev box.

**Windows quick-start (do this first when you switch machines):**
`git pull` → `npm install` → `npm run rebuild:pty` (compiles node-pty for Electron's ABI —
needs **VS 2022 (v17) Build Tools** "Desktop development with C++" + a Windows SDK + Python;
**VS 2026 does NOT work** for node-gyp — see the prerequisite note below) → `npm start`. Then
work the verification items in this section.

> **Windows build prerequisite (resolved 2026-06-15):** node-pty has no win32 prebuild
> for the Electron 33 ABI (v130) — it must compile from source, so Windows dev/build
> machines need **Visual Studio 2022 (v17) Build Tools — "Desktop development with C++"
> incl. a Windows SDK — + Python**. NOTE: **VS 2026 (v18) does NOT work** (node-gyp can't
> use it yet), so VS 2022 must be installed even alongside 2026. `npm run rebuild:pty` now
> drives the compile (`scripts/rebuild-pty.mjs`) inside the VS 2022 dev environment
> (`vcvars`, so the toolset + SDK resolve); the stock `electron-rebuild` silently skipped
> node-pty. Verified: builds → packaged app bundles `conpty.node` → Electron PTY smoke test
> passes (`agy` + role terminals load).

- **Cross-platform runtime verification (owed from v0.7.0).**
  - Role terminals: ✅ the Windows `.cmd` PTY launch path (`terminalManager.buildCliLaunch`
    → `cmd.exe /d /c <shim>`) verified 2026-06-15 — a `buildCliLaunch` unit test plus a live
    ConPTY harness that drove the real `startTerminal` against a temp `.cmd` (launched via
    cmd.exe, ran, streamed output, exit 0). Still owed (a together-walkthrough): the live
    xterm.js render/typing click-through through the renderer.
  - Installers: ✅ `npm run make` (Windows Squirrel) verified 2026-06-15 — builds
    `Nucleus-AI-<ver> Setup.exe` + `.nupkg` + `RELEASES`, app inside bundles a working
    `conpty.node`. Still owed: Linux `make` (deb/rpm) and actually RUNNING an installer.
  - A general Linux boot/run pass.
- **#14 agent instruction pack — confirm each CLI reads its file.** Only `CLAUDE.md` is
  enabled in `AGENT_PACK_TARGETS` (`src/shared/agentPack.ts`). On a real autopilot run,
  confirm the CLI picks up its native file, then flip `enabled: true` for `AGENTS.md` /
  `.cursor/rules/nucleus.mdc` / `.github/copilot-instructions.md` / `GEMINI.md`.
- **CLI invocation specifics (need the installed CLIs).**
  - Confirm the `--model` flag is correct for codex / cursor-agent / agy (best-effort in
    `cli.ts`; only fires when a model is explicitly chosen).
  - ✅ Claude thinking levels wired (v0.9.4): `thinkingVia: 'prompt'` +
    `thinkingPromptKeywords` on the claude preset; `applyThinkingKeyword` (cli.ts) appends
    the mapped keyword (think / think hard / ultrathink) to the prompt in `cliInvoker`,
    byte-identical when unset/'default' or for flag CLIs (Copilot's `--reasoning-effort`).
    Unit + echo-stub integration tested. Owner live-check still owed: confirm a real Claude
    run with a non-default level actually reasons deeper (the keyword effect isn't
    observable from a stub).

## For discussion / decide together

> **Triaged 2026-06-17.** Decisions: blueprint depth → **build `dashboard` first**; UI-only role
> settings → **label not-yet-active**; the other four **deferred** (lessons-memory follow-ups until
> the live-check; "approve custom binary" as a low-probability local risk; the dependency-currency
> lane to its own branch + Windows time; the governance items per the original plan). Markers below.

- **Blueprint depth — incremental content follow-ups** (framework shipped v0.9.0 in
  `src/shared/blueprints.ts`). ✅ **`dashboard` deepened (2026-06-17)** — full RBAC + record-level
  authz, immutable audit trail, bounded/paginated queries, and safe bulk-operation acceptance
  criteria (`DASHBOARD` blueprint + tests). Now **3 of 10** archetypes have depth (static-site,
  fullstack-web, dashboard). Remaining content-only adds: the other **7** archetypes' depth (`saas`,
  `api-service`, `file-workflow`, `realtime`, `mobile-app`, `desktop-app`, `cli-tool`); `saas` +
  `api-service` base blueprints also re-enable the `payments` overlay there (its `appliesTo` was
  trimmed to `fullstack-web`); the `plaid` overlay; and the complexity-tier system. Decide which
  archetype to deepen next.
- **Lessons memory** (`docs/design/lessons-memory.md`). ENGINE built (v0.9.5): new
  `src/shared/lessons.ts` (model + pure fingerprint/tags/ranking), `lessonsStore.ts`
  (userData/lessons.json, recordObservation upsert + 3× elevation), `lessonsInjection.ts`
  (`knownPitfallsBlock`); wired into `bullpenEngine` — 5 capture points (iteration-cap-hit,
  dev-crash, qa-gap, qa-indeterminate, gate-failure) + 5 injection seams (dev/qa/security×2/
  architect), byte-identical when no confirmed lesson matches. Unit-tested (15). SURFACE
  built (v0.9.6): `lessons:list`/`lessons:set-status` IPC + `lessonsHandlers.ts` + preload +
  a read-only **The Ledger** page (`LessonsPage`, sidebar by The Garage) — confirmed/
  candidate/muted counts and per-lesson summary/rule/signal/tags/occurrences with **Mute**/
  Restore (the curation escape hatch). App boot-smoke clean. STILL TO DO: **save-as-recipe**
  + the Templates/Recipes reference loop (§5) — needs a user-recipe store (recipes are static
  today); the **summarizer-on-elevation** one-shot (Decision 2 — store has the hook;
  heuristic rules inject meanwhile); `roomEngine.runRoomTurn` injection. Owner live-check
  owed: a multi-build run to watch a lesson confirm + inject. Phase 2 (MCP) unchanged.
- **"Approve custom binary" flow** (the #9 allowlist alternative). A hard command
  allowlist would break the first-class Custom CLI feature (`cli.ts` `id: 'custom'` —
  a role can point at any local binary by design). Instead: the first time a role points
  at a new/unknown executable, main pops a native confirmation (like the delete dialog)
  and remembers it — gating arbitrary execution without banning custom CLIs. Closes the
  residual "compromised renderer sets `command` to `/evil`" risk. Worth building?
- **Remaining UI-only role settings.** `promptTemplate` is wired into the engines now,
  but `reviewTrigger`, `executionMode`, and per-role `enabled` are still advisory — the
  lifecycle hard-codes them (`settings.ts`). Decide: wire each into execution, or label
  them as not-yet-active in the UI so they don't mislead. (Analysis 2026-06-17:
  `reviewTrigger` + `enabled` are largely REDUNDANT with the per-run cadence knobs
  (`TestingCadence`/`SecurityCadence`/`OpsCadence`) — wiring them is mostly a
  reconciliation/refactor, not new capability. The ONE piece with genuinely new value is
  **`executionMode: 'prompted'`** — a "review the prepared prompt before each CLI run"
  gate in the Bullpen (`bullpenEngine.ts:82` currently hardcodes `autopilot: true`); a
  proper feature (paused run state + approval UI). Cheap alternative: retire
  `reviewTrigger`/`enabled` as live controls so there's one source of truth.)
- **Promote the advisory-board personas to functional roles (owner: "we will for sure
  use them," 2026-06-17).** The 6 flavor-only personas in `personas.ts`
  (`roleId: null`, `flavorOnly: true`) — Gavin Belch, Peter Gregorix, Russ Hanneford,
  Laurie Bramwell, Jack Barkley, Ron LaFlambé — currently only render as cards on the
  Default Team page ("Advisory board · Flavor only"). Pattern to promote any: give the
  persona a `roleId`, add a `ROLE_DEFINITIONS` entry + room/gate prompt, and slot it into
  the lifecycle as an OPTIONAL gate with its own cadence (like Security/Ops). Ranked by
  real value: **Ron LaFlambé → a Legal / license-compliance review gate** (dependency
  license compatibility + ToS + privacy/data-handling — a real blind spot the technical
  chain misses; the strongest candidate); the **investors (Peter/Russ/Laurie) → an
  optional "investor lens"** critique of the pitch/plan (business/market angle); **Gavin →
  a red-team "what would a big competitor do" pass**; **Jack → process/management
  chime-ins**. Keep the parody voice. Decide which to promote first + whether they're
  gates (run a CLI) vs. perspective-only chime-ins.
- **Dependency-currency upgrade lane.** Electron 33 → latest (Electron supports only the
  last 3 majors), Vite 5 (Vitest pulls a nested Vite), declare `@electron/rebuild`
  directly, split main/preload/renderer tsconfigs, add lint/CI/audit scripts. A risky
  major-version bump — its own branch, decide timing.
- **Governance-plan items we deliberately did NOT do** (from the carry-forward plan):
  full governance doc-seeding (rules / decision-log / test-plan / checklists), recipe-
  grade template contracts (version-source URLs / cost notes — high-maintenance, and
  name-clashes with the prompt "recipes"), and a "refresh governance pack" action for
  EXISTING projects (the agent pack is new-projects-only today). Revisit only if a
  concrete need appears.
- **Promote a "Rip it and Ship It" project into the full lifecycle (v2 follow-up to
  v0.9.31).** A rip-it project seats only Stakeholder + Developer, so the Test Bench /
  Punch List (which need Richard) and any review pass are unavailable on it. A "graduate
  this build" action would assign the rest of the chain from the global roster and let
  the user run Monica/Richard/QA/security over the already-built code. The data already
  supports it (it's just a project on disk); needs an entry point + the team backfill.
- **References UX polish (follow-up to v0.9.30).** Uploads are a native multi-select
  picker today; consider drag-and-drop onto the panel (Electron 33 needs
  `webUtils.getPathForFile` in preload) and surfacing the `ReferencesPanel` on the
  Project Detail page (not just setup), so references can be added any time.

## Pipe dream / someday-maybe

- **Remote backend mode (VS Code Remote-SSH style) — owner wants it, big lift
  (2026-06-18).** Run the native UI locally (Windows) while all the privileged work —
  workspace filesystem, the AI CLIs, node-pty terminals, docker, the built apps — runs
  on a separate **Ubuntu server** the owner SSHes into. NOT possible today: the
  renderer ↔ main split talks over **in-process Electron IPC**, not a network protocol,
  so the two halves must be co-located; there's no server component to drop onto the
  remote (the way VS Code installs a headless server over SSH). What makes it *unusually*
  feasible here is that all privileged access already funnels through a few chokepoints —
  filesystem via `resolveWorkspacePath` / the workspace service, CLI exec via the shared
  `cliInvoker`, terminals via `terminalManager` / node-pty. A "Remote (SSH)" backend
  could mount the remote workspace (e.g. sshfs, so the fs layer mostly "just works"),
  route the invoker's spawns through SSH exec, and route PTYs through an SSH shell
  channel. Real project + a security rethink (today's model assumes "main process is
  local and trusted"; a network boundary changes the threat model). **Works TODAY with
  zero code:** run the app natively on the Ubuntu box and remote in (xrdp/VNC), or
  `ssh -X` X11-forward the window to Windows — both run the *whole* app remotely (laggy
  UI) rather than the VS Code local-UI/remote-backend split. Don't block testing on
  this; do the live test on Windows where everything's verified.
