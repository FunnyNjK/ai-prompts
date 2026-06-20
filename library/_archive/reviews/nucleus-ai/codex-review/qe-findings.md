# QE Findings - Nucleus-AI

Agent: Agent 1 - Senior Quality Engineer  
Workspace: `C:\Users\tommy\source\repos\nucleus-ai`  
Review date: 2026-06-19

## 1. Executive summary

The core TypeScript and unit test checks are green after allowing Vite/Vitest subprocesses to run outside the sandbox: `npm run typecheck`, `npm run lint`, `npm test`, coverage, and direct Vite main/preload/renderer builds all passed. The suite currently has 32 test files and 288 passing tests.

The biggest confirmed quality risks are around destructive/export flows and terminal session scoping:

- Single-project export's "outside the workspace" guard is case-sensitive on Windows and can be bypassed by the same path with different casing.
- Factory reset can export into a project folder that is immediately moved to Trash.
- Factory reset batch exports can overwrite an existing export file in the chosen folder without prompting.
- Terminal session listing/control is not scoped to project id or sender ownership, despite accepting a `projectId`.

Coverage is strong in much of `src/shared`, but thin across privileged main-process services and absent for renderer UI workflows. There is also no repository-level CI configuration to enforce typecheck/test/build/package checks on the main branch.

## 2. Commands run and results

| Command | Result | Notes |
| --- | --- | --- |
| `git status --short` | Pass | Clean at the start of review; no output. |
| `rg --files` | Pass | Used to inventory source, tests, config, and docs. |
| `Get-ChildItem -Force codex-review` | Initial fail, later pass | Initially the folder did not exist. It appeared later and was empty before this report was created. |
| `npm run typecheck` | Pass | `tsc --noEmit` completed successfully. |
| `npm run lint` | Pass | Script is also `tsc --noEmit`; completed successfully. |
| `npm test` | Sandbox fail, rerun pass | Initial sandbox failure: Vitest/Vite config load failed with `Error: spawn EPERM`. Rerun outside sandbox passed: 32 test files, 288 tests. |
| `npm test -- --coverage --coverage.reporter=text --coverage.reportsDirectory C:\Users\tommy\AppData\Local\Temp\nucleus-ai-qe-coverage` | Pass | 32 files, 288 tests. Coverage: statements 42.58%, branches 39.29%, functions 45.74%, lines 42.49%. |
| `npx electron-forge package --help` | Pass | This Forge version exposes no output-directory flag for `package`. |
| `npx vite build --config vite.main.config.ts --outDir C:\Users\tommy\AppData\Local\Temp\nucleus-ai-qe-build\main --emptyOutDir true --ssr src/main/index.ts` | Sandbox fail, rerun pass | Initial `spawn EPERM`; rerun passed, emitted `main.js` to temp. |
| `npx vite build --config vite.preload.config.ts --outDir C:\Users\tommy\AppData\Local\Temp\nucleus-ai-qe-build\preload --emptyOutDir true --ssr src/preload/index.ts` | Sandbox fail, rerun pass | Initial `spawn EPERM`; rerun passed, emitted `preload.js` to temp. |
| `npx vite build --config vite.renderer.config.ts --outDir C:\Users\tommy\AppData\Local\Temp\nucleus-ai-qe-build\renderer --emptyOutDir true` | Sandbox fail, rerun pass | Initial `spawn EPERM`; rerun passed. Warning: renderer JS chunk is 634.48 kB, above Vite's 500 kB warning threshold. |
| `rg --files -g ".github/**" ...` | No output | No repository-level GitHub Actions or common CI config found. |
| Read-only Node path checks | Pass | Confirmed Windows case-mismatch bypass for the current `startsWith` workspace-export guard. |

`npm run package` and `npm run make` were not run. The closest package/build script is `electron-forge package`, but `forge.config.ts` force-rebuilds the native PTY module in `node_modules` during `packageAfterPrune`, and Forge's package help showed no output-directory flag. Running it in this review would have mutated more than the allowed markdown report. Direct Vite builds were run to validate compile/bundling without touching repo build output.

