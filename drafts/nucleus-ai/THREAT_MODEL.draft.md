> ## ⚠️ DRAFT — review before adopting
>
> Generated against **nucleus-ai** at its current state (CLAUDE.md says v0.9.25+, README milestones 1–10 done; this repo was read on the date of generation, **not** a tagged release). Every claim below cites `file:line` so the owner can verify it against the code — **do that before trusting any of it**. Where a statement is an inference rather than something proven in code, it is marked _(inferred)_.
>
> This model deliberately **adapts the library template for a local, single-user Electron desktop app**. Web-service sections (auth providers, CORS, webhooks, public/protected routes) are struck as **N/A** with a one-line reason. The threats that matter here are the *process and IPC trust boundaries*, not network ones.
>
> A prior review, `nucleus-ai/codex-review/security-findings.md` (dated 2026-06-19), was used as a cross-check. **Several of its findings are already fixed in the current tree** — noted inline below. Treat that doc as partially stale.

# Threat Model — Nucleus-AI

> A structured pass over what could go wrong, who could cause it, and what stops them. Nucleus-AI handles **Secret-class data indirectly** (it drives AI CLIs that hold the user's cloud/AI credentials and can touch any file the OS user can), so it warrants a model even though it stores no secrets itself.

## Document metadata

| Field | Value |
|---|---|
| Owner | `<architect / security reviewer — unassigned>` |
| Status | **Draft** |
| Last updated | `<DATE OF GENERATION>` |
| Source architecture | `nucleus-ai/CLAUDE.md`, `nucleus-ai/README.md`, `src/` tree |
| Cross-checked against | `codex-review/security-findings.md` (2026-06-19, partially stale) |

---

## 1. Scope

**In scope.** The Nucleus-AI Electron desktop app itself: its renderer → preload → main trust split, the typed IPC surface, the CLI invoker choke-point, the PTY/terminal subsystem, the workspace path guard, the project-deletion guard, settings/env sanitization, the secret-redaction and names-only secrets manifest, and the **boundary to the AI CLIs the app spawns** (Claude, Codex, Cursor, Antigravity, Copilot) — including those CLIs running in autopilot with dangerous bypass flags and **no OS sandbox**.

**Explicitly out of scope.**
- The security of the AI CLIs themselves, their auth token stores, and what their models choose to do. Nucleus configures and launches them; it cannot police their behavior once running (see §3 boundary E and §5).
- The security of the *apps the team builds* inside a workspace (that is the built product's own concern; Nucleus only seeds `.gitignore` and a names-only secrets manifest to help).
- Supply chain of npm dependencies (`npm audit` reported 0 at last review per `codex-review/security-findings.md:118-120`; not re-verified here).
- Physical access / full local-account compromise. This is a **single-user local app**: an attacker who is already the OS user has already won. The model assumes the OS user is the legitimate owner and asks "what can a *malicious input* (a prompt, a reference file, hostile CLI output, a future renderer XSS) reach from where it lands?"

**N/A for this app (struck web-service sections):**
- **Authentication providers / login / sessions** — N/A. No app account, no server, no session. `codex-review/security-findings.md:52-56` confirms. The "auth surface" equivalent is the renderer→main IPC boundary (§3 boundary B).
- **CORS** — N/A. No HTTP server is exposed by the app.
- **Webhooks / inbound callbacks** — N/A. No listener.
- **Public vs. protected routes** — N/A. There is a CSP and navigation lockdown instead (§4, `index.html:5-8`, `src/main/index.ts:81-92`).

---

## 2. Assets

| Asset | Description | Sensitivity | Owner |
|---|---|---|---|
| AI CLI credentials | The OS user's Claude/Codex/Cursor/Antigravity/Copilot auth tokens. Nucleus never reads them, but it launches the CLIs that hold them. | **Secret** | OS user |
| Local files outside the workspace | Home-dir docs, SSH keys, git creds, other repos — reachable by an autopilot CLI (no FS sandbox) and by the onboarding home-dir shell. | **Secret / Personal** | OS user |
| Workspace files | The project the team builds, under a user-picked folder. | Internal / Personal | OS user |
| `.nucleus/` project state | Plan, team, room transcripts, run history, escalations, marker. App metadata; transcripts can contain founder ideas. | Internal | App |
| Names-only secrets manifest | `.nucleus/secrets-manifest.json` — env-var **names** + metadata, never values (`src/shared/secrets.ts:1-12`). Committable by design. | Internal | App |
| Diagnostic invocation log | `userData/logs/invocations.jsonl` — sanitized CLI-call records (no full prompts; secret-shaped tokens redacted). | Internal | App |
| App settings | `settings.json` in userData: role→CLI assignments incl. per-role `env`. | Internal | App |
| The renderer's IPC capability | `window.nucleus` — the only privileged thing the (untrusted) renderer can reach. | **Secret** (it is the keys to the main process) | App |

---

## 3. Trust boundaries and data flow

This is a desktop app, so the boundaries are **process privilege levels and the spawned-subprocess edge**, not network hops. The renderer is sandboxed and treated as untrusted; the main process holds full OS privilege; the spawned CLIs run as the OS user with no sandbox.

```mermaid
flowchart LR
    subgraph Renderer["Renderer — sandboxed, UNTRUSTED"]
      UI[React UI<br/>contextIsolation:true<br/>nodeIntegration:false<br/>sandbox:true]
    end
    subgraph Preload["Preload — contextBridge"]
      Bridge[window.nucleus<br/>closed typed surface<br/>no generic invoke]
    end
    subgraph Main["Main process — FULL OS PRIVILEGE"]
      IPC[validated ipcMain handlers]
      Guard[resolveWorkspacePath<br/>deletion guard<br/>env sanitizer]
      Invoker[cliInvoker — the choke point]
      PTY[terminalManager / ptyRunner]
    end
    subgraph Spawned["Spawned AI CLIs / shell — OS user, NO SANDBOX"]
      CLI[claude / codex / cursor / agy / copilot<br/>autopilot bypass flags]
      Shell[node-pty shell / role terminal]
    end
    Creds[(OS creds, SSH keys,<br/>any local file)]

    UI -->|"B: IPC call (untrusted args)"| Bridge
    Bridge -->|"contextBridge"| IPC
    IPC --> Guard
    Guard --> Invoker
    Invoker -->|"D: spawn(file,args)<br/>prompt via stdin/argv"| CLI
    IPC --> PTY
    PTY -->|"keystrokes"| Shell
    CLI -.->|"E: reads/writes anything"| Creds
    Shell -.->|"E"| Creds
    CLI -->|"untrusted stdout: verdicts, findings"| Invoker
```

| Boundary | Crosses | What flows | Trust change |
|---|---|---|---|
| **A. Network → renderer** | Internet → BrowserWindow | (none at runtime — local files; CSP `default-src 'self'`, dev connects to `ws://localhost:*`) | N/A — no remote content loaded. `index.html:5-8`, `src/main/index.ts:81-92` deny new windows + off-origin nav. |
| **B. Renderer → preload → main (the real auth surface)** | Untrusted renderer → privileged main | Project ids, role ids, terminal start opts, settings, secret entries, chat messages — all **renderer-controlled** | Untrusted → fully trusted. Mediated by the **closed** `window.nucleus` surface (`src/preload/api.ts:46-232`, no generic invoke) and per-handler validation. |
| **C. Main → filesystem** | Main → disk | Workspace reads/writes, deletion, exports | App file access is **path-guarded** to the workspace (`resolveWorkspacePath`, `markdownWorkspace.ts:32-46`); destructive deletes pass the guard (`projectDeletion.ts`). |
| **D. Main → spawned CLI (the choke point)** | Main → child process | The prompt (stdin or argv), fixed trusted flags, autopilot bypass flags, assignment `env`, cwd=workspace | Trusted → **runs as OS user, unsandboxed**. Single funnel: `cliInvoker.ts:67` `invokeCli`. |
| **E. Spawned CLI → OS / files / network (the soft boundary)** | Child process → everything the OS user can touch | Arbitrary file I/O, network, credential access — governed by the CLI, **not** by Nucleus | **No boundary in practice.** cwd is set to the workspace but that is *not a sandbox* (`cli.ts:14-19,105-108`; README:96-98). |
| **F. CLI stdout → main (the verdict-trust edge)** | Untrusted model output → app control flow | `VERDICT: PASS/FAIL`, `FINDING [sev]:` lines, `CREATE-TASK ::`, `NUCLEUS_OK` sentinel | Untrusted → drives gate decisions, remediation-task creation, task-done marking (`bullpenPlan.ts`, `bullpenEngine.ts`). Parsed, never `eval`'d, but **believed**. |

---

## 4. STRIDE analysis

Walked over the six boundaries that carry real risk for this app: **B** (IPC), **C** (path guard / deletion), **D** (CLI choke point), the **PTY ownership model**, **E** (unsandboxed agent), and **F** (verdict trust). Likelihood/impact are for the **owner's private single-user build**; a multi-window or shared-machine future raises several of them.

### Spoofing — pretending to be someone you are not

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| A second window / DevTools / future renderer drives a PTY session it didn't open | Terminal subsystem (boundary B + PTY) | Low | High | **Ownership enforced**: every control verb checks `session.sender === sender` via `ownedSession()` (`terminalManager.ts:219-222,224-268`); `listTerminals` filters by sender + project (`terminalManager.ts:271-275`); handlers pass `event.sender` through (`terminalHandlers.ts:106-147`). **Note:** this *fixes* `codex-review` Finding 2 (`security-findings.md:163-190`), which is now **stale**. | dev |
| Renderer forges a CLI identity / impersonates a role to run an arbitrary binary | IPC + invoker (B→D) | Low | Med | Renderer never supplies the executable path — main resolves the CLI from the **trusted on-disk team**, not the renderer claim (`terminalHandlers.ts:96-104`, `cliInvoker.ts:131-182`). Renderer only names a `roleId`/`projectId`. | dev |
| No process integrity between main and a spoofed preload | Preload bridge (B) | Low | Med | Fuses lock load to ASAR + integrity validation (`forge.config.ts:113-121`: `OnlyLoadAppFromAsar`, `EnableEmbeddedAsarIntegrityValidation`); `RunAsNode` off. | dev |

### Tampering — modifying data or code without authorization

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| Renderer supplies a `../`-style path to read/write/delete outside the workspace | Path guard (C) | Med | High | `resolveWorkspacePath` rejects `..`, `..${sep}…`, and absolute escapes, separator-aware for cross-platform (`markdownWorkspace.ts:32-46`); markdown writes also asserted `.md` (`markdownWorkspace.ts:77-101`). Workspace path itself is re-resolved from the **registry by id**, never trusted from the renderer (`terminalHandlers.ts:78-81`, all project handlers per agent map). | dev |
| Renderer smuggles a process-hijacking env var (`NODE_OPTIONS`, `LD_PRELOAD`, `DYLD_*`, `PATH`) into a CLI assignment to inject code at spawn | Settings → invoker (B→D) | Med | High | `sanitizeEnv` strips an exact blocklist **and** suffix patterns `/path$/`, `/preload$/`, `/_options$/`, case-insensitive, on persist (`settingsStore.ts:67-106`). Inherited `process.env` is intentionally untouched (only renderer *overrides* filtered). | dev |
| Hand-edited `current-run.json` / manifest smuggles bad overlay ids or value-shaped secret fields | Markdown workspace / secrets | Low | Med | Re-validated **on read**: overlays filtered to known catalog (`markdownWorkspace.ts:526-531`); secret entries re-sanitized, value-shaped fields dropped (`secrets.ts:225-282`, run on read + write). | dev |
| Untrusted CLI **argv injection** through a Windows `.cmd`/`.bat` shim (BatBadBut / CVE-2024-24576) | Invoker (D) | Low | High | Prompt goes on **stdin** by default (argv stays fixed/trusted). For arg-delivery CLIs (copilot, agy) the invoker resolves to a **native `.exe` only** and **refuses** a shim-only install rather than build an injectable line (`cliInvoker.ts:144-168`, `cliValidator.ts:137-178`). The `.cmd` cmd.exe path only ever quotes constant flags (`cliValidator.ts:347-368`). | dev |
| A misbehaving / prompt-injected agent rewrites task files, batons, or `.nucleus/` state mid-run | Spawned CLI (E) | **Med** | High | Git tracking commits after each actor step so writes are revertible (`gitTracker.ts`, default-on per project); but the agent runs unsandboxed so this is *detective, not preventive* — see Accepted Risks. | dev / **accepted** |

### Repudiation — denying that an action took place

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| No record of what a CLI was actually asked to do / what it did | Invoker, run history | Low | Med | Every call emits a sanitized JSONL record (surface, role, cli, command, redacted args, cwd, timeout, outcome, exit, output tail) at the one choke point (`cliInvoker.ts:79-112`, `invocationLog.ts`); run history persists each step (`runHistoryStore.ts`); git commits per step (`gitTracker.ts`). | ops |
| Full prompt content is *not* retained, limiting forensic reconstruction | Diagnostics | Low | Low | **By design** — prompts reduced to length + hash + first line to avoid leaking secrets (`diagnostics.ts:46-85`). Trade-off, accept. | — |

### Information disclosure — leaking data that should be private

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| A pasted API key in a prompt or in CLI output lands in the on-disk diagnostic log | Invoker → log (D→disk) | Med | High | Free-text fields (`outputTail`, `error`, `promptFirstLine`) passed through `redactSecrets` before write (`cliInvoker.ts:105-110`); broad provider-key + bare-high-entropy masking (`secrets.ts:163-197`). The prompt arg is redacted from argv (`diagnostics.ts:72-77`). *Partially addresses* `codex-review` Opportunity 2 (`security-findings.md:254-279`). | dev |
| The Garage diagnostics panel is **cross-project, sender-unscoped** — any renderer can read recent invocations across all projects | Diagnostics IPC | Low | Med | Read-only, limit-clamped, but **no project/sender scoping** (`diagnosticsHandlers.ts:6-23` — "takes no project id"). Records are already secret-redacted, so leakage is metadata + tails only. **Residual** — see Open Questions. | dev |
| A real secret value reaches the names-only manifest or the generated push script | Secrets subsystem | Low | High | `isValueShaped` tripwire rejects value-shaped names/fields on read+write (`secrets.ts:84-264`); push script is a **fixed skeleton**, values read with `read -s` to **stdin** never argv/disk/log (`secrets.ts:400-465`). | dev |
| An unsandboxed autopilot CLI reads SSH keys / cloud creds / other repos and exfiltrates over its own network access | Spawned CLI (E) | **Med** | **High** | **No app-level mitigation possible** — the CLI runs as the OS user. cwd-to-workspace is not a sandbox (`cli.ts:105-108`, README:96-98). **Accepted risk** + a docs-accuracy gap (see §5, Open Q). | **accepted** |
| Onboarding home-dir shell exposes `$HOME` to renderer-driven keystrokes | Terminal (B→PTY) | Low | High | Shell mode with empty project id is allowed only for onboarding, rooted at `$HOME`, resolves **no** CLI/team so the renderer still can't pick cwd/command (`terminalHandlers.ts:54-73`). But it *is* a renderer→shell bridge — see Accepted Risks; matches `codex-review` Finding 1 (`security-findings.md:124-161`). | **accepted** |

### Denial of service — making the system unavailable

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| Runaway agent loop never terminates / burns API quota | Bullpen engine | Med | Med | Per-task iteration budget (default 5, `taskfile.ts`), one-level remediation then escalate-to-human, build pauses (`bullpenEngine.ts` budget/escalation paths per agent map). Per-call timeout budget kills the child + **whole process tree** on Windows via `taskkill /T` (`cliValidator.ts:295-313,434-437`). | dev |
| Renderer spawns unbounded terminal sessions / CLIs to exhaust the machine | Terminal / invoker | Low | Med | Per-session output byte cap (64 MB, `terminalManager.ts:42-43`); sessions cleaned on sender destroy (`terminalManager.ts:278-297`). **No cap on session *count*** — matches `codex-review` Opportunity 4 (`security-findings.md:303-324`). **Residual.** | dev |
| Held-open child pipe (Codex app-server) wedges a step forever | Invoker | Low | Med | Settles on process `exit` (not just stdio `close`) + drain grace + pipe release (`cliValidator.ts:404-449`); Codex final-message file is the authoritative transport (`cliInvoker.ts:216-252`). | dev |

### Elevation of privilege — doing things you are not authorized to do

| Threat | Affected component | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| A future renderer XSS becomes **local code execution** via the terminal bridge | Renderer → PTY (B→E) | Low (today) | **Critical** | Defense in depth: sandboxed renderer + `contextIsolation` (`src/main/index.ts:36-43`), closed IPC surface (`api.ts`), CSP (`index.html:5-8`), no `dangerouslySetInnerHTML` in app source (per `codex-review:104-106`). **But** if XSS is ever introduced, `window.nucleus.terminal.start({mode:'shell'})` → `terminal.input(id,'…')` is RCE (`api.ts:138-150`). `unsafe-inline` in `script-src` weakens the CSP backstop. **Accepted/known** — see §5. | **accepted** |
| Renderer escalates by getting main to run an arbitrary executable | IPC → invoker | Low | High | Executable resolved from trusted preset/team + PATH, never the renderer's string; arg-delivery CLIs forced to native exe (`cliInvoker.ts:131-182`, `cliValidator.ts:137-178`). Custom-CLI assignment is a user setting, not renderer-injectable beyond the env/command sanitizers. | dev |
| **Prompt-injection-driven privilege escalation**: a hostile reference file or web content the agent reads steers an autopilot CLI to act against the user (read creds, run installers, alter other repos) | Spawned CLI (E) + verdict trust (F) | **Med** | **High** | The agent is **unsandboxed and auto-approving** (`--dangerously-skip-permissions`, `--dangerously-bypass-approvals-and-sandbox`, `--allow-all-tools`, `--force --trust --approve-mcps` — `cli.ts:202,235,264,291,317`). Git per-step commit makes damage revertible but not prevented. **Core accepted risk.** | **accepted** |
| An agent **fakes its own QA/security verdict** to wave its work through a gate | Verdict-trust edge (F) | Med | Med | Parsers are conservative (`parseVerdict` scans backwards for `VERDICT: PASS/FAIL`; any per-criterion `gap` forces FAIL even on an overall PASS — `bullpenPlan.ts` `combineQaVerdict`); blocking architect/security gates escalate on failure. **But** when one CLI both writes the code and emits the verdict (e.g. afterEachTask cadence, or QA/Security set to "off"), nothing independent verifies the claim — a prompt-injected agent can emit a fake `PASS` or suppress a `FINDING` line. **Accepted by design** (parser is a tripwire, not a proof). | **accepted** |

---

## 5. Accepted risks

Risks that exist by design in the owner's private single-user build, with the rationale found in code/comments. Cite-checked; re-review dates are placeholders.

| Risk | Why accepted | Re-review date |
|---|---|---|
| **Autopilot CLIs run unsandboxed as the OS user** with deliberate bypass flags (`--dangerously-skip-permissions` `cli.ts:202`/`:291`; `--dangerously-bypass-approvals-and-sandbox` `cli.ts:235`; `--allow-all-tools` `cli.ts:317`; `--force --trust --approve-mcps` `cli.ts:264`). cwd=workspace is **not** a filesystem sandbox (`cli.ts:105-108`; `bullpenEngine.ts` comment per agent map). | This *is the product*: the whole value is driving local AI CLIs to build software autonomously. An OS-level sandbox/container is a large change and would break dependency-installing dev steps (`cli.ts:233-235` notes `--sandbox workspace-write` blocks network). Single-user local app: the user already trusts these CLIs. README warns to "pick a folder you trust" (README:96-98). | `<RE-REVIEW DATE>` |
| **Prompt-injection → emergent agent behavior is unbounded** (a hostile reference/web page can steer an auto-approving agent). | Inherent to running an autonomous LLM agent with no sandbox; cannot be prevented at the app layer. Mitigated *detectively* by per-step git commits (`gitTracker.ts`) and iteration/escalation bounds (`bullpenEngine.ts`). | `<RE-REVIEW DATE>` |
| **Verdict/finding parser is a tripwire, not a proof** — when one agent writes code and self-reports QA/security (afterEachTask, or cadence "off"), a fake `PASS`/suppressed `FINDING` is undetected (`bullpenPlan.ts` `parseVerdict`/`parseSecurityFindings`/`combineQaVerdict`). | A genuinely adversarial model can defeat any string-parse gate; the design treats verdicts as best-effort signals and keeps human escalation + blocking gates for the configured-reviewer case. "Rip it" mode runs with **every cadence off** by explicit choice (`ripItEngine.ts:11-18`). | `<RE-REVIEW DATE>` |
| **Onboarding home-dir shell** is a renderer-reachable PTY rooted at `$HOME` (`terminalHandlers.ts:54-73`, `api.ts:138-150`). | First-run UX needs a shell to install/login CLIs before any project exists; it resolves no CLI/team so the renderer can't choose cwd/command. Risk is realized only via a *future* renderer compromise (none today; React text rendering, no `dangerouslySetInnerHTML`). Matches `codex-review` Finding 1 — owner aware. | `<RE-REVIEW DATE>` |
| **CSP keeps `script-src 'self' 'unsafe-inline'`** (`index.html:5-8`). | Inline styles/scripts from the Vite/React toolchain; tightening to nonces is deferred. Backstopped by sandbox + closed IPC + no HTML sinks. Low priority for a local app that loads no remote content. Matches `codex-review` Opportunity 1. | `<RE-REVIEW DATE>` |
| **Diagnostics log is cross-project and sender-unscoped** (`diagnosticsHandlers.ts:6-23`). | Records are already secret-redacted (`cliInvoker.ts:105-110`); The Garage is meant to be a single-user cross-project activity view. Scoping deferred. | `<RE-REVIEW DATE>` |
| **No cap on concurrent terminal/CLI session count** (`terminalManager.ts`; output bytes *are* capped at `:42-43`). | Local single-user DoS only — the user can only hurt themselves; sessions reap on window close. Matches `codex-review` Opportunity 4. | `<RE-REVIEW DATE>` |
| **`process.env` is inherited by spawned CLIs untouched** (only renderer-supplied *override* env is sanitized — `settingsStore.ts:57-59`). | The CLI needs the real PATH/HOME to find its own tools and auth; stripping inherited env would break it. The threat (renderer injecting env) is closed at the override layer. | `<RE-REVIEW DATE>` |
| **Pipe-to-shell install snippets** shown in onboarding (`cliInstall.ts`, per `codex-review:281-300`). _(not re-verified line-by-line here)_ | Standard vendor install UX; the app displays, the user runs. Low, supply-chain-adjacent. | `<RE-REVIEW DATE>` |

---

## 6. Open questions

| Question | Owner | Needed by |
|---|---|---|
| Should autopilot get an **opt-in OS sandbox** (container / restricted user / per-CLI native sandbox flags) for users who don't fully trust the workspace, even if off by default? | architect | `<DATE>` |
| The README/CLAUDE wording on workspace bounding vs. the code reality (cwd ≠ sandbox) — is the current "pick a folder you trust" caveat strong enough, or does it still over-promise? (`codex-review` Finding 3 flagged the *old* README claim; current README:96-98 is more honest — confirm it fully supersedes.) | PM / architect | `<DATE>` |
| Should the diagnostics IPC be **scoped by project + `event.sender`** before any multi-window feature ships? | dev | `<DATE>` |
| Should `script-src` drop `unsafe-inline` (nonce/hash) and `connect-src` be tightened in **packaged** builds specifically? | dev | `<DATE>` |
| Is a **count cap** on terminal/CLI sessions worth adding before any shared/multi-window use? | dev | `<DATE>` |
| For configured-reviewer gates, is there appetite for an **independent** verification signal (e.g. running tests/lint in a separate, non-agent step) rather than trusting a model-emitted verdict line? | architect / QA | `<DATE>` |

---

## 7. Sign-off

- [ ] Architecture reviewer has reviewed and endorsed the model.
- [ ] Quality reviewer has confirmed coverage in the test plan (note: `cliInvoker`/`cliValidator`/`markdownWorkspace`/`projectDeletion`/`secrets`/`bullpenPlan` all carry `*.test.ts` — see those for the existing boundary coverage).
- [ ] A developer has confirmed mitigations are implementable / accurately described.
- [ ] Product / technical owner has approved the accepted risks (esp. the unsandboxed-autopilot and prompt-injection items).

---

### Appendix — staleness check against `codex-review/security-findings.md`

| codex-review item | Status in current tree | Evidence |
|---|---|---|
| Finding 1 — renderer terminal bridge / home-dir shell | **Still present**, but constrained (no CLI/team resolution, $HOME only). Documented as accepted risk. | `terminalHandlers.ts:54-73`, `api.ts:138-150` |
| Finding 2 — terminal sessions not scoped to sender/project | **FIXED (stale)** — ownership now enforced on list/input/resize/kill. | `terminalManager.ts:219-275`, `terminalHandlers.ts:106-147` |
| Finding 3 — autopilot bypass flags vs. README "app-level enforcement" claim | **Partly addressed** — flags unchanged (by design); current README:96-98 explicitly says the folder is "not a hard sandbox." Re-confirm the over-promise is fully gone. | `cli.ts:202-317`, README:96-98 |
| Opportunity 1 — CSP `unsafe-inline` / broad localhost | **Unchanged** — accepted/deferred. | `index.html:5-8` |
| Opportunity 2 — diagnostics retain sensitive fragments | **Partly fixed** — `redactSecrets` now scrubs output tail / error / first line; redaction added since the review. Cross-project/sender scoping still open. | `cliInvoker.ts:105-110`, `secrets.ts:163-197`, `diagnosticsHandlers.ts:6-23` |
| Opportunity 3 — pipe-to-shell installers | **Unchanged** — accepted (low). _(not line-verified here)_ | `cliInstall.ts` |
| Opportunity 4 — no session count caps | **Unchanged** — output bytes capped, count not. | `terminalManager.ts:42-43` |
