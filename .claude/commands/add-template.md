---
description: Add an app template under library/app-templates/<type>/<tech>/
argument-hint: "<app-type> <technology>  e.g. 'api-service rust-axum'"
---

Add an app template: $ARGUMENTS

1. Pick the app type (`web-app`, `api-service`, `cli`, `mobile`, or a new one) and technology.
2. Read an existing template for the pattern — e.g. [`library/app-templates/api-service/fastapi/`](../../library/app-templates/api-service/fastapi/).
3. Create `library/app-templates/<type>/<tech>/`:
   - `README.md` — scaffold command, recommended project layout, stack-specific guidance, and how to wire up an AI tool kit.
   - `AGENTS.md` — a stack-tuned context file: Stack, Commands, Conventions, Do/avoid, Guardrails. Keep it aligned with [`library/shared/standards/`](../../library/shared/standards/) and focused on what's *stack-specific*.
4. Flip the row from "planned" to "built" (or add a new row) in the catalog table in [`library/app-templates/README.md`](../../library/app-templates/README.md).
