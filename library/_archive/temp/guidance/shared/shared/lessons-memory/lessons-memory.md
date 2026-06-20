# Lessons Memory — Phase 1 design

A cross-build "what went wrong" store. It mines the failure signals the Bullpen
already emits, dedups recurring mistakes by a stack-scoped fingerprint, and once a
mistake recurs **3 times** elevates it to a confirmed "avoid this" rule that gets
injected into future builds of the **same kind of technology** — turning one-off
builds into a system that learns. Internal store + prompt-channel injection (works for
every CLI, no MCP). Phase 2 (not designed here) exposes the same store over an MCP
server for external/agentic query.

**Status (updated 2026-06-19):** **BUILT.** The engine shipped in v0.9.5
(`src/shared/lessons.ts`, `lessonsStore.ts`, `lessonsInjection.ts` — capture +
3×-elevation + injection, wired into the Bullpen and the chat rooms) and the
read-only surface ("The Ledger" page + `lessons:*` IPC) in v0.9.6. This doc is the
design reference. STILL DEFERRED (see `docs/TODO.md` "For discussion"):
save-as-recipe + the Templates/Recipes loop, the summarizer-on-elevation one-shot,
and the Phase-2 MCP server for external/agentic query. Authoritative build status
lives in CLAUDE.md + git history.

## Decisions (resolved with the owner)

1. **Auto-inject on the 3rd sighting.** A lesson goes live the instant `occurrences`
   reaches `ELEVATION_THRESHOLD` — no manual confirm gate. The `Mute` action is the
   curation escape hatch if a confirmed lesson turns out wrong.
2. **Summarizer call on elevation: yes.** When a candidate crosses the threshold, make
   ONE cheap one-shot CLI call (the Erlich-pitch one-shot pattern, cwd-isolated to a
   tmpdir) to turn the structured signal + ESC context into a sharp "avoid X, do Y"
   rule. One call per *confirmation*, never per capture — bounded cost.
3. **Fingerprint scope = `(signal, archetype, role)`** — `stack` is NOT in the dedup
   key. Mistakes accumulate by archetype (faster to reach 3; most captured mistakes are
   process/pattern issues, not stack-specific). Injection still *prefers* the matching
   stack via top-K-by-tag relevance, so targeting isn't lost. Add `stack` to the key
   later only if a confirmed lesson feels wrongly lumped.

## 1. Data model

New `src/shared/lessons.ts` (types + fingerprint; mirrors how `project.ts` backs the
registry store):

```ts
export const ELEVATION_THRESHOLD = 3;          // 3rd sighting elevates (owner rule)
export const LESSON_INJECT_TOP_K = 4;          // max lessons per injected block
export const LESSON_INJECT_CHAR_BUDGET = 1200; // hard cap so prompts don't bloat

export type LessonSignal =
  | 'iteration-cap-hit'   // dev↔QA loop exhausted
  | 'qa-gap'              // a criterion came back AC?: gap
  | 'gate-failure'        // security/architect reviewer CLI failed/unavailable
  | 'dev-crash'           // dev.ok === false && !timedOut
  | 'qa-indeterminate'    // no verdict — CLI needs login/PTY
  | 'manual';             // owner-authored

export type LessonStatus = 'candidate' | 'confirmed' | 'muted';

export interface Lesson {
  id: string;                 // lesson-${Date.now()}-${randomUUID().slice(0,8)}
  fingerprint: string;        // dedup key (§2) — the unique upsert match field
  summary: string;            // one line: what went wrong
  rule: string;               // injected verbatim: "Avoid X. Do Y instead."
  signal: LessonSignal;
  techTags: string[];         // ["archetype:saas","stack:nextjs","role:developer"]
  occurrences: number;        // >= ELEVATION_THRESHOLD ⇒ confirm
  status: LessonStatus;
  firstSeen: string;          // ISO
  lastSeen: string;           // ISO
  confirmedAt?: string;       // ISO, set on candidate→confirmed
  exampleProjectIds: string[];// provenance, capped (~5 most recent)
}

export interface LessonsFile {
  schemaVersion: 1;
  lessons: Lesson[];
}
```

**Store:** `userData/lessons.json` — same scope/dir as `projects.json`. Cross-project by
design; `techTags` is the scoping axis, not `projectId`.

`src/main/services/lessonsStore.ts` is a near-clone of `projectRegistryStore.ts`:
in-memory cache + lazy `load()` (returns an empty file on any read/parse error), atomic
temp-then-rename `save()` **with the Windows EPERM/EEXIST fallback** (app-level store),
`sanitizeEntry`/`sanitizeFile` on read, and an id guard `^lesson-[a-z0-9-]+$`. CRUD:
`list()` (by `lastSeen` desc), `get(id)`, `getByFingerprint(fp)`, `recordObservation(obs)`
(the upsert, §2/§3), `setStatus(id, status)`, `confirmedFor(techTags)` (the injection
query, §4).

> Each `save()` rewrites the whole file, so funnel all captures for a step through a
> single serialized `recordObservation` call. The Bullpen step machine is sequential, so
> one observation per step is safe.

## 2. Capture

Every hard failure already routes through `escalateTask()` and `escalateGate()` in
`bullpenEngine.ts`; QA gaps go through `combineQaVerdict`. Add one `recordObservation`
at each:

| Signal | Emit point |
|---|---|
| `iteration-cap-hit` | budget gate in `bullpenEngine.ts` |
| `dev-crash` | dev-error escalation |
| `qa-indeterminate` | indeterminate-verdict escalation |
| `qa-gap` | after `combineQaVerdict` (also captures gaps fixed within budget) |
| `gate-failure` | `escalateGate()` (reviewer CLI failed/unavailable) |

