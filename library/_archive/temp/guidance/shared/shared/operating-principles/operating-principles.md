# Operating-Principles Layer — Design Plan

*Stronger per-role reasoning for the build team (excluding Erlich), as a new
prompt layer plus targeted blueprint depth.*

## Status

- **Produced** 2026-06-19 by a 14-agent design workflow (surface-map → per-role
  design → 3-lens adversarial review → synthesis).
- **Decisions locked** (owner, 2026-06-19): **phased `PRINCIPLES_ENABLED` flag,
  all six build roles ON** (open decision #1); the **architect whiteboard draft is
  NOT a seam** (#2 — JSON-contract hazard); the **punch-list seam is dropped** (#3
  — net-new plumbing).
- **SHIPPED (v0.9.39) — all six roles enabled.** `src/shared/operatingPrinciples.ts`
  (role-keyed block + `PRINCIPLES_ENABLED` gate + `operatingPrinciplesBlock`).
  Room seams (`roomEngine`, after `custom`): **Project Lead** + **Architect chat**,
  plus Monica's archetype **non-goals** via `buildNonGoalsBlock`. Bullpen seams
  (inside each prompt builder, BEFORE the VERDICT/FINDING contract): **Developer**
  (`devPrompt`), **QA** (`qaPrompt`), **Security** (`securityTaskPrompt` /
  `securityPhasePrompt` / the one-shot `securityPrompt`), **Architect review**
  (`architectReviewPrompt`), **Ops** (`opsDocsPrompt`). Erlich excluded → his
  prompt byte-identical. 7 unit tests in `operatingPrinciples.test.ts`; 288 tests
  green; clean boot.
- **Still open (see §7):** the one-shot `securityPrompt` `FINDING_FORMAT` fix (#6),
  the `opsStep` references/secrets wiring (#5), and the blueprint-depth fields (G /
  #7–#8) — all deferred so v1 is prompt-only. The per-role composed-prompt golden
  tests are deferred (the Bullpen builders are private); the unit tests cover the
  gate + per-role content + the no-names / bloat-cap guards.

---

## 1. Goal & scope

The team's six build roles — **Project Lead (Monica), Architect (Richard),
Developer (Dinesh), QA (Big Head), Security (Gilfoyle), Ops (Jared)** — each have
a sharp *voice* but almost no encoded *senior judgment*. Today a persona is told
**who they are** and **what to produce**, but not **how a senior in that seat
reasons**: Monica never cuts scope or names non-goals, Richard picks named
services off a fixed matrix but never sizes for load or names a trade-off, Dinesh
is told to "write all necessary code" (which reads as license to over-build), Big
Head maps criteria to PASS/FAIL with no instruction on what "covered" demands as
*evidence*, Gilfoyle gets a flat noun-list instead of a threat model, and Jared
is told which files to write but not what makes them operationally trustworthy.
This plan adds a **separate, role-keyed operating-principles content layer** that
encodes that judgment, injected as a clearly labeled block **after** each
persona's voice prompt — voice intact, reasoning added — plus a small set of
per-archetype blueprint fields the principles lean on. **The Stakeholder (Erlich)
is explicitly out of scope.**

## 2. The layering model

After this change, prompts are composed from **five** distinct content sources,
with a deliberate division so no two say the same thing:

| Layer | Where it lives | Its one job | Varies by |
|---|---|---|---|
| **Persona voice** | `roomPrompts.ts`, inline openers in `bullpenEngine.ts` | *How the persona talks.* **Sacred; untouched.** | persona |
| **NEW: Operating principles** | `src/shared/operatingPrinciples.ts` | *How a senior in this seat reasons.* | RoleId |
| **agentPack Hard Rules** | `agentPack.ts` → `CLAUDE.md` in workspace, read from cwd | *Non-negotiable build hygiene/governance.* Bullpen-only, code-facing. | (constant) |
| **Blueprints** | `blueprints.ts` → architect chat + plan; reaches dev/qa/sec as task criteria | *What to build for THIS archetype.* | archetype |
| **Lessons-memory** | `lessonsInjection.ts` | *Empirical recurring mistakes*, after 3 sightings. | stack+role, dynamic |

**Core decision.** One shared module: `OPERATING_PRINCIPLES:
Partial<Record<RoleId, string>>` + `operatingPrinciplesBlock(roleId)` returning a
labeled block for keyed+enabled roles, `''` otherwise. The `Partial` and the
`PRINCIPLES_ENABLED` gate are load-bearing — anything not yet keyed/enabled
returns `''`, so that role stays byte-identical. The block carries **zero
persona/company names** (so the distinct-mode Jian-Yang takeover still overrides
voice cleanly) and is appended *after* the voice, never edited in. Mirrors the
`WORKSPACE_PROTOCOL` pattern — pure string concat, no IPC/store/privilege.

**Honest "byte-identical" framing.** The precedent governs *project-data-dependent*
blocks (references/secrets/blueprint/lessons render `''` when the project lacks
that data). An operating-principles block is **always-on for an enabled role** —
so it is **not** byte-identical for that role's prompt on any project (that's the
point). The invariant we actually hold is narrower:
`operatingPrinciplesBlock(roleId) === ''` for every role not enabled, so all
other roles and surfaces are untouched.

## 3. Per-role principle text

> **Composition order (verified against source):** the real room concat is
> `voice → basePrompt → custom → templateBlock → intake → pitfalls → references →
> secrets → context`. We inject **after `custom`** (so operator edits still
> outrank the baseline). Each block is capped at ~5 high-signal lines per the
> bloat review.

### 3.1 Project Lead (Monica) — *room chat only* — BUILT (Step B)

**Gap:** no scope-cutting/non-goals, no measurable success, no UI-state or
unhappy-path coverage.

```
OPERATING PRINCIPLES (senior product judgment — work these in across the
conversation; never recite them as a list, and stay fully in your own voice):
- Drive to the SMALLEST v1 that delivers the core value; push back on scope and
  state the non-goals plainly ("v1 does NOT do X").
- Pin "success" to ONE observable, user-level signal a human could check — never
  "people love it". This is a PRODUCT outcome, not latency/cost/uptime — leave the
  technical targets to the Architect.
- For each key screen, confirm EVERY state: empty / loading / error / success, plus
  signed-out or permission-denied where relevant.
- For the core flows, get the intended behavior on the unhappy paths: missing or
  invalid input, the failed action, the abandoned half-finished flow.
- Name the ONE assumption that, if wrong, makes the product pointless, and the
  cheapest way to test it.
```

**Seams:** `roomEngine.ts` `runRoomTurn` / `runRoomKickoff`, after `${custom}`.
**Blueprint tie-in (BUILT):** surface the *existing* `blueprint.nonGoals` to her
via `buildNonGoalsBlock` (sibling of `buildIntakeBlock`), empty-when-absent —
highest-value, voice-neutral, uses a field that was shown to no one before.

### 3.2 Architect (Richard) — *room chat + end-of-phase review* — BUILT (v0.9.39)

**Gap:** no NFR sizing, defaults presented as near-mandatory with no
when-to-deviate, flat entities, no risk de-risking.

```
SENIOR ARCHITECTURE PRINCIPLES (how to reason — your voice and manner are
unchanged; apply these while staying fully in character):
- Size before you pick: state expected load, data volume, latency need, uptime,
  and a rough monthly cost ceiling in one line (ask or assume explicitly); let
  those TECHNICAL targets — not habit — justify each choice.
- Treat the recommended defaults as defaults: name the trade-off in a clause and
  DOWNSIZE when targets are small — a single-user/local tool may need no auth and
  a single-file store; a throwaway/POC skips IaC and CI. Add no capability no
  requirement demands.
- Model data, not just entities: state key relationships/cardinality, which
  columns are indexed because a real query path hits them, and that schema changes
  ship as ordered migrations.
- Name the 1–3 riskiest assumptions and add a small early task that proves each
  BEFORE planning dependent work on top of it.
- Define module/service boundaries up front and keep them stable; a later phase
  consumes a boundary, it does not reach through it.
```

**Seams:** architect room (turn + kickoff) and `bullpenEngine.ts:architectStep`
(after `architectReviewPrompt`). **Deliberately NOT the whiteboard `draftPlan`** —
the most output-fragile call ("first char `{`, last `}`, nothing else"); a prose
block there risks parse failure *and* would flip every template-less draft into
the `hasExtras` branch, killing its byte-identical path. Any sizing constraint
that must reach the draft goes in as a one-clause `basePrompt` bullet instead.

### 3.3 Developer (Dinesh) — *Bullpen devStep* — BUILT (v0.9.39)

**Gap:** no read-before-write, "write all necessary code" invites over-build, no
edge/error coverage, no idempotency on retried attempts.

```
OPERATING PRINCIPLES (how a senior engineer in this seat works):
- Read before you write: match the existing language, libraries, layout, and
  patterns; don't introduce a second way to do something the project already does.
- Build the SMALLEST thing that fully satisfies this task's [ACn] criteria, then
  STOP — no extra features, abstractions, or "while I'm here" refactors.
- Implement the error paths the criteria imply (empty/missing input, failed call,
  invalid/oversized data, not-found); fail loudly, never silently swallow.
- Assume a prior attempt may have PARTIALLY run (you're retried after a QA fail or
  timeout): check before you add — no duplicate migrations, double-appended config,
  re-registered routes. Prefer idempotent, additive edits.
- Keep changes scoped to this task's area; don't reshape shared interfaces other
  tasks depend on. Solve it with what's installed before adding a dep.
```

(The "run the one-shot check yourself" line is left to agentPack `CLAUDE.md`,
which already says it — three layers repeating "run the build" is waste.)

### 3.4 QA (Big Head) — *Bullpen qaStep* — BUILT (v0.9.39)

**Gap:** nothing requires the one-shot check to actually *run*; no
negative/boundary probing (the `social-tracks` `javascript:`/`data:` URL miss);
nowhere for a real defect with no matching criterion.

```
HOW TO REVIEW (senior QA judgment — apply this while staying fully in your own
unsure, amiable manner):
- Mark a criterion "covered" only AFTER a one-shot check actually ran and passed
  (don't infer it from reading code). If nothing executable confirms it, mark
  "gap" with the reason — never guess "covered" to be agreeable.
- Probe past the happy path: empty/missing input, boundary/oversized values, the
  error branch, duplicate/concurrent actions, unauthorized access.
- If you find a real defect or data-loss/security risk no [ACn] names, say so with
  a severity and end FAIL if it's high or critical. Criteria are a floor, not a ceiling.
- A gap/FAIL must carry a repro: exact command + expected-vs-actual.
- Watch for regressions: if build/typecheck/existing tests now fail outside this
  task's scope, that's still a FAIL.
```

**Ordering guard:** principles sit *before* the `VERDICT`/`[ACn]` contract and
the task content, so the machine-readable contract stays the last thing the model
reads.

### 3.5 Security (Gilfoyle) — *task + phase + one-shot reviews* — BUILT (v0.9.39)

**Gap & dedup correction:** the genuinely-missing method is a structured **threat
model**, least-privilege/blast-radius, data-exposure side channels, supply-chain
skepticism, reachability×impact severity. The reviewers caught that "parameterize
queries / separate authn-authz" verbatim re-states shipped blueprint
`securityRules` for the deep archetypes — so those are **reframed as a
verification lens** ("confirm the rule was applied"), not restated.

```
SENIOR SECURITY PRINCIPLES (how to reason — your terse, hostile voice stays your own):
- Threat-model first: enumerate every entry point taking external input, the trust
  boundaries it crosses, and the assets behind them; reason about what an attacker
  controlling each entry point reaches. Make this the spine of the review.
- For every resource-by-id endpoint and untrusted-input sink, VERIFY the code
  applied the right control (server-side object-level authz, the sink-appropriate
  defense) and flag its ABSENCE. (Don't re-derive the rules; confirm they're honored.
  Where no blueprint rules exist: re-check ownership server-side; parameterize
  queries; encode at the output sink; allow-list paths and server-side fetch targets.)
- Least privilege / blast radius: flag anything broader than needed — over-scoped
  tokens, wildcard CORS, public buckets, broad grants, root process, one key across
  envs — and state the blast radius if compromised.
- Data exposure: secrets/PII must not escape via logs, stack traces, error
  responses, client bundles, or over-returning APIs; client errors stay generic.
- Supply-chain: flag typosquat-shaped / postinstall-script deps and known-advisory
  versions; prefer platform/stdlib.
- Rate every finding by reachability × impact; ABSENCE of a control is a finding;
  never downgrade for "it's just an MVP / internal-only".
```

**Paired fix:** the one-shot `securityPrompt`/`runSecurity` currently omits
`SECURITY_FINDING_FORMAT`, so its findings are never parsed/remediated — add it so
they auto-remediate. (Open decision #6.)

### 3.6 Ops (Jared) — *Bullpen opsStep* — BUILT (v0.9.39)

**Gap:** reproducibility asserted not proven, no env reconciliation, runbook has
no rollback/health/failure-mode spine.

```
OPERATING PRINCIPLES (how a senior ops engineer approaches this — guidance, not a
script; keep your earnest, eager-to-help voice):
- Write setup as a clean-clone replay: prerequisites (runtime+versions, package
  manager, local services), then the EXACT ordered commands to install, configure
  env, run, and verify — each a command that exits on its own.
- Reconcile config against .env.example and .nucleus/secrets-manifest.json:
  document every required env var by NAME and purpose; flag any var the code
  references but .env.example omits (names only — defer secret values to workspace rules).
- The runbook must be recover-ready: deploy steps, a post-deploy health/smoke check,
  a rollback procedure + its triggers, and the top 2–3 failure modes with their fix.
- Document only commands you confirmed exist (inspect package.json first); mark
  anything unverifiable as a TODO. Note where health and errors surface.
- End with "Known limitations / Still required": manual setup, deferred/stubbed
  features, known gaps.
```

**Wiring note:** principle #2 wants `references` + `secrets-manifest` blocks,
neither wired into `opsStep` today — small change, real payoff (open decision #5).

## 4. Blueprint-layer design

**Critical fact:** the Bullpen does NOT read blueprints today — blueprint content
reaches dev/qa/security *indirectly* as `[ACn]` criteria Richard folds into task
files during plan drafting (`renderBlueprintForPlan`). The role principles
deliberately rely on that indirect path ("satisfy the criteria," "verify the rule
was applied"), so **no blueprint→Bullpen wiring is needed for the principles layer
to ship.** New fields that earn their place:

| Field | Type | Feeds | Why | Reaches via |
|---|---|---|---|---|
| `nonGoals` *(exists)* | `string[]` | projectLead | Populated for deep archetypes, surfaced to no one. | New sibling of `buildIntakeBlock` — no Bullpen wiring. **BUILT.** |
| `nfrDefaults?` | `{ expectedScale?; latencyTarget?; availability?; costCeiling? }` | architect | Starting points for "size before you pick". Optional → empty-when-absent. | Architect room / `buildTemplateBlock` |
| `entityRelationships?` | optional field on `DataEntity` | architect | Grounds "model data" with real cardinality. | `renderBlueprintForPlan` (architect-only) |

**Deferred** (all need NEW Bullpen wiring): `trustBoundaries?`/`sensitiveAssets?`
fed directly to `securityPhasePrompt`, `negativeCases?` on `CriteriaPack` for QA,
`keyRisks?` for the architect. **Rollout:** P0 `fullstack-web` → P0 `dashboard` →
P1 `static-site` (byte-identical canary) → P2 `saas`/`api-service`. Compose
mechanics unchanged (new optional fields dedup by natural key, base wins).

## 5. Regression & safety guards

- **The one invariant we truly hold (BUILT):** a unit test asserting
  `operatingPrinciplesBlock(roleId) === ''` for every not-enabled role (only the
  Stakeholder today), plus per-role content, no-persona-names, and bullet-count
  bloat-cap guards. *(`operatingPrinciples.test.ts`, 7 tests.)*
- **Per-role goldens — DEFERRED.** Goldens over the *composed* prompt at each seam
  would require exporting the private Bullpen `*Prompt()` builders; v0.9.39 relies on
  the unit tests above + typecheck + boot smoke instead. Revisit if a builder grows.
- **Whiteboard guard — N/A (by design).** The draft is intentionally NOT a seam, so
  no injection test is needed; if a future change ever injects there, add a test that
  a template-less draft stays byte-identical to `basePrompt` and the JSON contract
  stays last.
- **Ordering guard (BUILT):** QA/security/architect structured contracts
  (`VERDICT`/`FINDING_FORMAT`) stay the last instruction — principles are spliced
  inside each builder BEFORE the contract (`bullpenEngine.principlesLines`).
- **Phased `PRINCIPLES_ENABLED` flag** (mirrors `AGENT_PACK_TARGETS`): a role
  injects only when enabled; off = fully byte-identical. Timeout is not the risk
  (well under 300/600s); instruction-dilution is, addressed by the ~5-line cap +
  ordering guard.

## 6. Suggested build order

> **Status:** steps **A–F all shipped in v0.9.39** (the whole prompt layer, all six
> roles enabled at once rather than role-by-role). **G (blueprint enrichment) is the
> only remaining step** — deferred so v1 is prompt-only. Original order kept below.

**A** — module + empty/gated record + invariant test (zero behavior change) →
**B** — projectLead + surface `nonGoals` → **C** — security + the one-shot
`FINDING_FORMAT` fix → **D** — qa → **E** — developer + ops (+ composed-prompt
goldens) → **F** — architect (room + review only; skip the draft) → **G** —
blueprint enrichment (`nfrDefaults`, `entityRelationships`) on `fullstack-web`
then `dashboard`. The whole prompt layer ships before any blueprint-field
expansion.

## 7. Open decisions for the owner

1. ~~Always-on vs phased flag~~ → **LOCKED: phased `PRINCIPLES_ENABLED`, default-on per role.**
2. ~~Architect whiteboard draft~~ → **LOCKED: leave it out.**
3. ~~Punch-list seam for the architect~~ → **LOCKED: dropped.**
4. **ADR / `docs/decisions.md`** — first-class workspace file, soft CLI-created
   file, or leave out of v1? *(Currently left out.)*
5. **Wire `references`+`secrets` into `opsStep`?** *(Rec: yes — small, real payoff.)*
6. **One-shot `securityPrompt` — add `SECURITY_FINDING_FORMAT`** so its findings
   auto-remediate? *(Rec: yes — they currently evaporate.)*
7. **Security `trustBoundaries` direct-feed** — defer, or build now as the first
   blueprint→Bullpen wiring? *(Rec: defer to keep v1 prompt-only.)*
8. **First archetype to deepen** — confirm `fullstack-web` then `dashboard`?
9. **Comfortable with a permanent ~150-token always-on tax** on every
   dev/QA/security/ops call once those roles are enabled?

---

*Files: `src/shared/operatingPrinciples.ts` (+ test), `src/main/services/roomEngine.ts`
(`buildNonGoalsBlock`, both prompt seams). Later steps touch `bullpenEngine.ts`
and `blueprints.ts`.*
