# Security Findings - Nucleus-AI

Review date: 2026-06-19

Reviewer: Agent 2, Senior Security Expert

Scope: Safe local review of the Electron, React, TypeScript repository at `C:\Users\tommy\source\repos\nucleus-ai`. No production code was modified. No external services were attacked. The only network-adjacent security command run was `npm audit`.

All evidence paths below are relative to `C:\Users\tommy\source\repos\nucleus-ai`.

## 1. Executive Summary

Nucleus-AI has several strong security foundations: the renderer is sandboxed with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`; privileged work is routed through typed IPC; the app disables dangerous Electron fuses for packaged builds; workspace file access uses a canonical path resolver with traversal tests; uploaded references and secrets manifests receive meaningful validation; and `npm audit --audit-level=low` reported zero known dependency vulnerabilities.

The most important risks are around local code execution boundaries. The renderer-exposed terminal API can start a full OS shell and stream arbitrary input into it, which means any future renderer script injection becomes local shell execution. Bullpen/autopilot mode also launches AI CLIs with deliberately dangerous bypass flags and no OS-level sandbox, while the README says work is app-bounded to the selected workspace. Terminal sessions are additionally not scoped to the initiating `webContents`, so a compromised or future secondary renderer could enumerate or control existing sessions.

No high-confidence committed secrets were found outside dependencies during local pattern searches. Traditional web auth, CSRF, CORS, and session handling mostly do not apply because this is a local desktop app rather than a hosted web service. The equivalent authorization surface is the renderer-to-main IPC boundary, project registry resolution, workspace path containment, and child process execution policy.

## 2. Threat Model

### Assets

- User workspace files inside selected project folders.
- User files outside workspaces, including home directory documents and configuration files.
- Local credentials available to the OS user, including environment variables, CLI auth tokens, SSH keys, Git credentials, and app-specific config under user profile directories.
- Nucleus project state under `.nucleus`, including roles, tasks, Markdown workflow artifacts, references, and secrets manifests.
- Local diagnostic logs under Electron `userData/logs`.
- Terminal sessions and PTY transcripts.
- Installed third-party AI CLIs and their own configuration, network permissions, and credential stores.

### Trust Boundaries

- Renderer process: treated as untrusted by project guidance and Electron configuration.
- Preload bridge: exposes the closed `window.nucleus` API to the renderer.
- Main process: trusted and privileged; owns filesystem, subprocess, dialogs, PTY, and project registry operations.
- Workspace boundary: app-owned file operations are intended to remain inside registered project paths through `resolveWorkspacePath`.
- Spawned CLI boundary: external AI CLIs run as child processes under the current OS user; current code scopes `cwd` but does not enforce a filesystem sandbox.
- OS shell and PTY boundary: terminal sessions can execute arbitrary shell commands under the current user.
- Native dialogs: used for user confirmation and folder selection.
- Network boundary: the reviewed app code did not expose a server surface, but spawned CLIs and install commands can perform network access.

### Entry Points

- `window.nucleus` IPC API from the renderer, especially project, workspace, references, secrets, terminal, diagnostics, and Bullpen flows.
- Markdown workspace files, uploaded references, project settings, and generated plans.
- AI CLI output and model-generated text rendered in the UI.
- Terminal input, terminal start options, and terminal resize/kill operations.
- Installer command snippets for external CLIs.
- Git and CLI subprocess invocation paths.

### Authentication And Authorization

- There is no application account, session cookie, CSRF token, or web CORS policy surface in the traditional hosted-web sense.
- Authorization is local and capability-based: the renderer can call the preload API; main process handlers validate project IDs and resolve paths through the project registry.
- Native confirmation exists for destructive project deletion, but not for every privileged terminal or autonomous CLI operation.
- Terminal session control currently relies on unguessable session IDs, not on `event.sender` ownership.

### Data Flows

1. Renderer UI calls typed preload API.
2. Preload invokes or sends IPC messages on fixed channel names.
3. Main handlers validate payloads and resolve project IDs to registered workspace paths.
4. Main services read/write Markdown, references, settings, and logs.
5. Main services spawn shells, Git, and third-party AI CLIs using `spawn` or `node-pty`.
6. CLI output and diagnostic summaries flow back to the renderer through IPC events.

### External Integrations

- Local shells: PowerShell/cmd on Windows or `$SHELL`/bash on Unix-like systems.
- AI CLIs: Claude, Codex, Cursor, Antigravity, GitHub Copilot.
- Git executable.
- Native Electron shell/dialog APIs.
- Node package ecosystem through npm.

## 3. Commands And Tools Run

### Repository And Architecture Mapping

- `git status --short`
  - Result: clean working tree at the time checked.
- `rg --files -g '!node_modules' -g '!.git' -g '!out' -g '!dist' -g '!coverage'`
  - Result: enumerated app source, tests, docs, configs, and scripts for review.
- Targeted reads of:
  - `package.json`
  - `forge.config.ts`
  - `index.html`
  - `src/main/index.ts`
  - `src/preload/api.ts`
  - IPC handlers under `src/main/ipc`
  - services under `src/main/services`
  - shared validation modules under `src/shared`

### Security Pattern Searches

- IPC and Electron hardening:
  - `rg -n "ipcMain|ipcRenderer|contextBridge|BrowserWindow|webPreferences|shell\.|openExternal|setWindowOpenHandler|will-navigate|contextIsolation|nodeIntegration|sandbox" src/main src/preload src/renderer forge.config.ts index.html`
  - Result: confirmed sandboxed renderer defaults, typed preload bridge, and navigation/window-open blocking.
- Subprocess and terminal execution:
  - `rg -n "child_process|spawn\(|exec\(|execFile\(|pty|node-pty|shell:|powershell|cmd\.exe|ComSpec|SHELL|dangerously|bypass|skip-permissions|allow-all-tools|force|approve" src package.json forge.config.ts README.md docs`
  - Result: identified terminal PTY shell startup, safe `spawn` usage in several services, and dangerous autopilot flags.
- Filesystem and path traversal:
  - `rg -n "readFile|writeFile|appendFile|mkdir|rm\(|unlink|rename|copyFile|createReadStream|createWriteStream|path\.resolve|path\.join|normalize|relative|resolveWorkspacePath|workspacePath|projectPath" src/main src/shared`
  - Result: confirmed central workspace path containment in `markdownWorkspace.ts` and broad use of project ID to workspace resolution.
- XSS and output encoding:
  - `rg -n "dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function|DOMParser|sanitize|escapeHtml|marked|markdown-it|rehype|remark|iframe|srcdoc|contentEditable" src index.html`
  - Result: no `dangerouslySetInnerHTML`, `eval`, or Markdown HTML renderer found in app source; message rendering uses React text nodes.
- Secrets and sensitive data:
  - `rg --files --hidden -g '!node_modules' -g '!.git' -g '!out' -g '!dist' -g '!coverage' | rg -i "(^|/)(\.env|\.npmrc|\.yarnrc|\.pypirc|id_rsa|id_ed25519|.*\.pem|.*\.key|.*\.p12|.*\.pfx|credentials|secrets?)($|\.|/)"`
  - Result: no matching secret-like filenames found outside excluded directories.
  - `rg -n --hidden -g '!node_modules/**' -g '!.git/**' -g '!out/**' -g '!dist/**' -g '!coverage/**' "(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9_]{36,}|github_pat_[A-Za-z0-9_]{22,}|sk_live_[A-Za-z0-9]{20,}|sk_test_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35}|-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})"`
  - Result: no high-confidence secret values found outside excluded directories.
- Environment, logging, and crypto:
  - `rg -n "process\.env|dotenv|SECRET|TOKEN|PASSWORD|API_KEY|PRIVATE|log|console\.|diagnostic|crypto|random|Math\.random|localStorage|sessionStorage|clipboard" src`
  - Result: identified diagnostic logging of prompt first lines and output tails, secrets validation logic, and use of environment inheritance in child processes.

### Dependency Audit

- `npm audit --audit-level=low`
  - Exit code: 0
  - Output summary: `found 0 vulnerabilities`

## 4. Confirmed Vulnerabilities

### Finding 1: Renderer-Exposed Terminal API Can Start A Full OS Shell And Stream Arbitrary Input

- Severity: High
- Area: Security
- Evidence:
  - `src/preload/api.ts:138-149` exposes `window.nucleus.terminal.start`, `input`, `resize`, and `kill` to the renderer.
  - `src/main/ipc/terminalHandlers.ts:50-72` permits `mode === 'shell'` with `projectId === ''`, starts a shell in `app.getPath('home')`, and bypasses project registry resolution.
  - `src/main/services/terminalManager.ts:64-69` chooses the default shell from `process.env.ComSpec` on Windows or `process.env.SHELL`/`/bin/bash` on Unix-like systems.
  - `src/main/services/terminalManager.ts:145-160` spawns the PTY with the selected `cwd` and an environment copied from `process.env`.
  - `src/main/services/terminalManager.ts:211-218` writes arbitrary renderer-provided terminal data to the PTY by session ID.
- What I checked:
  - Traced the renderer bridge from preload to IPC handlers to `node-pty` session creation and terminal input.
  - Checked whether terminal startup requires project resolution, native confirmation, a user gesture from main, or per-session capability checks.
- Why it matters:
  - The app correctly treats the renderer as untrusted, but this bridge gives renderer JavaScript a path to local shell execution under the current OS user.
  - Current React rendering avoids obvious HTML injection, but if any XSS or renderer compromise is introduced later, impact escalates directly to local command execution with access to user files and credentials.
  - The no-project shell path starts in the user home directory, which increases exposure outside any selected workspace.
- Reproduction or validation method:
  - From a renderer JavaScript context, such as DevTools or a future XSS primitive, the exposed API is sufficient:

```js
const result = await window.nucleus.terminal.start({
  projectId: '',
  roleId: 'developer',
  mode: 'shell',
  cols: 80,
  rows: 24
});
window.nucleus.terminal.input(result.descriptor.id, 'whoami\r');
```

- Recommended fix or improvement:
  - Remove the no-project home-directory shell path from the general renderer API, or gate it behind a native confirmation and an explicit onboarding-only capability.
  - Require a fresh main-process capability token for terminal session creation and input, tied to the initiating `webContents` and intended project.
  - Prefer allow-listed install/login actions over arbitrary shell access where possible.
  - Consider launching external terminals for free-form shell work instead of piping a shell through the renderer.
- Estimated effort: Medium
- Confidence: High

### Finding 2: Terminal Sessions Are Not Scoped To The Initiating Renderer Or Project

- Severity: Medium
- Area: Security
- Evidence:
  - `src/main/ipc/terminalHandlers.ts:114-118` returns `listTerminals(projectId)`, but only checks that `projectId` is a string.
  - `src/main/services/terminalManager.ts:252-257` ignores the `projectId` parameter and returns all active terminal descriptors.
  - `src/main/ipc/terminalHandlers.ts:121-142` forwards `terminalInput`, `terminalResize`, and `terminalKill` requests by `sessionId` without checking `_event.sender`.
  - `src/main/services/terminalManager.ts:211-249` writes, resizes, and kills sessions by global session ID only.
  - `src/main/services/terminalManager.ts:261-279` does track `sender` for cleanup, which shows ownership data is available but not enforced for routine operations.
- What I checked:
  - Traced terminal list, input, resize, kill, and cleanup paths.
  - Checked whether session operations compare the calling `webContents` to the stored session owner.
- Why it matters:
  - In the current single-window design, random session IDs reduce accidental cross-control. However, any future secondary window, compromised renderer, or exposed DevTools context can list, kill, or write to existing sessions.
  - Combined with the shell bridge, this expands the blast radius of renderer compromise from "start a new shell" to "hijack any active privileged shell or AI CLI session."
- Reproduction or validation method:
  - Start a terminal session from the renderer.
  - Call `window.nucleus.terminal.list('<any string>')`.
  - The main service ignores the project ID and returns descriptors for all active sessions.
  - Use a returned descriptor ID with `window.nucleus.terminal.input(id, '...')`; no sender ownership check is performed.
- Recommended fix or improvement:
  - Store and enforce the initiating `event.sender` for every session operation.
  - Filter `listTerminals` by both project/workspace and sender.
  - Pass `event.sender` through `terminalInput`, `terminalResize`, and `terminalKill` handlers and reject mismatches.
  - Add tests for cross-sender and cross-project denial.
- Estimated effort: Small
- Confidence: High

### Finding 3: Bullpen Autopilot Uses Unrestricted CLI Bypass Flags While Documentation Claims App-Level Workspace Enforcement

- Severity: High
- Area: Security
- Evidence:
  - `README.md:95-96` says execution modes "remain bounded to the selected workspace folder, enforced at the app level."
  - `src/shared/cli.ts:103-108` states autopilot is a convenience mode, not a hard filesystem sandbox.
  - `src/shared/cli.ts:197-203` configures Claude autopilot with `--dangerously-skip-permissions`.
  - `src/shared/cli.ts:220-235` configures Codex autopilot with `--dangerously-bypass-approvals-and-sandbox`.
  - `src/shared/cli.ts:250-264` configures Cursor autopilot with `--force`, `--trust`, and `--approve-mcps`.
  - `src/shared/cli.ts:276-291` configures Antigravity autopilot with `--dangerously-skip-permissions`.
  - `src/shared/cli.ts:303-317` configures GitHub Copilot autopilot with `--allow-all-tools`.
  - `src/main/services/bullpenEngine.ts:63-67` notes that CLIs run with their own permissions and are not sandboxed by the app.
  - `src/main/services/bullpenEngine.ts:74-86` always invokes role CLIs with `autopilot: true`.
  - `src/main/services/cliInvoker.ts:181-205` appends preset `autopilotArgs` whenever autopilot is enabled.
- What I checked:
  - Traced Bullpen role invocation into CLI argument construction.
  - Compared implementation comments, README claims, and actual subprocess flags.
  - Checked whether app-level `resolveWorkspacePath` can constrain child CLI filesystem access; it cannot, because the child process runs under the current OS account.
- Why it matters:
  - A malicious prompt, compromised reference file, model/tool bug, or hostile CLI output can cause the third-party CLI to read/write outside the selected workspace, access local credentials, or use the network according to the CLI's own behavior.
  - The README's workspace-enforcement claim can give users a false sense of safety before enabling autonomous modes.
  - This is a major architectural security risk even if the behavior is intentional for productivity.
- Reproduction or validation method:
  - Review `bullpenEngine.invokeRole` and `buildCliInvocation` paths for any role. The resulting argument vector includes the configured dangerous autopilot flags.
  - No local OS-level sandbox, restricted user, container, or child-process filesystem mediation is applied in the reviewed code path.
- Recommended fix or improvement:
  - Align documentation with the actual trust model immediately.
  - Default autonomous modes to the safest available CLI mode, such as workspace-write sandboxing and explicit approvals where the CLI supports it.
  - Require explicit native confirmation for unrestricted autopilot, with clear language that the CLI can access files outside the workspace.
  - Consider running autonomous CLIs in a restricted OS user, container, or platform sandbox.
  - Add tests that assert expected CLI flags for safe and unrestricted modes.
- Estimated effort: Medium to Large
- Confidence: High

## 5. Security Hardening Opportunities

### Opportunity 1: Content Security Policy Allows Inline Scripts And Broad Localhost Connections

- Severity: Medium
- Area: Security
- Evidence:
  - `index.html:5-7` sets CSP with `script-src 'self' 'unsafe-inline'`, `style-src 'self' 'unsafe-inline'`, and `connect-src 'self' ws://localhost:* http://localhost:*`.
  - `src/renderer/components/MessageText.tsx:3-7` and `src/renderer/components/MessageText.tsx:13-23` render Markdown-like text through React nodes rather than raw HTML, which is positive.
