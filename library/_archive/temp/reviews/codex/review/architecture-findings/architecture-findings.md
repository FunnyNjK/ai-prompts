# Architecture Findings - Agent 3

Review date: 2026-06-19  
Reviewer: Agent 3, Senior Architect  
Workspace: `C:\Users\tommy\source\repos\nucleus-ai`

## 1. Executive summary

Nucleus-AI has a generally strong architectural spine: Electron main owns privileged work, the preload bridge is closed and typed, renderer sandboxing is enabled, workspace file access mostly flows through `resolveWorkspacePath`, and the CLI invocation choke point is centralized in `cliInvoker`. The project has also accumulated meaningful tests around shared decision logic, path safety, CLI invocation, stores, and security-sensitive helpers.

The main architectural risks are now growth and consistency risks rather than a missing foundation. The Bullpen workflow is split between a large renderer store and a large main-process engine, with durable run history updated through separate fire-and-forget IPC calls. Several user-visible controls are stored and rendered but not enforced in the execution path. Some newer renderer surfaces bypass the central Zustand store and reimplement async guards locally; at least one has a concrete stale-response race. Persistence also has a few stores that bypass the shared atomic-write helper despite the repo standardizing on it for Windows reliability.

Validation performed:

- `npm run typecheck` passed.
- `npm test` initially failed in the sandbox with `spawn EPERM` while Vitest loaded config; rerun outside the sandbox passed: 32 test files, 288 tests.

No Critical architecture findings were identified. One High finding is user-trust/security-adjacent: `executionMode: prompted` is exposed as a review-before-run control but Bullpen execution still hardcodes autopilot.

## 2. Current architecture overview

- Electron main process starts the app, registers one IPC handler module per domain, and creates a sandboxed BrowserWindow with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true` in `C:\Users\tommy\source\repos\nucleus-ai\src\main\index.ts:26`.
- The preload exposes a closed `window.nucleus` API, with no generic invoke escape hatch, in `C:\Users\tommy\source\repos\nucleus-ai\src\preload\api.ts:41`.
- IPC channels and the typed `NucleusApi` live in `C:\Users\tommy\source\repos\nucleus-ai\src\shared\ipc.ts:44` and `C:\Users\tommy\source\repos\nucleus-ai\src\shared\ipc.ts:124`.
- Renderer state is primarily held in one Zustand store, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts`, which currently owns navigation, settings mirrors, project state, room transcripts, Bullpen driving state, run history state, CLI detection, and several async workflows.
- Workspace reads/writes are centralized around `resolveWorkspacePath` and `writeMarkdown` in `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\markdownWorkspace.ts:32` and `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\markdownWorkspace.ts:92`.
- CLI execution funnels through `invokeCli`, which resolves commands, applies model/thinking/autopilot arguments, handles arg-vs-stdin prompt delivery, logs diagnostics, and selects spawn vs PTY in `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\cliInvoker.ts:66`.
- Workflow state is Markdown-first for tasks/reviews/handoffs, with `.nucleus` JSON holding app metadata such as rooms, plan approval, telemetry, run history, phase progress, references, and secrets manifests.

## 3. Major risks

### Finding 1: `prompted` execution mode is exposed but Bullpen still runs autopilot

Severity: High  
Area: Architecture

Evidence:

- `ExecutionMode` includes `prompted`, and its description says the app prepares each step and the user reviews before the CLI runs: `C:\Users\tommy\source\repos\nucleus-ai\src\shared\cli.ts:6`, `C:\Users\tommy\source\repos\nucleus-ai\src\shared\cli.ts:14`.
- The role card renders `ReviewTriggerSelector` and `ExecutionModeSelector`: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\RoleConfigCard.tsx:175`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\RoleConfigCard.tsx:269`.
- Bullpen invocation ignores that mode and always passes `autopilot: true`: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:74`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:81`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:85`.
- The mode is only rendered as a prompt variable in the custom prompt block, not used as control flow: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:104`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:111`.
- The repo TODO explicitly notes that `reviewTrigger`, `executionMode`, and per-role `enabled` are still advisory: `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:449`.

What I checked:

- Followed the role settings model from shared types to the UI and into Bullpen execution.
- Checked whether `executionMode` influences `invokeCli` options or Bullpen control flow.

Why it matters:

This is a trust boundary mismatch. A user can choose a mode whose description promises review before execution, but the Bullpen still adds autopilot flags such as dangerous approval bypasses and runs real CLIs in the workspace. That can lead to unexpected file modifications and undermines the app's safety model.

Reproduction / validation method:

1. Configure a role assignment with `executionMode: 'prompted'`.
2. Start a Bullpen run.
3. Observe that `invokeRole` still calls `invokeCli(..., { autopilot: true })`, so preset autopilot flags are included.

Recommended fix or improvement:

Implement one of two explicit paths:

- Full fix: make `prompted` a real Bullpen mode with a paused run state, prompt preview, and user approval before each `invokeCli`.
- Smaller honest fix: remove or disable misleading controls until wired, or label them "not active in Bullpen yet." Consider retiring redundant `reviewTrigger`/`enabled` if per-run cadence controls are the actual source of truth.

Estimated effort: Medium for honest UI cleanup; Large for a full prompted-run architecture.  
Confidence: High.

### Finding 2: Run history writes can race because step append and finish are fire-and-forget IPC calls

Severity: Medium  
Area: Architecture

Evidence:

- The renderer owns the Bullpen loop in `startBullpen`: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1013`.
- Run history is explicitly treated as best-effort: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1037`.
- Each visible step is appended with a fire-and-forget IPC call: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1114`.
- The terminal run status is also finished with a fire-and-forget IPC call: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1170`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1171`.
- `appendStep` and `finishRun` both do read-modify-write on the same run JSON file: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\runHistoryStore.ts:100`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\runHistoryStore.ts:105`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\runHistoryStore.ts:125`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\runHistoryStore.ts:128`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\runHistoryStore.ts:133`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\runHistoryStore.ts:139`.

What I checked:

- Followed the renderer run loop through `run:*` IPC into the run history store.
- Checked whether renderer awaits append/finish ordering or whether the main store serializes writes.

Why it matters:

The final run record can become inaccurate. If `finishRun` reads the file before the last `appendStep` write completes, it can write a completed/escalated/stopped status without the final step. If the append completes after finish using an older `running` record, it can overwrite the terminal status. The task files remain the real checkpoint, but Run History and Resume can mislead the user.

Reproduction / validation method:

- Add a test seam or mock delay in `appendStep`, then call `appendStep` and `finishRun` for the same run without awaiting append. Assert that the final JSON can lose the final status or final step.
- A practical smoke test is to run a very short Bullpen session and inspect `.nucleus/runs/<id>.json`, but the race is timing-sensitive.

Recommended fix or improvement:

- Quick fix: await `appendStep` and `finish` in the renderer loop, at least for the final step and terminal status.
- More robust fix: move run-history recording into a main-process Bullpen coordinator or add a per-run write queue/mutex so read-modify-write operations serialize.

Estimated effort: Small for awaiting calls; Medium for a write queue; Large for a main-owned run coordinator.  
Confidence: High.

### Finding 3: Bullpen workflow ownership is split across a 1,400-line renderer store and a 1,400-line engine

Severity: Medium  
Area: Architecture

Evidence:

- The Bullpen engine comment says it performs one step per call and "the renderer loops until allDone or an escalation": `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:63`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:66`.
- The renderer loop includes run start/finish, stop handling, project-switch aborts, activity polling, step display filtering, run-history append, phase-end auto-advance policy, and final cleanup: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1013`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1066`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1087`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1098`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1111`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1140`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:1167`.
- The largest files are `src\main\services\bullpenEngine.ts` at 1432 measured lines and `src\renderer\state\appStore.ts` at 1421 measured lines from a line-count scan.

What I checked:

- Reviewed the Bullpen execution path, decision logic, run history, telemetry, and renderer state interactions.
- Checked file size and responsibility concentration.

Why it matters:

The renderer is no longer just rendering Bullpen state; it is coordinating durable workflow progress. That increases the chance of races, makes app reload/crash behavior harder to reason about, and forces the UI store to understand domain policy such as phase-end auto-advance. It also makes tests skew toward pure helpers while the actual orchestration path is harder to cover.

Reproduction / validation method:

- Code inspection shows orchestration duties split between `appStore.startBullpen` and `bullpenEngine.runNextStep`.
- To validate operational impact, run a Bullpen step, reload/close the renderer during a long CLI invocation, and inspect `.nucleus/current-run.json`, `.nucleus/runs/*.json`, `.nucleus/bullpen-activity.json`, and task statuses.

Recommended fix or improvement:

Introduce a main-process run coordinator that owns the run loop, run-history writes, stop/resume state, and progress events. Keep `bullpenEngine` as a step executor or split it further into prompt builders, gate policy, task mutation, remediation, and telemetry modules. The renderer should subscribe to progress and issue commands such as start/stop/resume rather than driving the workflow loop.