## 3. Confirmed defects

### Finding 1: Windows export guard can be bypassed by path casing

- Severity: High
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:301`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:303`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:305`
- What I checked:
  - Reviewed the single-project export handler and validated the path comparison with a read-only Node check using Windows path semantics.
  - The guard resolves both paths and then checks `chosen === ws || chosen.startsWith(ws + path.sep)`.
  - Node validation: workspace `C:\Users\Tommy\Proj`, chosen `c:\users\tommy\proj\export.md`, current guard returned `blocked:false`.
- Why it matters:
  - The handler promises not to save exports inside the project folder because that export may be trashed with the project. On Windows, filesystem paths are case-insensitive, but the string comparison is case-sensitive, so an export inside the workspace can slip through.
- Reproduction steps or validation method:
  - On Windows, create/open a project at a mixed-case path.
  - Export conversations and choose a file path inside that same folder using different drive/folder casing, or reproduce with `path.win32.resolve` as above.
  - The current guard evaluates the path as outside the workspace.
- Recommended fix or improvement:
  - Extract a tested `isPathInsideOrEqual(parent, child)` helper using `path.relative` and Windows-aware case normalization, then reuse it in single export and factory reset.
  - Add tests covering drive-letter casing, folder casing, exact workspace path, nested child, and sibling-prefix paths.
- Estimated effort: Small
- Confidence: High

### Finding 2: Factory reset can export into a project folder that is then trashed

- Severity: High
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:336`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:348`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:366`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:367`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:421`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:423`
- What I checked:
  - Reviewed the factory reset export flow. It lets the user choose any directory, writes selected project exports to that directory, then iterates all registered projects and moves each project folder to Trash when allowed.
  - There is no check that the selected export folder is outside every project workspace scheduled for reset.
- Why it matters:
  - A user can select `ProjectA\exports` as the export destination during factory reset. The export succeeds, then `ProjectA` is moved to Trash, so the "export before reset" safety net does not survive in the intended place.
- Reproduction steps or validation method:
  - Start factory reset with at least one project selected for export.
  - Choose an export folder inside one of the registered project folders.
  - Confirm reset. The export is written under that project folder, then that project folder is moved to Trash.
- Recommended fix or improvement:
  - Reject any factory-reset export directory that is inside or equal to any registered project workspace, using the same case-safe helper recommended in Finding 1.
  - Prefer defaulting the folder picker to Documents or another non-project location.
  - Add unit tests for the extracted path helper and integration-level tests for factory-reset export destination validation.
- Estimated effort: Small to Medium
- Confidence: High

### Finding 3: Factory reset batch export can silently overwrite existing export files

- Severity: Medium
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:349`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:351`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:366`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:367`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\shared\projectExport.ts:48`
- What I checked:
  - Reviewed `uniqueExportFileName` and the factory reset export loop.
  - `usedNames` is initialized as an empty set for the current reset operation, so it only prevents collisions among projects in the same batch. It does not seed from files already present in the chosen directory.
  - The export uses `fs.writeFile`, which overwrites by default.
- Why it matters:
  - A user can choose a folder containing a prior `social-watch-nucleus-export.md`; factory reset will overwrite it without a save dialog or confirmation.
- Reproduction steps or validation method:
  - Put `my-app-nucleus-export.md` in the reset export folder.
  - Factory reset and export a project whose safe export name is `my-app`.
  - Existing file is overwritten by `fs.writeFile`.
- Recommended fix or improvement:
  - Seed `usedNames` with existing directory entries before generating names, or write with `flag: 'wx'` and retry with `-2`, `-3`, etc.
  - Add tests for existing-file collisions, slug collisions, and unwritable-folder behavior.
- Estimated effort: Small
- Confidence: High

### Finding 4: Terminal session list/control is not scoped to project or sender ownership