- What I checked:
  - Searched for raw HTML sinks such as `dangerouslySetInnerHTML`, `innerHTML`, `eval`, and Markdown HTML renderers.
  - Reviewed the CSP and Electron navigation hardening.
- Why it matters:
  - The app has a powerful IPC bridge, so CSP should be a strong backstop if a future renderer injection bug appears.
  - `unsafe-inline` weakens script injection protection.
  - Broad `localhost` connect permissions allow a compromised renderer to probe or interact with local development/admin services.
- Reproduction or validation method:
  - Inspect the CSP in `index.html`.
  - Confirm that renderer code currently does not require inline script execution from app source.
- Recommended fix or improvement:
  - Remove `unsafe-inline` from `script-src`; use a nonce or hash only if strictly needed.
  - Tighten `connect-src` to exact development origins in dev and to the minimum required policy in packaged builds.
  - Add `object-src 'none'`, `base-uri 'none'`, and `frame-src 'none'` if those capabilities are not required.
  - Consider moving inline style needs into bundled CSS before tightening `style-src`.
- Estimated effort: Small
- Confidence: High

### Opportunity 2: Diagnostics Logs Can Retain Sensitive Prompt Or CLI Output Fragments

- Severity: Medium
- Area: Security
- Evidence:
  - `src/shared/diagnostics.ts:45-50` says full prompts are not logged but allows a capped `promptFirstLine`.
  - `src/shared/diagnostics.ts:57-58` allows an `outputTail` of up to 2 KB.
  - `src/main/services/cliInvoker.ts:89-107` emits diagnostic entries containing command, args, cwd, prompt hash, `promptFirstLine`, error, and `outputTail`.
  - `src/main/services/invocationLog.ts:58-77` appends JSONL diagnostic entries under Electron `userData/logs`.
  - `src/main/ipc/diagnosticsHandlers.ts:6-21` exposes recent invocation diagnostics to any renderer caller without project scoping.