Estimated effort: Large.  
Confidence: High.

## 4. Refactoring opportunities

### Finding 4: Renderer data access is split between Zustand and direct `window.nucleus` calls, with a concrete stale-response race in references

Severity: Medium  
Area: Architecture

Evidence:

- README describes Zustand as the renderer state layer: `C:\Users\tommy\source\repos\nucleus-ai\README.md:32`, `C:\Users\tommy\source\repos\nucleus-ai\README.md:73`.
- The global store uses explicit stale-response guards such as revisions/tokens: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:255`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\state\appStore.ts:259`.
- `ReferencesPanel` intentionally talks directly to `window.nucleus.references`: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:31`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:35`.
- `ReferencesPanel` sets `loadedFor.current = projectId` but does not check it before applying async results: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:45`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:58`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:62`.
- The same component directly mutates reference state after add/note/remove: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:74`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:95`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\ReferencesPanel.tsx:104`.
- Other direct bridge surfaces include Secrets, Lessons, Terminal, and folder picking: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\pages\SecretsPage.tsx:20`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\pages\LessonsPage.tsx:36`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\components\TerminalView.tsx:99`, `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\pages\NewRunPage.tsx:152`.

What I checked:

- Searched renderer code for `window.nucleus` outside `appStore`.
- Reviewed the local async guard patterns in `ReferencesPanel` and `SecretsPage`.

Why it matters:

The store has accumulated hard-won stale-response guards because project switching and long IPC calls are common. Direct bridge calls make every component re-learn those rules. In `ReferencesPanel`, a slow `references.list(projectA)` can complete after the component is showing `projectB` and overwrite the panel with project A data.

Reproduction / validation method:

1. Mock `window.nucleus.references.list` so project A resolves after project B.
2. Render `ReferencesPanel projectId="A"`, immediately rerender with `projectId="B"`.
3. Observe the late A response calling `syncDrafts` without checking `loadedFor.current`.

Recommended fix or improvement:

- Add request-token guards to `ReferencesPanel` immediately.
- Prefer a small `useProjectReferences(projectId)` hook or store slice that centralizes load/add/note/remove and stale guards.
- Keep component-direct bridge calls only for truly local, non-project-scoped interactions such as a native picker, and document that convention.

Estimated effort: Small for the references race; Medium to rationalize renderer data access patterns.  
Confidence: High for the references race; Medium for broader impact.

### Finding 5: Some persistent JSON stores bypass the shared atomic-write helper

Severity: Medium  
Area: Architecture

Evidence:

- `atomicWrite.ts` documents a Windows EPERM/EEXIST fallback and says routing stores through the helper propagates that fix: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\atomicWrite.ts:4`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\atomicWrite.ts:10`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\atomicWrite.ts:15`.
- `settingsStore.save` still hand-rolls temp-write then rename without the fallback: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\settingsStore.ts:249`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\settingsStore.ts:253`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\settingsStore.ts:255`.
- `roomEngine.writeRoomLog` hand-rolls temp-write then rename: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\roomEngine.ts:81`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\roomEngine.ts:89`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\roomEngine.ts:94`.
- `workRequestEngine.writeIntakeLog` hand-rolls temp-write then rename: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\workRequestEngine.ts:181`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\workRequestEngine.ts:189`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\workRequestEngine.ts:190`.

What I checked:

- Searched main process code for `fs.writeFile`, `fs.rename`, `writeJsonAtomic`, and `writeFileAtomic`.
- Compared stores against the helper's stated reliability contract.

Why it matters:

Settings and transcripts are user-visible durability surfaces. On Windows, antivirus/indexer/cloud-sync locks can make rename fail transiently. The helper exists specifically to carry a fallback for that case, but these stores do not use it.

Reproduction / validation method:

- Unit-test `settingsStore.save`, `writeRoomLog`, and `writeIntakeLog` with `fs.rename` mocked to throw `EPERM` and assert persistence still succeeds. Today these paths would reject, unlike `writeFileAtomic`.

Recommended fix or improvement:

Route settings, room logs, and intake logs through `writeJsonAtomic`. Consider a single `writeWorkspaceJson(workspacePath, relPath, value)` helper so workspace JSON metadata follows the same path-safety and atomic-write rules.

Estimated effort: Small.  
Confidence: High.

### Finding 6: Final security and Ops seams do not share the same structured context as the rest of the lifecycle

Severity: Medium  
Area: Architecture

Evidence:

- TODO notes the one-shot `securityPrompt` finding-format gap and missing `references`/`secrets` in `opsStep`: `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:21`, `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:23`.
- The one-shot `securityPrompt` asks for findings in prose but does not append the machine-readable `SECURITY_FINDING_FORMAT`: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:468`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:475`.
- The structured finding format exists nearby for task/phase security reviews: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:480`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:485`.
- `opsStep` builds the Ops prompt with custom role block and pitfalls only; it does not append references or the secrets manifest block like dev/QA paths do: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:1393`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:1397`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\bullpenEngine.ts:1399`.