**Tech tags:** archetype + stack from the project's `templateId` + `suggestedStack`
(`templates.ts`); role from the `roleId` in scope. Normalize to `archetype:<id>`,
`stack:<tool>` (one per stack entry, lowercased), `role:<roleId>`.

**Fingerprint (the dedup trick).** Hash the coarse, stable identity — deliberately
excluding free text:

```
fingerprint = sha1(signal | archetypeTag | roleTag | normalizedKey).slice(0,16)
```

`normalizedKey`: the criterion **id** (`AC2`) for `qa-gap`; the **task slug** for
`iteration-cap-hit`/`dev-crash`/`qa-indeterminate`; the **reviewer label** for
`gate-failure`. So "the SaaS developer keeps leaving AC2 a gap" collapses to one
fingerprint across projects; the 3rd project to hit it elevates.

**Rule text.** Candidates start with a cheap heuristic `summary`/`rule` templated from
the structured signal and are `status: 'candidate'` (never injected). On elevation, the
one summarizer call (Decision 2) rewrites `rule` into a sharp "avoid X, do Y" sentence.

## 3. Elevation (the ≥3 trigger)

```
recordObservation(obs):
  fp = fingerprint(obs)
  existing = getByFingerprint(fp)
  if !existing:
    upsert candidate { occurrences: 1, status: 'candidate', firstSeen=lastSeen=now }
  else:
    existing.occurrences += 1
    existing.lastSeen = now
    push obs.projectId into exampleProjectIds (dedup, cap ~5)
    if existing.status === 'candidate' && existing.occurrences >= ELEVATION_THRESHOLD:
        existing.status = 'confirmed'
        existing.confirmedAt = now
        existing.rule = summarizeOnce(existing)   // Decision 2
  save()
```

Scoping is baked into the fingerprint: a SaaS gap and a static-site gap are different
keys and accumulate separately — a lesson can never reach 3 by borrowing another tech's
sightings, and never leaks into an unrelated build. `muted` is a terminal owner override
that excludes a lesson from injection regardless of count.

## 4. Injection

`src/main/services/lessonsInjection.ts` → `knownPitfallsBlock(techTags, roleId)`:
queries `confirmedFor(techTags)` (only `status: 'confirmed'`), ranks **top-K by tag
overlap** (preferring `role:<roleId>` matches, tie-break `occurrences` then `lastSeen`),
enforces `LESSON_INJECT_CHAR_BUDGET`, returns `''` when nothing matches. Rendered as a
free-text block:

```
Known pitfalls for {stack} — avoid these (learned across past builds):
- {rule}
- {rule}
```

**Safe seams** (append after the safety rails, before the task/transcript):
`devPrompt()`, `qaPrompt()`, the security/architect review prompts in `bullpenEngine.ts`,
and `runRoomTurn()` in `roomEngine.ts`.

**Excluded:** the JSON-strict whiteboard draft (`whiteboardEngine.ts`) — free text breaks
its `JSON.parse`, the same call we made for the prompt-template wiring.

**Complements the agent pack:** `agentPack.ts` writes static `CLAUDE.md` at project
creation (frozen); injection is live — a lesson confirmed *after* a project exists still
reaches its next step. The block is headed "learned across past builds" so it reads as
advisory, not as the founder's voice.

## 5. Template-reference loop

Confirmed lessons feed the authoring surfaces as read-only suggestions (never auto-mutate
the owner's templates):
- **Templates page:** "N confirmed pitfalls for this archetype."
- **Recipes** (`recipes.ts`): one-click "save as recipe" — a confirmed `rule` is already
  recipe-shaped.
- **Architect defaults:** confirmed `role:architect` lessons seed an advisory list in the
  Whiteboard room (free-text room prompt, not the JSON draft).

Direction is one-way and human-gated: store → suggestion → owner promotes.

## 6. Footprint

**New:** `src/shared/lessons.ts`, `src/main/services/lessonsStore.ts`,
`src/main/services/lessonsInjection.ts`.
**Touched:** ~3 `recordObservation` calls + 4 injection seams in the engines; 3 typed IPC
channels (`lessons:list`, `lessons:set-status`, `lessons:save-as-recipe`) + a handlers
module (pattern of `runHandlers.ts`).
**UI:** a quiet read-only `LessonsPage.tsx` (very Jared — a ledger near The Garage):
summary · rule · signal · techTags · occurrences + a confirmed/candidate badge · last
seen; row actions **Mute** and **Save as recipe**. No new metadata dir — lives in
`userData` alongside `projects.json`.

## 7. Caveats

- **False positives:** auto-derived rules can be generic/wrong. Mitigations: candidates
  never inject; only 3 same-fingerprint sightings confirm; `Mute` is the human check.
  Residual risk is a plausible-but-wrong rule that recurs 3× — the Lessons view catches it.
- **Fingerprint coarseness:** hashing id/slug/reviewer (not prose) is what makes dedup
  work, but two genuinely different failures with the same key collapse into one lesson.
  Acceptable for Phase 1 (we want the pattern, not the instance).
- **Prompt budget:** `TOP_K=4` / `CHAR_BUDGET=1200` are guesses; tune after a real
  multi-build run.
- **Privacy/scope:** rule/summary text derived from one project is injected into others —
  fine for a single-owner tool; would need per-owner scoping before any sharing.
- **Cache staleness:** like the registry store, hand-editing `lessons.json` needs an app
  restart.

## Phase 2 (later, brief)

Wrap the same store in a Nucleus MCP server so external MCP clients (the owner's own
Claude Code, or MCP-capable build CLIs querying mid-build) can read/append lessons. MCP
is a great *exposure* layer on top of this store, not a substitute for it.