- What I checked:
  - Reviewed diagnostic event construction, persistence, and IPC exposure.
  - Checked whether full prompt values are logged; they are not, which is positive.
- Why it matters:
  - Users often paste sensitive data into prompts or CLIs accidentally. The first prompt line and output tail can still contain secrets, source snippets, file paths, customer data, or tokens printed by tools.
  - A renderer compromise can read recent cross-project diagnostics through the IPC API.
- Reproduction or validation method:
  - Invoke a CLI with a sensitive first prompt line or a command that prints a token-like string near the end of output.
  - Inspect the invocation log JSONL or call the diagnostics IPC API.
- Recommended fix or improvement:
  - Redact known secret patterns from `promptFirstLine`, `outputTail`, errors, args, and cwd before persistence or IPC return.
  - Make output-tail logging opt-in debug behavior, or disable it by default.
  - Scope diagnostics by project and sender where feasible.
  - Add retention controls and a visible "clear diagnostics" action.
- Estimated effort: Small to Medium
- Confidence: High

### Opportunity 3: Installer Guidance Uses Pipe-To-Shell Patterns For External CLI Setup

- Severity: Low
- Area: Security
- Evidence:
  - `src/shared/cliInstall.ts:54-70` includes install commands such as `curl ... | sh`, PowerShell `irm ... | iex`, and `curl ... | bash` for third-party CLI setup.