- Severity: Medium
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:32`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:42`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:179`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:211`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:223`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:239`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:252`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:253`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.ts:257`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\terminalHandlers.ts:115`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\terminalHandlers.ts:117`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\terminalHandlers.ts:121`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\terminalHandlers.ts:139`
- What I checked:
  - Reviewed terminal manager and IPC handlers.
  - `listTerminals(projectId)` explicitly discards `projectId` and returns every live descriptor.
  - Session descriptors include `command` and `cwd`.
  - `terminal:input`, `terminal:resize`, and `terminal:kill` act only on `sessionId`; they do not verify that `event.sender` owns the session, even though the stored session includes `sender`.
  - Existing terminal tests only cover `buildCliLaunch` shim wrapping, not session scoping or ownership.
- Why it matters:
  - The preload exposes `terminal.list(projectId)`, so callers expect project-scoped results. Returning all sessions can leak other project terminal cwd/command data.
  - A renderer that obtains or guesses a session id can write to or kill a PTY it did not open. Session ids are random, so this is not a simple accidental UI path, but it violates the app's stated "renderer untrusted" boundary.
- Reproduction steps or validation method:
  - Start terminals for two projects.
  - Call `terminal.list` with only one project id; the manager returns all live descriptors.
  - Send `terminal.kill` with another live session id; the handler does not check project id or sender.
- Recommended fix or improvement:
  - Store `projectId` in `Session` and filter `listTerminals(projectId)`.
  - Change write/resize/kill APIs to require sender ownership: pass `event.sender` into manager methods and no-op unless it matches `session.sender`.
  - Add tests with fake `WebContents` senders to prove cross-sender and cross-project access is denied.
- Estimated effort: Medium
- Confidence: High

## 4. Test coverage gaps

### Gap 1: Renderer workflows are effectively untested

- Severity: Medium
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\vitest.config.ts:5`
  - `C:\Users\tommy\source\repos\nucleus-ai\vitest.config.ts:12`
  - Test inventory found only one renderer test: `C:\Users\tommy\source\repos\nucleus-ai\src\renderer\lib\letteredOptions.test.ts`.
- What I checked:
  - Reviewed Vitest config and test file inventory.
  - Coverage config deliberately scopes to `src/shared/**/*.ts` and `src/main/services/**/*.ts`; renderer is excluded.
- Why it matters:
  - Critical user flows live in Zustand and React pages/components: onboarding, project creation, export/delete/factory reset, terminal start/restart, Bullpen loop controls, and error/retry states.
  - Current tests will not catch UI regressions like disabled buttons, stale project state, missed loading states, lost error messages, or incorrect destructive-flow prompts.
- Recommended fix or improvement:
  - Add a jsdom/Vitest or Playwright component/integration layer for app store and key pages.
  - Prioritize `appStore`, `ProjectsPage`, `AboutPage` factory reset, `TerminalView`, `RoomChat`, `ReferencesPanel`, `SecretsPage`, and Bullpen start/stop/resume flows.
- Estimated effort: Large
- Confidence: High

### Gap 2: IPC handler logic is largely untested, including destructive/export paths

