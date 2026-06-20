# Secrets management for built apps — design (Phase 1)

**Status (updated 2026-06-19):** **BUILT — Phase 1 + 2 shipped.** Phase 1 (the
names-only model, `src/shared/secrets.ts`, `secretsManifestStore.ts`, `secrets:*`
IPC, prompt-block injection, validator passes) shipped in v0.9.36; Phase 2 ("The
Vault" page + `secrets:generate-push-script`) in v0.9.37, live-verified on
`social-tracks`. This doc is the design reference; the §7 open decisions were
resolved (see CLAUDE.md). STILL DEFERRED to v2 (§8): the app-collected "push FOR
you" convenience flow + its audit log, per-stage push targeting, and a
Windows/PowerShell push script. This doc was produced by a research+review workflow
(6 codebase/web readers → synthesis → 3 adversarial reviewers).

## TL;DR

How do the apps the **team builds** handle secrets (API keys, tokens, DB/service
credentials), and how does the AI team help push those values into GitHub Actions
secrets / cloud secret stores **without the AI ever gaining access to a value**?

The core move: during planning the team produces a **names-only manifest** (env-var
names + which env stage + which destination — safe to commit) and **generates a push
script** in the exact safe per-destination form. The **founder supplies each value
out-of-band** at deploy time; the value flows **founder → store via stdin/file, never
argv/log**. Nucleus and the AI handle only names + metadata — never a value. This rides
existing seams: the blueprint env-var catalog (`composeBlueprint`), the
`.env.example`/`.env.local` convention, the `.gitignore` rules, the
`cliInvoker`/`invocationLog` never-log-the-prompt precedent, and the typed-IPC +
atomic-`.nucleus`-store patterns.

The load-bearing invariant: **no secret value ever reaches the AI, a log, a tracked
file, the renderer, or argv.**

## Decisions (proposed; confirm with the owner — see §7)

1. **Names-only manifest, derived from the blueprint — not invented.** A composed
   blueprint's `envVars` (e.g. `STRIPE_SECRET_KEY`, `AUTH_CLIENT_SECRET`,
   `DATABASE_URL`) is already the candidate secret/config set; the manifest is seeded
   from `composeBlueprint(templateId, overlayIds)` and refined during planning. We do
   **not** re-scan generated code.
2. **The app never receives a value over IPC.** Phase 1: the team generates a push
   script the **founder runs themselves** — the app is entirely out of the value path.
   A Phase-2 in-app convenience (main-collected) is allowed only via a user-pointed
   gitignored file or a store CLI wired to the user's TTY — **never** an Electron
   input widget (that is a renderer surface; see §3.1).
3. **No local value cache, ever.** Nucleus stores names + destinations + env mappings
   only. No vaulting, no encryption-at-rest of values, no "remember this value."
4. **LOCAL and PRODUCTION value-sources stay distinct** (extends v0.9.26). LOCAL =
   throwaway dev creds in a gitignored `.env.local` (already wired by
   `LOCAL_DEV_SECURITY_RULE` + `localServicesPlanNote`). PRODUCTION = real values pushed
   to a chosen store at deploy time. The manifest spans both; the value-sources never
   mix.
5. **stdin/file is the only sanctioned delivery; argv is forbidden.** Mirrors the v0.9.1
   arg-injection refusal and `cliInvoker`'s stdin-only prompt delivery. A generated
   script that puts a value in `--body`/`--value`/`--secret-string`/`NAME=VALUE` is a
   **validator finding**, not a guideline.

---

## 1. Problem, goals & non-goals

**Problem.** The apps the team builds need secrets — Stripe keys, OAuth client secrets,
DB URLs, object-storage keys. Today the team's only knowledge of these is
`Blueprint.envVars` flattened into one prose line in Richard's plan prompt; the names
never persist as machine-readable data, and there is no plan for *getting real values
into a production store* without exposing them to the AI (which runs with
`--dangerously-skip-permissions` in the Bullpen).

**Goals.**
- The team produces a **names-only secrets manifest** during planning — safe to commit
  alongside `.env.example`.
- The team **generates the plumbing** (push scripts in the exact safe form per
  destination).
- The **founder supplies values out-of-band**; values flow to the store via
  **stdin/file**, never argv.
- The **AI never sees, logs, or stores** a value. The load-bearing invariant.
- Reuse what exists (blueprint env-var catalog; `.env.example`/`.env.local`; the
  `.gitignore` rules; the `cliInvoker`/`invocationLog` redaction precedent; typed-IPC +
  atomic-`.nucleus`-store patterns).

**Non-goals (Phase 1).**
- **Nucleus is not a secret store.** No vaulting, value cache, or encryption-at-rest of
  values inside the app.