- What I checked:
  - Reviewed install command strings surfaced by the app for supported CLIs.
  - Did not call any installer URLs or external services.
- Why it matters:
  - Pipe-to-shell install commands are common but increase supply-chain risk. They train users to execute unaudited network-fetched scripts in a tool whose main job is to operate on local workspaces.
  - This risk is especially relevant because terminal access is integrated into the app.
- Reproduction or validation method:
  - Inspect the install command catalog in `src/shared/cliInstall.ts`.
- Recommended fix or improvement:
  - Prefer opening official download pages or package-manager install flows.
  - Display checksums/signature verification instructions where vendors provide them.
  - Add a clear warning before showing or copying pipe-to-shell commands.
  - Avoid automatically executing these commands from the app.
- Estimated effort: Small
- Confidence: High

### Opportunity 4: Privileged IPC Operations Lack Explicit Rate Limits Or Resource Caps

- Severity: Low
- Area: Security
- Evidence:
  - `src/main/ipc/terminalHandlers.ts:37-112` validates terminal start payload shape but does not enforce a maximum number of sessions per sender or project.
  - `src/main/services/terminalManager.ts:115-179` creates sessions and stores them in a global `Map` without a visible cap.
  - `src/main/services/terminalManager.ts:261-279` cleans sessions when a sender is destroyed, which is positive.