What I checked:

- Compared security prompt builders and the Ops step builder.
- Cross-checked repo TODO/design notes against current implementation.

Why it matters:

The lifecycle has moved toward machine-readable review outputs that can create remediation work. A separate final security path remaining advisory creates two security contracts. Ops documentation also asks the role to reconcile env/secrets, but the prompt path does not give it the same explicit references/secrets blocks as other roles.

Reproduction / validation method:

- Run `runBullpenSecurity` and inspect the prompt/output path: findings are returned as log text but are not parsed into remediation tasks.
- Add prompt composition tests/goldens to prove which seams receive references, secrets, and finding contracts.

Recommended fix or improvement:

- Append `SECURITY_FINDING_FORMAT` to `securityPrompt` or explicitly retire/separate the one-shot security route from remediation.
- Add `referencesPromptBlock` and `secretsManifestPromptBlock` to `opsStep` if Ops is expected to produce complete setup/runbook docs.
- Add small prompt-composition tests for final security and Ops.

Estimated effort: Small to Medium.  
Confidence: Medium because I validated composition statically but did not run live CLI prompts.

### Finding 7: Project identity and metadata are split across registry and workspace JSON

Severity: Low  
Area: Architecture

Evidence:

- `ProjectInfo` is recorded in `.nucleus/current-run.json` and includes `projectName`, `workspacePath`, `templateId`, overlays, git tracking, and rip-it state: `C:\Users\tommy\source\repos\nucleus-ai\src\shared\project.ts:29`, `C:\Users\tommy\source\repos\nucleus-ai\src\shared\project.ts:30`, `C:\Users\tommy\source\repos\nucleus-ai\src\shared\project.ts:41`.
- `ProjectRegistryEntry` in app-level `userData/projects.json` also stores `id`, `name`, `workspacePath`, and timestamps: `C:\Users\tommy\source\repos\nucleus-ai\src\shared\project.ts:51`, `C:\Users\tommy\source\repos\nucleus-ai\src\shared\project.ts:56`, `C:\Users\tommy\source\repos\nucleus-ai\src\shared\project.ts:59`.
- The registry store is documented as the app-level index, while per-project detail lives in the workspace: `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\projectRegistryStore.ts:7`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\projectRegistryStore.ts:10`.
- `project:open` falls back to registry values if workspace project info is missing: `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:201`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:203`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:210`.
- `run:start` uses the registry name for run records: `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\runHandlers.ts:31`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\runHandlers.ts:47`, `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\runHandlers.ts:59`.

What I checked:

- Followed project creation/opening, registry storage, workspace metadata reads, and run record creation.

Why it matters:

This is not currently an app-breaking bug, but it is a drift hazard as more project metadata lands. Different services can read the registry name, workspace name, or fallback values. If a future rename/import/repair feature updates only one side, rooms, runs, exports, and UI can disagree about what project is active.

Reproduction / validation method:

- Hand-edit `.nucleus/current-run.json` project name or remove the file, then open the project and start a run. Compare Project Detail, Run History, exported conversations, and room prompt variables.

Recommended fix or improvement:

Define explicit ownership:

- Registry owns project id, absolute workspace path, last-opened ordering, and display name.
- Workspace owns project shape metadata such as template, overlays, git tracking, and rip-it.
- On open, reconcile and repair mismatches intentionally, logging a workspace-health warning when workspace metadata is missing or stale.

Estimated effort: Medium.  
Confidence: Medium.

### Finding 8: Cross-platform release confidence still depends on manual verification

Severity: Medium  
Area: Architecture

Evidence:

- There is no repository-level `.github` directory in the workspace scan.
- Package scripts provide typecheck, tests, package, make, icons, and PTY rebuild but no CI/audit orchestration: `C:\Users\tommy\source\repos\nucleus-ai\package.json:14`.
- TODO lists owed live verification for xterm renderer typing, Linux `make`, running an installer, and Linux boot/run: `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:367`, `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:387`, `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:391`, `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:395`.
- TODO also tracks dependency-currency and build-system hardening as a future lane: `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:473`, `C:\Users\tommy\source\repos\nucleus-ai\docs\TODO.md:475`.

What I checked:

- Repo file list outside `node_modules`, package scripts, docs/TODO, and local validation commands.

Why it matters:

This app has native dependencies, Electron packaging, PTY behavior, Windows-specific node-gyp constraints, and platform-specific makers. Manual verification is workable during rapid iteration, but regressions in packaging, native module rebuilds, and OS-specific terminal behavior are likely unless at least smoke checks run consistently.

Reproduction / validation method:

- Current validation can pass locally (`typecheck`, `test`) without exercising Forge packaging, installer launch, or terminal rendering.

Recommended fix or improvement:

Add a CI/release lane in phases:

1. Fast PR lane: `npm ci`, `npm run typecheck`, `npm test`.
2. Packaging smoke lane per OS where available: `npm run package`, verify the app starts or at least native modules are present.
3. Scheduled dependency/audit lane for Electron/Vite/native-module churn.

Estimated effort: Medium.  
Confidence: High.

## 5. Quick wins

1. Await or serialize run-history writes.
   - Start by awaiting `run.appendStep` and `run.finish` in `appStore.startBullpen`.
   - Add a regression test around `runHistoryStore` ordering or an IPC-level fake.

2. Make visible role controls honest.
   - Either hide/disable `ExecutionModeSelector` for Bullpen until prompted mode exists, or show explicit "not active in Bullpen yet" copy.
   - Remove or label `reviewTrigger` and role `enabled` if per-run cadence is the real control.

3. Route remaining JSON stores through `writeJsonAtomic`.
   - Replace hand-rolled writes in `settingsStore`, `roomEngine`, and `workRequestEngine`.
   - Add EPERM/EEXIST fallback tests for those paths.

4. Fix `ReferencesPanel` stale-response guard.
   - Check `loadedFor.current === projectId` before `syncDrafts`.
   - Add a component/unit test with out-of-order mocked responses.

5. Add prompt-composition tests for final security and Ops.
   - Assert final security gets the intended finding contract, or document it as advisory.
   - Assert Ops receives the references/secrets context it needs for setup docs.

## 6. Larger refactor proposals

1. Main-owned Bullpen run coordinator.
   - Main should own start/stop/resume, the run loop, run-history writes, and progress events.
   - Renderer should subscribe to updates and render state.
   - This would remove the highest-risk renderer/main split and make run records transactional.

2. Split `bullpenEngine.ts` by responsibility.
   - Suggested seams: prompt builders, task repository, phase progress/gate policy, remediation task creation, telemetry/activity, and step executor.
   - Keep `decideNextAction` in shared pure logic.

3. Modularize renderer state by domain.
   - Keep a small app shell/navigation store.
   - Move projects, rooms, Bullpen, settings, references, secrets, and lessons into focused slices or hooks.
   - Establish one convention for project-scoped async guards.

4. Define a project metadata ownership model.
   - Formalize what belongs in app registry vs workspace metadata.
   - Add repair/health behavior for mismatches before adding rename/import/remote-backend features.

5. Add platform release automation.
   - At minimum, run typecheck/tests on each PR.
   - Add package smoke tests for the native PTY dependency and platform makers when runners are available.

## 7. Suggested sequencing / roadmap

Phase 1 - Reliability quick wins:

1. Await or queue run-history writes.
2. Convert remaining JSON writes to `writeJsonAtomic`.
3. Fix `ReferencesPanel` stale guards.
4. Add prompt-composition tests for final security/Ops.

Phase 2 - User-trust cleanup:

1. Decide whether `executionMode`, `reviewTrigger`, and per-role `enabled` are real controls.
2. Either wire `prompted` mode into Bullpen or remove/label the inactive controls.
3. Add tests that prove selected execution mode affects `invokeCli` options.

Phase 3 - Workflow architecture:

1. Extract a main-process Bullpen coordinator.
2. Move run history and progress events under that coordinator.
3. Split `bullpenEngine.ts` into focused modules as behavior stabilizes.

Phase 4 - Release hardening:

1. Add CI for typecheck/tests.
2. Add package/native-module smoke checks.
3. Track Electron/Vite/native dependency upgrades on a dedicated branch with Windows/Linux validation.