- Severity: High
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:266`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\projectHandlers.ts:323`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\ipc\terminalHandlers.ts:36`
  - No `src/main/ipc/*.test.ts` files were present in the test inventory.
- What I checked:
  - Inspected IPC handlers and tests.
  - Confirmed the export bugs above live in Electron IPC handler code, while project export unit tests cover only shared markdown/filename helpers.
- Why it matters:
  - IPC handlers are the trust boundary and hold key validation and dialog decisions. Bugs in those handlers bypass otherwise solid shared/service tests.
- Recommended fix or improvement:
  - Extract pure decision helpers from IPC handlers: export destination validation, factory-reset export planning, terminal authorization, project id input validation.
  - Unit-test those helpers without Electron, and add a thin mocked-Electron handler test for the dangerous flows.
- Estimated effort: Medium
- Confidence: High

### Gap 3: Privileged main-process services have very low coverage

- Severity: Medium
- Area: QE
- Evidence:
  - Coverage summary: all files 42.58% statements / 39.29% branches / 42.49% lines.
  - `main/services`: 24.98% statements / 21.98% branches / 25.07% lines.
  - Notable service coverage from the run:
    - `runHistoryStore.ts`: 0% statements.
    - `workspaceValidator.ts`: 0% statements.
    - `secretsManifestStore.ts`: 0% statements.
    - `projectRegistryStore.ts`: 0% statements.
    - `projectTeamStore.ts`: 0% statements.
    - `terminalManager.ts`: 7.29% statements.
    - `ptyRunner.ts`: 2.85% statements.
    - `roomEngine.ts`: 7.85% statements.
    - `bullpenEngine.ts`: 6.68% statements.
    - `markdownWorkspace.ts`: 23.65% statements.
- What I checked:
  - Ran coverage with output directed to temp.
  - Reviewed low-coverage services and adjacent tests.
- Why it matters:
  - These services own file writes, workspace validation, run history, PTY/session behavior, room orchestration, and secrets scaffolding. Regressions here can break user data, recoverability, and app trust boundaries.
- Recommended fix or improvement:
  - Add focused tests around `runHistoryStore` start/append/finish/list/delete, `workspaceValidator` malformed workspaces and secrets checks, `secretsManifestStore` derive/write script paths, `terminalManager` session lifecycle/ownership, and `markdownWorkspace` initialization/readback.
  - Set staged coverage thresholds for `src/main/services` after the first tranche lands.
- Estimated effort: Large
- Confidence: High

### Gap 4: PTY/native packaging path is not automated in this reviewable test layer

- Severity: Medium
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\forge.config.ts:43`
  - `C:\Users\tommy\source\repos\nucleus-ai\forge.config.ts:51`
  - `C:\Users\tommy\source\repos\nucleus-ai\forge.config.ts:56`
  - `C:\Users\tommy\source\repos\nucleus-ai\src\main\services\terminalManager.test.ts:13`
- What I checked:
  - Reviewed Forge native module packaging hook and terminal tests.
  - `terminalManager.test.ts` covers launch command construction only; it does not start a PTY, exercise `node-pty` load failures, or validate packaged `asar.unpacked` contents.
- Why it matters:
  - Terminal-only CLIs and interactive terminals depend on native module packaging, Electron ABI compatibility, ConPTY helpers on Windows, and platform-specific behavior.
- Recommended fix or improvement:
  - Add a CI smoke job per OS that runs a clean `npm run package` and verifies expected native PTY assets exist in the packaged app.
  - Add an optional local/e2e PTY smoke test that opens a shell, receives output, resizes, and kills the session.
- Estimated effort: Medium to Large
- Confidence: High

## 5. CI/release quality risks

### Risk 1: No repository-level CI protects the main branch

- Severity: High
- Area: QE
- Evidence:
  - `rg --files -g ".github/**" -g "azure-pipelines*.yml" -g ".gitlab-ci.yml" ...` produced no CI files.
  - `C:\Users\tommy\source\repos\nucleus-ai\package.json:9`
  - `C:\Users\tommy\source\repos\nucleus-ai\package.json:14`
- What I checked:
  - Searched for GitHub Actions, Azure Pipelines, GitLab CI, CircleCI, Jenkins, and Buildkite configs.
- Why it matters:
  - Typecheck, tests, coverage, build, and packaging can regress without any branch protection signal.
- Recommended fix or improvement:
  - Add GitHub Actions with at least Windows and Ubuntu for `npm ci`, `npm run typecheck`, `npm test`, coverage text/thresholds, and direct Vite builds.
  - Add OS-specific packaging smoke jobs for Windows/macOS/Linux before release tags.
- Estimated effort: Medium
- Confidence: High

### Risk 2: `npm run lint` is only TypeScript, so common UI/React issues are not checked

- Severity: Medium
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\package.json:12`
  - `C:\Users\tommy\source\repos\nucleus-ai\package.json:13`
- What I checked:
  - Reviewed scripts. Both `typecheck` and `lint` run `tsc --noEmit`.
- Why it matters:
  - TypeScript does not catch React hooks dependency mistakes, accessibility issues, no-floating-promises, import-boundary drift, unsafe `any`, or dead test assertions.
- Recommended fix or improvement:
  - Add ESLint with TypeScript, React Hooks, accessibility, and promise rules.
  - Keep `npm run typecheck` separate from `npm run lint` so failures are easier to triage.
- Estimated effort: Medium
- Confidence: High

### Risk 3: Coverage is opt-in and has no thresholds

- Severity: Medium
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\vitest.config.ts:3`
  - `C:\Users\tommy\source\repos\nucleus-ai\vitest.config.ts:10`
  - `C:\Users\tommy\source\repos\nucleus-ai\vitest.config.ts:14`
- What I checked:
  - Reviewed Vitest config and ran coverage.
  - No threshold block is configured.
- Why it matters:
  - A suite can remain green while critical service coverage drops or stays at zero.
- Recommended fix or improvement:
  - Add staged thresholds, initially modest for `src/main/services`, then ratchet.
  - Track renderer coverage once a jsdom/component layer exists.
- Estimated effort: Small to Medium
- Confidence: High

### Risk 4: Full Forge package/make remains easy to skip locally

- Severity: Medium
- Area: QE
- Evidence:
  - `C:\Users\tommy\source\repos\nucleus-ai\package.json:10`
  - `C:\Users\tommy\source\repos\nucleus-ai\package.json:11`
  - `C:\Users\tommy\source\repos\nucleus-ai\forge.config.ts:43`
  - `C:\Users\tommy\source\repos\nucleus-ai\forge.config.ts:51`
  - `C:\Users\tommy\source\repos\nucleus-ai\forge.config.ts:60`
- What I checked:
  - Reviewed package scripts and Forge hook.
  - Ran `npx electron-forge package --help`; no temp/output-directory option was exposed.
- Why it matters:
  - The native-module package hook is a release-critical path that direct Vite builds do not prove. Because it mutates/rebuilds native dependencies, it is also not a great casual local check.
- Recommended fix or improvement:
  - Move full packaging validation into clean CI workspaces.
  - Add a non-mutating package verification script if feasible, or document that `npm run package` should only run from a disposable/clean checkout.
- Estimated effort: Medium
- Confidence: Medium

## 6. Prioritized recommendations

1. Fix export destination safety first.
   - Extract and test a Windows-safe `isInsideOrEqual(parent, child)` helper.
   - Apply it to single export and factory reset.
   - Seed factory-reset export filenames from existing folder contents or use exclusive-create retry.

2. Add pure tests around the fixed destructive/export helpers.
   - Cover Windows drive/folder casing, sibling-prefix paths, project-contained export folders, existing export collisions, and cancellation/no-delete behavior.

3. Scope terminal sessions by project and sender.
   - Store `projectId`, filter terminal lists, and require sender ownership for input/resize/kill.
   - Add fake-sender tests for cross-project and cross-sender denial.

4. Add repository-level CI.
   - Start with Windows and Ubuntu: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, coverage, direct Vite builds.
   - Add packaging smoke in clean OS-specific jobs before release.

5. Build the next coverage tranche around privileged main-process services.
   - Prioritize `runHistoryStore`, `workspaceValidator`, `secretsManifestStore`, `terminalManager`, and export/factory reset helpers.

6. Introduce renderer test coverage.
   - Add jsdom/component tests or Playwright flows for onboarding, project create/open/delete/export, factory reset, terminals, and Bullpen start/stop/resume.

7. Split lint from typecheck.
   - Add ESLint with React Hooks, accessibility, promise, and TypeScript safety rules.