- What I checked:
  - Reviewed terminal session lifecycle and cleanup.
  - Checked whether repeated renderer calls are capped by sender, project, or global count.
- Why it matters:
  - A renderer bug or malicious renderer script can repeatedly spawn shells or CLIs until the machine is resource constrained.
  - This is primarily a local denial-of-service hardening concern.
- Reproduction or validation method:
  - From a renderer context, repeatedly call `window.nucleus.terminal.start(...)`; no reviewed code path enforces a maximum count before spawning.
- Recommended fix or improvement:
  - Add per-sender and global terminal session caps.
  - Add cooldowns for repeated failed starts.
  - Surface a clear error to the renderer when limits are reached.
- Estimated effort: Small
- Confidence: Medium

## 6. Dependency And Security-Audit Findings

### npm audit

- Command: `npm audit --audit-level=low`
- Result: exit code 0, `found 0 vulnerabilities`
- Confidence: High for npm's current advisory database result at the time run.

### Dependency Review Notes

- `node_modules` exists locally and was intentionally excluded from most source pattern searches to avoid dependency noise.
- The repository uses Electron, Electron Forge, Vite, React, Zustand, Vitest, and `@homebridge/node-pty-prebuilt-multiarch`.
- Native PTY support is security-sensitive because it connects renderer-driven UI flows to local shell/CLI execution. The dependency audit did not report known vulnerabilities, but the application-level authorization model still needs hardening as described above.