- **Rotation / deletion / lifecycle management** is out of scope (see §6.3 for how the
  manifest behaves across a rotation — short answer: it doesn't change).
- **Nucleus holds no cloud credentials.** `gh`/`az`/`aws`/`doppler` must already be
  authenticated by the founder out-of-band; the team only generates invocations.
- **No new vision/byte pipeline.** Like references and the agent pack, this is names +
  on-disk files + prompt steering.
- **The AI does not choose values or placeholders.** It chooses *names* and
  *destinations*; the app writes the manifest (never the CLI).

---

## 2. The secrets manifest (names-only, safe to commit)

### 2.1 Pure model — `src/shared/secrets.ts` (new)

Node/Electron-free, vitest-safe — mirrors `references.ts` / `blueprints.ts` /
`lessons.ts`.

```ts
export const SECRET_DESTINATIONS = [
  'github-actions',      // gh secret set
  'azure-keyvault',      // az keyvault secret set
  'aws-secrets-manager', // aws secretsmanager put-secret-value
  'doppler',             // doppler secrets set
  'sops',                // SOPS + age, encrypted-at-rest in the repo
  'env-local',           // gitignored .env.local (local dev only)
] as const;
export type SecretDestination = (typeof SECRET_DESTINATIONS)[number];

export const SECRET_STAGES = ['local', 'preview', 'production'] as const;
export type SecretStage = (typeof SECRET_STAGES)[number];

export interface SecretEntry {
  name: string;                      // human label, e.g. "Stripe secret key"
  envVar: string;                    // env-var NAME, e.g. STRIPE_SECRET_KEY
  description?: string;              // what it's for; NEVER a value
  stages: SecretStage[];             // which env stages need it
  destinations: SecretDestination[]; // where prod/preview values are pushed
  required: boolean;                 // app won't run without it
  consumedBy?: string;               // service/component that reads it (free text)
  acquireHint?: string;              // WHERE to get the value (e.g. a dashboard URL)
}
// NOTE: deliberately NO `placeholderHint`/`example`/`value` field — see §2.5.

export interface SecretsManifest {
  schemaVersion: 1;
  secrets: SecretEntry[];
}
```

Pure helpers in the same file (testable, no I/O):

- `ENV_VAR_RE = /^[A-Z][A-Z0-9_]{0,127}$/` — bounded env-var-name validator.
- `sanitizeSecretEntry(raw): SecretEntry | null` — whitelist known fields; validate
  `envVar` against `ENV_VAR_RE`; filter `destinations`/`stages` against the allow-lists;
  run `assertNoValue` (§2.5); drop unknown fields; return `null` on any hard failure
  (mirrors `sanitizeReferenceFileName` / `projectRegistryStore.sanitizeEntry`).
- `isValueShaped(s)` / `assertNoValue(entry)` — the **value-rejection guard** (§2.5).
- `buildSecretsManifestPromptBlock(manifest): string` — lists names + stages +
  destinations + env mappings; returns `''` when `secrets` is empty (byte-identical
  prompts otherwise — the references/lessons precedent).
- `deriveSecretsFromBlueprint(composed): SecretEntry[]` — see §4.1 (dedups by `envVar`;
  treats `connectionEnv` as a *local-stage tag*, not a second source).
- `classifySecret(name): boolean` — name heuristic (see §4.1).

### 2.2 Where it lives on disk

- **File:** `.nucleus/secrets-manifest.json`. **Not `secrets.json`** — that exact
  basename is in `workspaceValidator.looksLikeSecretFile`'s match list
  (`workspaceValidator.ts`), i.e. "looks like a real credential dump." We avoid the
  basename collision so the names-only manifest is never mistaken for a leaked secret
  file by this or any future basename-scanner.
- Declared once in `META_FILES` (`src/shared/markdown.ts`) as
  `` secretsManifest: `${META_DIR}/secrets-manifest.json` ``. **Never hardcode the
  path.** No new `WORKSPACE_DIRS` entry — it's a single `.nucleus/` file.
- **Why `.nucleus/` JSON, not Markdown:** machine-read (derived from the blueprint,
  consumed by the prompt-block builder + the push step) and edited via typed IPC. Most
  of `.nucleus/` is already **tracked** as the audit trail, so the manifest **will be
  committed** — which is correct *because it is names-only*. (A human-readable summary
  may additionally be rendered into `planning/` Markdown for plan review; the JSON stays
  canonical. Do **not** name that summary `secrets.md` — same basename-scanner caution.)
- **Seed:** create lazily on first add (the `references/` precedent) so an empty file
  isn't committed to every project; the validator must then treat absence as healthy.

### 2.3 Why the committed manifest is not self-flagged

`workspaceValidator.scanForSecretFiles` walks the workspace but has `.nucleus` in its
`SKIP_DIRS`, so it never descends into `.nucleus/`. That — **plus** the deliberate
non-`secrets.json` filename — is the only reason a committed, names-only manifest is not
flagged as a leaked secret. The new value-shape gate (§5.1) is therefore a **separate
pass that reads `.nucleus/secrets-manifest.json` directly**, not a hook into
`scanForSecretFiles`.

### 2.4 Gitignore implications

- The **manifest is committed** (names-only, in tracked `.nucleus/`). Correct.
- **Values are never committed.** `SEED_GITIGNORE` (`markdownWorkspace.ts`) already
  ignores `.env` / `.env.*` (keeps `!.env.example`, v0.9.24); `.env.local` matches
  `.env.*` (v0.9.26).
- **Harden `SEED_GITIGNORE` before shipping.** Add belt-and-suspenders patterns for any
  value-bearing artifact: `*.key`, `*.pem`, `*.secret-values`, `secrets.local.*`, and
  the chosen temp-value-file name. The age **private** key (SOPS) must be ignored; the
  public key + `.sops.yaml` + the encrypted file are committable.
- **Transient value files MUST live OUTSIDE the workspace** (a `0600` `mkdtemp` under
  `os.tmpdir()`). This is a hard rule, not a preference: `gitTracker` runs `git add -A`
  at **three** points — the `project:create` initial-scaffold commit, the
  `whiteboard:approve` planning commit, and after **every** Bullpen step
  (`commitWorkspaceStep`) — on a cadence independent of when the founder runs the push
  script. Best-effort git silently succeeding is not a guard. The actual guards are:
  names-only manifest + gitignore + **never writing a value to any in-workspace path**.
  Keep the v0.9.16 `.gitignore`-audit-trail E2E precedent and add a test asserting the
  seeded `.gitignore` matches the temp-file name *if* a value file ever must be
  in-workspace (it shouldn't).

### 2.5 The value-rejection guard (`assertNoValue`)

Runs on **write and read** (a hand-edited manifest that smuggles a value is neutralized
on read). Field-by-field rules (be precise — over-broad rules reject legitimate prose):

- `envVar` — must match `ENV_VAR_RE`. Hard fail → entry rejected.
- `name` / `description` / `consumedBy` / `acquireHint` — length-capped; reject only if
  they match a **known key shape** (prefixes `sk-`, `sk_live_`, `ghp_`, `gho_`, `AKIA`,
  `-----BEGIN`; long high-entropy base64/hex runs; a `user:pass@host` URL authority).
  Do **not** reject on mere whitespace — descriptions are prose.
- There is **no** `value`/`secret`/`token` field, and **no** `placeholderHint`/`example`
  field. A field whose job is "look like a value" is the worst place to enforce "no
  values," and the original example (`postgres://app:devpass@…`) embedded a credential
  shape that the guard itself would flag. If a shape hint is ever wanted, derive it from
  the env-var name at render time — never store it.

### 2.6 NON-real example

```json
{
  "schemaVersion": 1,
  "secrets": [
    {
      "name": "Stripe secret key",
      "envVar": "STRIPE_SECRET_KEY",
      "description": "Server-side Stripe API calls",
      "stages": ["production"],
      "destinations": ["github-actions", "doppler"],
      "required": true,
      "consumedBy": "payments service",
      "acquireHint": "Stripe dashboard → Developers → API keys"
    },
    {
      "name": "Local Postgres URL",
      "envVar": "DATABASE_URL",
      "description": "Connection string for the local Postgres container",
      "stages": ["local"],
      "destinations": ["env-local"],
      "required": true,
      "consumedBy": "db layer"
    }
  ]
}
```

The `local` entry routes to `env-local` (a gitignored file), not a cloud store — the
v0.9.26 distinction, made explicit. No field carries a value.

---

## 3. The never-see-the-value flow

The value travels **founder → store**, full stop. Nucleus/the AI handle only names +
metadata. The model is the one `cliInvoker`/`invocationLog`/`diagnostics` already enforce
for the untrusted prompt: deliver via **stdin/file**, never argv; if anything is logged
at all, log only name + destination + outcome (see §3.3 — the push surface logs **no
output tail**).

### 3.1 Who pushes (Decision 2)

- **Phase 1 default — generated-script-the-user-runs.** The **app** emits
  `scripts/push-secrets.sh` from a **fixed, audited skeleton** — a pure
  `buildPushScript(manifest)` in `src/shared/secrets.ts`. **The AI fills in names only;
  it never authors the shell.** (Hard requirement: "AI writes shell that handles
  secrets" is the single riskiest surface, so the shell is a constant template and the
  manifest only parameterizes the env-var names + destinations.) The committed script is
  names-only and reads values at run time. A **`setup: true` task with `manualSteps`**
  (the existing human-only-step channel) instructs the founder to run it. The app never
  touches a value.
- **Phase 2 option — main-collected (constrained).** The renderer sends **intent only**
  (which `envVar`, which destination/stage). **Main** obtains the value by exactly one of:
  - **(a) a user-pointed gitignored file** the founder created out-of-band — main reads
    the bytes from disk and pipes them to the store CLI's stdin. Only the file **path**
    crosses IPC, never the value. (This is the true `references.add` analogy: references
    pass a *path*, not bytes-from-a-form.)
  - **(b) the store CLI's hidden prompt wired to the user's TTY/terminal** — the value is
    between the founder and the CLI; the app never buffers it.
  - **Forbidden:** an Electron text/password input dialog. Any such widget is rendered by
    a renderer (BrowserWindow); the typed value would live in renderer memory and cross
    the internal IPC channel — exactly the leak the invariant forbids. There is no
    "native masked input" in `dialog`.

In **both** models the value never appears in argv, never in a prompt the AI receives,
never in `invocations.jsonl`, never in any tracked file, never in the renderer.

### 3.2 Exact safe command per destination

All forms keep the value **off argv** (argv is readable via `ps` / `/proc/<pid>/cmdline`
and lands in shell history). Prefer **`read -s` → pipe to stdin** so no value file is
created at all; use a file only where the tool requires `file://` (AWS), and then a
`0600` `mktemp` **outside the workspace** with a portable secure-delete + warning.

| Destination | SAFE form (value via stdin/file) | FORBIDDEN (value in argv) | Notes |
|---|---|---|---|
| **GitHub Actions** | `printf %s "$VAL" \| gh secret set NAME` (TTY-independent) · or `gh secret set NAME < 0600file` | `gh secret set NAME --body "$VAL"` | Bare `gh secret set NAME` prompts hidden **only at an interactive TTY** — unreliable under `set -euo pipefail`/CI; pin scripts to the stdin/pipe form. Per-stage: `--env <name>` (see §6.4). |
| **Azure Key Vault** | `az keyvault secret set --vault-name V --name NAME --file 0600file --output none` | `--value "$VAL"` | **`az` echoes the stored value to stdout** even when read from a file (azure-cli #23804). The script **must** add `--output none` and/or redirect — a missed redirect is a real scrollback/log leak. |
| **AWS Secrets Manager** | `aws secretsmanager put-secret-value --secret-id NAME --secret-string file://0600file` (file outside workspace) · stdin: `file:///dev/stdin` | `--secret-string "$VAL"` | AWS docs prescribe 0600 file → `file://` → delete. Returns ARN/metadata, not the value — but suppress/verify before any logging. |
| **Doppler** | `printf %s "$VAL" \| doppler secrets set NAME` | `doppler secrets set NAME=VALUE` | Per-stage via `--config <env>`. |
| **SOPS + age** | `age-keygen -o key.txt` (private key gitignored, held out-of-band); `.sops.yaml` `creation_rules` with the **public** key; `sops -e -i secrets/prod.yaml`; deploy: `SOPS_AGE_KEY_FILE=… sops -d …`; edit via `sops file` in `$EDITOR` | n/a — value is never a CLI arg | Inverts the model: only **encrypted** values are committed; names stay plaintext (diff-friendly). Composes with the existing git tracking. |

Generated-script defense-in-depth: `set -euo pipefail`; `umask 077`; on the rare
file-based path, `mktemp` **outside** the workspace + a **portable** secure delete (do
**not** depend on `shred` — absent on macOS and Windows git-bash; use overwrite-then-`rm`
or warn loudly) + `trap '…' EXIT`; redirect store-CLI stdout to discard echo; prefer a
hidden `read -s` over paste (terminal paste can hit history); `HISTCONTROL=ignorespace`
is defense-in-depth, not the fix. **Windows/PowerShell** needs a parallel script form
(SecureString, no `shred`/`/dev/stdin`) — owed even in Phase 1 if the owner builds on
Windows.

### 3.3 Logging (if any push runs through the app — Phase 2)

- **The secret-push surface logs NO output tail.** Record only
  `{ secretName, destination, stage, outcome, exitCode }`. This is the primary control —
  not post-hoc scrubbing — because `az`/`aws` echo the value and the existing
  `invocationLog.emit` persists a raw ~2 KB `outputTail` with no redaction.
- `redactSecretValues(text, values[])` is **defense-in-depth only**, and a hard Phase-1
  deliverable *if* any push path logs anything. It is **not** "the direct analog of
  `redactPromptArg`" — that helper does whole-string argv replacement; scrubbing a value
  out of arbitrary free text is substring search/replace with real hazards (case,
  partial echoes, base64/hex re-encodings, value split across a chunk boundary). And it
  can only redact a value it was handed — which the app should not hold — so the real
  rule stays: **never let a value reach the tail in the first place** (`--output none`,
  no tail on this surface). If added, it lives in `src/shared/diagnostics.ts` and must
  stay **Node/Electron-free** (a pure string replacer is fine).
- Safe spawning only: `spawn(file, args)` for `gh`/`az`/`aws`/`doppler`, **value on child
  stdin** (`runResolvedCommand`'s `stdin` option), **name on argv**. The child `env` may
  carry the store's **own AUTH** (e.g. `GH_TOKEN` — the founder's pre-authenticated
  credential, out of scope) but **never the value being pushed**, and the value-bearing
  child must not spawn inheriting grandchildren (closes `/proc/<pid>/environ`
  inheritance).
- **Windows `.cmd`/`.bat`:** value-on-stdin + name-on-argv is the *safe* stdin case, so a
  shim is fine here — unlike the v0.9.1 arg-delivery refusal. `ENV_VAR_RE` already forbids
  metacharacters in the only thing on argv (the name), so there is no BatBadBut surface.

---

## 4. Lifecycle integration

### 4.1 When the manifest is produced — at planning (The Whiteboard, Richard)

1. On project create the chosen `templateId` + `overlayIds` give a composed blueprint.
   `deriveSecretsFromBlueprint(composed)` seeds `SecretEntry[]`.
2. **Dedup across sources.** Every `localServices[].connectionEnv` (`DATABASE_URL`,
   `REDIS_URL`, `STORAGE_ENDPOINT`, …) is **already present** in `composed.envVars`. So
   `connectionEnv` is a **tag** marking which env-vars are `local`-stage / `env-local`
   destination — **not** a second source of names. Derive from `envVars`, dedup by
   `envVar`, then mark the connectionEnv subset as local.
3. **Secret-vs-config classification.** `Blueprint.envVars` is bare names today (no
   `isSecret` flag). Phase 1: a pure `classifySecret(name)` heuristic
   (`SECRET|TOKEN|KEY|PASSWORD|CREDENTIAL`, or a `_URL` with embedded creds → secret;
   else config). Later (when we next touch blueprints): enrich to
   `envVars: EnvVarSpec[]` (`{ name, secret, stage, destinationHint }`), deduped the same
   string way. Record the choice as a Decision.
4. **No-blueprint projects are a no-op.** A template-less or `poc` project (v0.9.29) has
   no blueprint: `composeBlueprint(null, [])` → empty arrays → `deriveSecretsFromBlueprint`
   returns `[]` → empty manifest → `buildSecretsManifestPromptBlock` returns `''` → all
   prompts byte-identical. Stated so the empty path is explicit.

### 4.2 Prompt-injection seams (free text only — preserve the JSON-strict invariant)

Add a `SECRETS MANIFEST` block via `buildSecretsManifestPromptBlock`, `''` when empty:

- `whiteboardEngine.renderBlueprintForPlan` — append after the env-var line +
  `localServicesPlanNote`, **before the final strict-JSON reminder** (the exact slot
  `localServices` uses). It tells Richard which env names exist + where they push, and to
  emit a **`setup: true` task** ("Create the names-only secrets manifest + generate
  `scripts/push-secrets.sh`; the founder supplies values out-of-band"). **Never add JSON
  schema fields** — that breaks `JSON.parse` (the lessons-memory whiteboard exclusion).
- `roomEngine.buildTemplateBlock` (Richard's Whiteboard chat) + `buildIntakeBlock`
  (Monica's intake) — so the team *asks* which store each secret targets + which stage.
  **Insertion slot:** after `referencesPromptBlock` and before `pitfallsSuffix`, matching
  the current concatenation order (`roomEngine.ts`), to preserve byte-identical-when-empty.
- `bullpenEngine` dev/QA prompts — so Dinesh writes code that reads secrets from the
  environment (never inlined) and Big Head can verify the names exist in `.env.example`.
- **Byte-identical when empty** everywhere.

### 4.3 Ties to existing seams

- **`.env.example`** (already generated): the committed names-only template. It and the
  manifest must stay consistent (same env-var names, no values) — enforce with a
  validator drift finding (§5.1), since there's otherwise no mechanism and drift is the
  obvious failure mode.
- **`.env.local`** (v0.9.26 local-sim): the **local** value source for `local`-stage /
  `env-local`-destination entries (DB/cache/storage dev creds). Already gitignored. The
  "stand up local services early" task and the secrets manifest are two halves of one
  plan.
- **`.gitignore`** (v0.9.24): manifest committed, values ignored — see §2.4.
- **Local-product-testing phase** (v0.9.27): the manifest's `local`/`env-local` entries
  are exactly what the founder fills in to run the app locally before the prod push.

### 4.4 Deploy-time push step — who triggers, what UI

- A `setup: true` / `manualSteps` task is the canonical record that this is a **human**
  step — **never** a Bullpen autopilot step (the AI must never run the push, since it
  must never hold a value).
- **UI (Phase 2):** a deploy-time **Secrets surface** — a panel in **The Garage** or a
  small dedicated room ("The Vault") — that renders the manifest (names + destinations +
  stages, **no values**), shows the generated `scripts/push-secrets.sh`, and offers a
  push flow per Decision 2-(a)/(b). **Phase 1 ships read-only manifest display + the
  committed script**; the founder runs the script.

### 4.5 Agent-pack steering (`agentPack.ts`)

`renderAgentInstructions` already says "never commit secrets, read from the environment."
Extend with a **Secrets rule**: *"Never put a secret value in code, argv, logs, or a
prompt. When the app needs a secret, add its env-var NAME to the manifest and a
push-script entry that reads the value from stdin/a file at run time — then stop and let
the founder supply the value."* This is the persona-instruction half (matching how
lessons-memory complements the static pack); the §4.2 prompt block is the live half.

---

## 5. Security invariants & threat model

The invariant: **no secret value ever reaches the AI, a log, a tracked file, the
renderer, or argv.**

| Vector | Risk | Closure |
|---|---|---|
| **argv** | `ps` / `/proc/<pid>/cmdline` / shell history; AWS param exposure | Value on **stdin/file only**; name on argv. argv-delivery forms (`--body`/`--value`/`--secret-string`/`NAME=VALUE`) are a **validator finding** (§5.1). |
| **env vars** | `/proc/<pid>/environ`, child inheritance, crash dumps, CI logs | Value never in env. Child env may carry only the store's own AUTH; value-bearing child spawns no inheriting grandchildren. |
| **process listing** | same-machine processes read argv | covered by argv closure |
| **logs / scrollback** | `az`/`aws` echo the stored value | `--output none`/redirect in the script; the push surface logs **no output tail** (only name+destination+outcome+exitCode). `redactSecretValues` is defense-in-depth only (§3.3). |
| **app store / cache** | a cached value persists in `userData`/`.nucleus` | **No value cache (Decision 3).** `sanitizeSecretEntry`+`assertNoValue` reject value-shaped content on write **and** read. |
| **git / commit** | `git add -A` at create/approve/every-Bullpen-step sweeps non-ignored files | Values only in gitignored or **out-of-workspace** files; hardened `SEED_GITIGNORE`; manifest names-only so its commit is safe. |
| **AI prompt** | an embedded value would be sent to a CLI (and logged) | Prompt blocks are names-only; agent-pack rule forbids requesting/embedding values; the AI generates the *script*, never holds a value. |
| **IPC wire / renderer** | a value sent renderer→main could be logged/echoed | Renderer sends **intent only**; main obtains the value via a user-pointed file or the CLI's TTY prompt — **never** an Electron input widget. |
| **file perms** | a world-readable value file leaks to other local users | `umask 077` / `chmod 600`; portable secure-delete + `trap … EXIT`; value files **outside** the workspace. |
| **workspace boundary** | traversal reads/writes outside the project | All manifest I/O through `resolveWorkspacePath`; the IPC handler resolves the workspace from `projectRegistryStore` by `id`, never a renderer-supplied path. |
| **references door** (adjacent) | the founder uploads a `.env`/screenshot-with-a-key as a "reference"; an autopilot CLI then reads it | **Out of this pipeline's control but easy to do.** Recommend the references allow-list refuse `.env`/`.env.*`/`*.pem`/`*.key`; document that this design guarantees the *secrets pipeline* never exposes a value, but the AI can read anything the founder drops into the workspace. |

### 5.1 New workspace-validator findings (a separate `.nucleus/` pass)

Read `.nucleus/secrets-manifest.json` **directly** (not via `scanForSecretFiles`, which
skips `.nucleus/`):

- Flag any manifest entry that **looks value-shaped** (`assertNoValue` fails) — the
  names-only invariant becomes a checkable gate.
- Flag any generated `push-secrets.sh` that passes a value via argv
  (`--body`/`--value`/`--secret-string`/`NAME=VALUE`) or echoes a value to stdout —
  require the stdin/file form.
- Flag **drift** between the manifest's env-var names and `.env.example` (the only
  mechanism keeping the "single source of truth" honest).
- Do **not** wire any of this into `looksLikeSecretFile` (it matches by basename and
  would mis-flag the manifest if the skip ever changed). Keep the manifest's filename off
  that list by construction (§2.2).

---

## 6. IPC / store surface (sketch — signatures & responsibilities only)

Follows the typed-IPC + atomic-`.nucleus`-store pattern exactly; `referencesHandlers.ts`
is the closest template.

**Pure model — `src/shared/secrets.ts`** (§2.1): types, allow-lists,
`sanitizeSecretEntry`, `assertNoValue`/`isValueShaped`, `buildSecretsManifestPromptBlock`,
`deriveSecretsFromBlueprint`, `classifySecret`. No I/O.

**Store — `src/main/services/secretsManifestStore.ts`** (mirrors `referencesStore.ts`):
- `readManifest(ws)` — `resolveWorkspacePath(ws, META_FILES.secretsManifest)` → try/catch
  `JSON.parse` → re-validate **every** entry through `sanitizeSecretEntry` (re-runs
  `assertNoValue`) → `{ schemaVersion: 1, secrets: [] }` on any failure (the
  `readProjectInfo` "hand-editable → re-validate on read" precedent).
- `writeManifest(ws, manifest)` — `writeJsonAtomic` of `{ schemaVersion: 1, secrets:
  sanitized }`.
- `upsertSecret(ws, entry)` / `removeSecret(ws, envVar)` — name-keyed CRUD.
- `deriveAndSeed(ws, composed)` — seed from the blueprint on first plan; never clobber a
  user-authored manifest. (Note: `writeFileIfMissing` is **module-private** in
  `markdownWorkspace.ts` — export it or reimplement the `wx`-flag seed here.)
- `clear(ws)` — factory-reset parity.
- **Never** a `getValue`/`setValue`. The store has no value surface.

**IPC channels — `src/shared/ipc.ts`** (declare in `IpcChannels` + `NucleusApi`;
re-expose in `src/preload/api.ts`; handlers in `src/main/ipc/secretsHandlers.ts`):
- `secrets:get-manifest` `(req: { id })` → `SecretsManifest` — resolve `workspacePath`
  from `projectRegistryStore` by `id`; read-only.
- `secrets:set-manifest` `(req: { id, secrets })` → `{ manifest, rejected: string[] }` —
  sanitize **every** entry (the untrusted-input boundary); **surface dropped entries** in
  `rejected` (the `AddReferencesResult.rejected` precedent) so the renderer doesn't
  silently get a shorter list.
- `secrets:derive-from-blueprint` `(req: { id })` → `SecretsManifest` — re-derive from the
  project's current `templateId`/`overlayIds`, merge with existing (don't drop user
  edits).
- *(Phase 2)* `secrets:generate-push-script` `(req: { id })` → `{ scriptPath }` — main
  writes `scripts/push-secrets.sh` from the manifest (app writes, never the CLI).
- *(Phase 2)* `secrets:push` `(req: { id, envVar, destination, stage })` →
  `{ outcome, exitCode }` — main obtains the value out-of-band (user-pointed file / CLI
  TTY), pipes to the store CLI's stdin, logs name+destination+outcome only. **Value is
  never in the request.** Add a `secret-push` member to the `InvocationSurface` union in
  `src/shared/diagnostics.ts`.

**Renderer contract:** sends only `id` + names-only payloads. Never a workspace path,
never a value. The renderer never spawns `gh`/`az`/`aws`/`doppler`.

### 6.1 Worked end-to-end (one production secret)

1. Planning: blueprint has `STRIPE_SECRET_KEY` → `deriveSecretsFromBlueprint` →
   `classifySecret` = secret → manifest entry (`stages:[production]`,
   `destinations:[github-actions]`, `acquireHint:"Stripe dashboard → API keys"`).
2. Richard's plan emits a `setup:true` task: "create manifest + `push-secrets.sh`."
3. The team writes `.env.example` (`STRIPE_SECRET_KEY=`) + the script (names-only). All
   committed. The AI never has a value.
4. Deploy: the founder runs `scripts/push-secrets.sh`. The script `read -s`-prompts for
   the Stripe key, pipes it to `gh secret set STRIPE_SECRET_KEY` over stdin. Value:
   founder → gh → GitHub. Never on disk, argv, or in Nucleus.
5. The manifest is unchanged (it records the *name*, not the value).

### 6.2 Un-provisioned secrets ("a value the founder doesn't have yet")

A `required` secret whose value doesn't exist yet (e.g. no Stripe account) **blocks the
deploy/push step, not the build**. The `acquireHint` field tells the founder where to get
it. Local testing is unaffected: local flows use `.env.local` stubs, so a missing prod
secret doesn't block local testing. (Optional later: a `status: declared | local |
pushed` notion — not Phase 1.)

### 6.3 Rotation & removal (known gaps, Phase 1)

Rotation/revocation **does not touch** the names-only manifest (names are stable across
value changes); the founder re-runs the same push with a new value. Removing a secret
from the app removes the manifest entry but does **not** delete the orphaned value in the
store — called out as a known gap, not a surprise.

### 6.4 Multiple environments

The model declares `stages: local | preview | production`, but Phase 1 scopes the **push**
to **`production` + `env-local`** (recommended) to keep the script simple. Per-stage
targeting (`gh --env`, doppler `--config`, distinct AWS secret-ids) is Phase 2; until
then the script targets the default stage and the doc says so, so `stages:['production',
'preview']` doesn't imply capability the script doesn't deliver.

---

## 7. Open decisions for the owner (with a recommended default)

1. **Which destinations ship first?** — *Recommend:* **`github-actions` + `env-local`**
   in Phase 1 (GH Actions deploy + local dev); add `doppler`/`azure-keyvault`/
   `aws-secrets-manager`/`sops` as content-cheap follow-ups (allow-list + per-destination
   command template make each small).
2. **Manifest location: `.nucleus/secrets-manifest.json` vs a `planning/` Markdown
   summary?** — *Recommend:* **JSON canonical** (machine-read, IPC-edited, tracked);
   optionally render a human summary into `planning/` (not named `secrets.md`).
3. **Push values: founder runs the script vs app-collected (main)?** — *Recommend:*
   **script-only (Phase 1)** — app stays out of the value path; main-collected
   (user-pointed file / CLI TTY, never a widget) as a Phase-2 convenience.
4. **Encrypt-at-rest a local value cache?** — *Recommend:* **No (Decision 3).** If
   versioned secrets are wanted, offer **SOPS+age** (commit *encrypted* values to git)
   rather than an app-side cache.
5. **Secret-vs-config: heuristic vs enrich `Blueprint.envVars`?** — *Recommend:*
   **heuristic (Phase 1)**, enrich to `EnvVarSpec[]` when we next touch blueprints.
6. **Seed empty manifest at init vs lazily?** — *Recommend:* **lazy** (the `references/`
   precedent; validator treats absence as healthy).
7. **Phase-2 push audit log?** — *Recommend:* **yes, best-effort, name+destination+
   outcome+exitCode only, NO output tail** (the `invocationLog` never-throws model).

---

## 8. Phasing

**Phase 1 (design-only now → build when scheduled):**
- `src/shared/secrets.ts` (pure model + `sanitizeSecretEntry` + `assertNoValue` + prompt
  block + `deriveSecretsFromBlueprint`/`classifySecret`).
- `src/main/services/secretsManifestStore.ts` (read/write/upsert/remove/derive/clear via
  `resolveWorkspacePath` + `writeJsonAtomic`; export `writeFileIfMissing` or reimplement
  the seed).
- `META_FILES.secretsManifest` (`.nucleus/secrets-manifest.json`) in
  `src/shared/markdown.ts`; harden `SEED_GITIGNORE`.
- IPC: `secrets:get-manifest` / `secrets:set-manifest` (with `rejected[]`) /
  `secrets:derive-from-blueprint` + preload + `secretsHandlers.ts`.
- Prompt-injection blocks in `whiteboardEngine` / `roomEngine` (after references, before
  pitfalls) / `bullpenEngine` (`''` when empty).
- Agent-pack Secrets rule in `agentPack.ts`.
- The **app generates** `scripts/push-secrets.sh` from a **fixed, audited skeleton**
  (`buildPushScript(manifest)` in `src/shared/secrets.ts`) — names-only, stdin/file form,
  value files outside the workspace, portable secure-delete; **the AI fills in names
  only, never free-form shell** (HARD requirement). A `setup:true`/`manualSteps` task
  tells **the founder to run it**. (Windows/PowerShell form owed if building on Windows.)
- **Close the references door (HARD requirement).** The references allow-list
  (`src/shared/references.ts`) must **refuse** value-bearing extensions
  (`.env` / `.env.*` / `*.pem` / `*.key` / `*.secret-values` / `*.pfx` / `id_rsa*`) so a
  founder can't upload a credentials file into the workspace where an autopilot CLI
  (`--dangerously-skip-permissions`) would read it. This is adjacent to the pipeline but
  is the most realistic way the whole guarantee gets defeated, so it ships with Phase 1.
- `workspaceValidator` findings (value-shaped manifest entry; argv-in-push-script;
  manifest↔`.env.example` drift) — a **separate** `.nucleus/` read pass.
- Tests (pure, vitest): `sanitizeSecretEntry`/`assertNoValue` (value rejection +
  per-field rules), `ENV_VAR_RE`, destination/stage allow-lists,
  `buildSecretsManifestPromptBlock` empty-string, `deriveSecretsFromBlueprint` (dedup +
  connectionEnv-as-tag), `classifySecret`, the `.gitignore`-matches-value-file E2E
  (v0.9.16 precedent), the no-blueprint no-op.

**Phase 2 (later, brief):**
- The deploy-time **Secrets surface** UI (Garage panel or "The Vault"): read-only manifest
  view + generated script + a **main-collected** push flow (`secrets:generate-push-script`,
  `secrets:push`) via user-pointed file / CLI TTY (never a widget); values piped to stdin,
  never crossing the IPC wire.
- A best-effort, never-throws **push audit log** (name + destination + outcome + exitCode,
  **no output tail**; the `invocationLog` model; `secret-push` `InvocationSurface`).
  `redactSecretValues` (pure, in `diagnostics.ts`) as defense-in-depth.
- Enrich `Blueprint.envVars → EnvVarSpec[]`; per-stage push targeting; additional
  destinations; SOPS+age "commit encrypted secrets" wired to the git layer; Windows push
  form.

## Caveats

- **The AI still chooses the destination/command.** It can pick the wrong store or a
  wrong invocation — the push step is **human-gated** (the founder runs/approves it), and
  the validator flags argv-leak forms.
- **Nucleus holds no cloud credentials.** The store CLIs must be authenticated by the
  founder out-of-band. SOPS requires the founder to manage the age private key.
- **`az`/`aws` echo the stored value to stdout** — the script must suppress output; this
  is the most fragile part of the template — bake suppression in by construction and
  validate it.
- **The references-upload door bypasses this design.** An autopilot CLI can read any
  founder-uploaded file in the workspace. Block value-bearing extensions in the references
  allow-list; this design only guarantees the *secrets pipeline* never exposes a value.
- **Best-effort git is not a guard.** The actual guards are: names-only manifest +
  gitignore + never writing a value to an in-workspace path.
- **Cross-platform:** the Phase-1 POSIX script must not depend on `shred` (absent on
  macOS/Windows); prefer `read -s`→stdin so no value file is created. Windows needs a
  parallel form.
