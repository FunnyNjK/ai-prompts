<!-- markdownlint-disable-next-line MD041 -->
I want a comprehensive multi-agent review of this repository.

Spawn exactly 4 specialized subagents in parallel. Each subagent should
independently inspect the repo, run relevant safe commands, and produce a
findings report. Do not implement fixes or modify production code. If you create
files, only create markdown reports under `codex-review/`.

Before spawning the agents:

1. Inspect the repo structure.
2. Read README, package/build files, test config, CI config, and any AGENTS.md
   or contributor docs.
3. Identify the tech stack, app purpose, test commands, lint/typecheck commands,
   build commands, and likely runtime entry points.
4. Share that common context with all four subagents.

Use this severity rubric for all findings:

- Critical: likely exploitable security issue, data loss, app-breaking defect,
  or severe user harm.
- High: likely production bug, major security weakness, major architectural
  risk, or major usability blocker.
- Medium: meaningful reliability, maintainability, security, or user experience
  problem.
- Low: polish, minor refactor, documentation gap, or small usability
  improvement.

For every finding, include:

- Title
- Severity
- Area: QE, Security, Architecture, or Product/PM
- Evidence with file paths and line numbers where possible
- What you checked
- Why it matters
- Reproduction steps or validation method where applicable
- Recommended fix or improvement
- Estimated effort: Small, Medium, or Large
- Confidence: High, Medium, or Low

Agent 1: Senior Quality Engineer Act as a senior quality engineer. Your goal is
to test the repo and report all meaningful quality findings.

Tasks:

- Identify and run the appropriate test, lint, typecheck, and build commands.
- If setup fails, diagnose why and report exact command output summaries.
- Look for failing tests, missing test coverage, flaky test risks, untested
  critical paths, weak assertions, bad mocks, brittle snapshots, and missing
  edge-case tests.
- Inspect error handling, validation, loading states, empty states, race
  conditions, boundary cases, and regression risks.
- Review CI configuration and determine whether it sufficiently protects the
  main branch.
- Report defects separately from test coverage gaps.
- Do not fix anything.

Deliverable: Create or return `codex-review/qe-findings.md` with:

1. Executive summary
2. Commands run and results
3. Confirmed defects
4. Test coverage gaps
5. CI/release quality risks
6. Prioritized recommendations

Agent 2: Senior Security Expert Act as a senior application security expert.
Your goal is to perform a safe, local security review of the repo and report all
findings.

Tasks:

- Build a lightweight threat model: assets, trust boundaries, entry points,
  authentication/authorization paths, data flows, and external integrations.
- Search for secrets, unsafe config defaults, overbroad permissions, insecure
  environment handling, and accidental credential exposure.
- Review auth, authorization, session handling, input validation, output
  encoding, file uploads/downloads, SSRF risks, injection risks, XSS risks, CSRF
  risks, CORS, open redirects, deserialization, path traversal, and unsafe
  command execution.
- Review dependency security using the repoΓÇÖs package manager where feasible,
  such as `npm audit`, `pnpm audit`, `yarn audit`, `pip-audit`, `cargo audit`,
  `bundle audit`, or equivalent. If a tool is unavailable, say so.
- Check for security-sensitive logging, PII exposure, weak crypto, insecure
  randomness, poor token handling, and missing rate limiting.
- Do not attack external services. Do not exfiltrate secrets. Do not make
  network calls except package-manager/security-audit commands if the
  environment allows them.
- Do not fix anything.

Deliverable: Create or return `codex-review/security-findings.md` with:

1. Executive summary
2. Threat model
3. Commands/tools run and results
4. Confirmed vulnerabilities
5. Security hardening opportunities
6. Dependency/security-audit findings
7. Prioritized remediation plan

Agent 3: Senior Architect Act as a senior software architect. Your goal is to
review the codebase structure and identify refactoring opportunities.

Tasks:

- Inspect the overall architecture, module boundaries, dependency direction,
  layering, state management, data access patterns, API boundaries, error
  handling, configuration, and deployment assumptions.
- Look for tight coupling, duplicated logic, overly large
  files/classes/functions, unclear abstractions, leaky boundaries, inconsistent
  patterns, dead code, circular dependencies, poor naming, fragile shared
  utilities, and unnecessary complexity.
- Identify performance, scalability, maintainability, observability, and
  extensibility risks.
- Compare the apparent implementation to the appΓÇÖs stated purpose in the README
  or docs.
- Propose refactors that are incremental and practical. Separate quick wins from
  larger architectural changes.
- Do not fix anything.

Deliverable: Create or return `codex-review/architecture-findings.md` with:

1. Executive summary
2. Current architecture overview
3. Major risks
4. Refactoring opportunities
5. Quick wins
6. Larger refactor proposals
7. Suggested sequencing / roadmap

Agent 4: Senior Project Manager / Product Reviewer Act as a senior project
manager and product-minded reviewer. Your goal is to identify opportunities to
improve app functionality, ease of use, onboarding, and user value.

Tasks:

- Infer the target user, primary user journeys, and core value proposition from
  the repo, docs, UI code, routes, screenshots, copy, tests, and examples.
- Review user flows for friction, confusing copy, missing empty states, missing
  loading states, unclear errors, accessibility gaps, onboarding gaps,
  documentation gaps, and unnecessary complexity.
- Look for app functionality improvements that would increase user value.
- Look for operational/product improvements: analytics/telemetry, feedback
  loops, supportability, admin/debug tooling, release readiness, docs, and
  acceptance criteria.
- Prioritize opportunities by user impact and implementation effort.
- Do not fix anything.

Deliverable: Create or return `codex-review/product-pm-findings.md` with:

1. Executive summary
2. Inferred product purpose and target users
3. Key user journeys
4. Usability/ease-of-use issues
5. Functionality improvement opportunities
6. Documentation/onboarding/support gaps
7. Prioritized roadmap: Now, Next, Later

After all 4 agents finish: Create or return a consolidated final report at
`codex-review/consolidated-review.md`.

The consolidated report should include:

1. Repo overview
2. Commands run across all agents
3. Top 10 highest-priority findings across all areas
4. Cross-functional themes
5. Duplicated or overlapping findings merged together
6. Recommended action plan:
   - Immediate fixes
   - Next sprint
   - Longer-term improvements
7. Risk matrix with severity, likelihood, impact, effort, and owner role
8. Appendix linking back to each agentΓÇÖs detailed report

Important constraints:

- Do not modify production source code.
- Do not create PRs unless I explicitly ask later.
- Prefer evidence-based findings over speculation.
- Include exact file paths and line numbers wherever possible.
- If a command fails because dependencies are missing or environment setup is
  incomplete, report the failure and suggest how to make the repo easier to
  test.
- If you cannot fully validate something, mark confidence as Medium or Low and
  explain what additional validation is needed.
- Wait for all four subagents to finish before giving the final consolidated
  answer.
