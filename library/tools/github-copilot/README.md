# GitHub Copilot kit

Drop-in configuration for [GitHub Copilot](https://github.com/features/copilot) in VS Code. Copy the `.github/` folder into the root of your repo.

## What's here

```
.github/
├── copilot-instructions.md     # repo-wide context / memory (loaded into every Copilot chat)
├── instructions/               # path-scoped rules — applied by file glob
│   ├── backend.instructions.md
│   ├── frontend.instructions.md
│   └── testing.instructions.md
├── prompts/                    # reusable prompts — run as /feature-build, /migration, etc.
│   ├── feature-build.prompt.md
│   ├── migration.prompt.md
│   ├── code-review.prompt.md
│   ├── multi-agent-review.prompt.md
│   ├── debug.prompt.md
│   ├── write-tests.prompt.md
│   └── document.prompt.md
└── chatmodes/                  # custom chat modes — the 6 shared review personas
    ├── architecture-reviewer.chatmode.md
    ├── developer-reviewer.chatmode.md
    ├── quality-reviewer.chatmode.md
    ├── security-reviewer.chatmode.md
    ├── project-manager-reviewer.chatmode.md
    └── business-analyst-reviewer.chatmode.md
```

## Use it

1. Copy `.github/` into your project root.
2. Edit `copilot-instructions.md` — replace the placeholders with your project's real details.
3. Adjust the `applyTo` globs in `instructions/*.instructions.md` to match your repo's layout.
4. Trim the prompts and chat modes you don't need.
5. In VS Code (Copilot Chat):
   - Repo and path-scoped instructions apply automatically — enable `github.copilot.chat.codeGeneration.useInstructionFiles`.
   - Run prompts from the chat box as `/feature-build`, `/migration`, `/code-review`, `/multi-agent-review`, `/debug`, `/write-tests`, `/document`.
   - `/multi-agent-review` walks through all six review perspectives sequentially (chat modes can't run in parallel) and writes findings under `review/`.
   - Pick a review persona from the chat mode dropdown (Architecture Reviewer, Security Reviewer, etc.).

## Source

These files render the tool-neutral content in [`../../shared/`](../../shared/) using Copilot's native VS Code conventions. Improve content there first, then update these wrappers.

| File here | Source |
|---|---|
| `.github/chatmodes/*.chatmode.md` | [`shared/agents/`](../../shared/agents/) + Copilot frontmatter |
| `.github/prompts/*.prompt.md` | [`shared/prompts/`](../../shared/prompts/) |
| `.github/instructions/*.instructions.md` | [`shared/standards/`](../../shared/standards/) |
| `.github/copilot-instructions.md` references | [`shared/standards/`](../../shared/standards/) |