## 7. Prioritized Remediation Plan

1. Reconcile the autopilot trust model.
   - Update documentation immediately to state that third-party CLIs are not app-sandboxed.
   - Add an explicit unrestricted-mode warning and native confirmation.
   - Prefer safer CLI flags by default where available.

2. Harden terminal IPC ownership.
   - Bind terminal sessions to the initiating `webContents`.
   - Enforce sender ownership on list, input, resize, and kill.
   - Filter sessions by project and sender.

3. Reduce renderer-to-shell exposure.
   - Remove or tightly gate the no-project home-directory shell.
   - Use scoped capabilities or explicit user gestures for terminal creation.
   - Add session count caps and tests.

4. Tighten renderer defense in depth.
   - Remove `unsafe-inline` from `script-src`.
   - Narrow `connect-src`, especially in packaged builds.
   - Add missing restrictive CSP directives if compatible.

5. Reduce sensitive diagnostic retention.
   - Redact secret-shaped values before log persistence and renderer return.
   - Make output tails opt-in or project-scoped.
   - Add log retention and clear-log controls.

6. Improve installer safety.
   - Prefer official download/package-manager flows.
   - Show verification instructions or warnings for pipe-to-shell commands.

7. Add regression tests around security boundaries.
   - Terminal sender/project isolation.
   - CLI flag policy for safe versus unrestricted modes.
   - Diagnostic redaction.
   - CSP policy expectations where practical.

