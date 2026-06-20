# Naming Plan

Generated on 2026-06-19 20:08:31

## Summary

| Action | Count |
|---|---:|
| alias | 32 |
| keep | 203 |
| rename-folder | 108 |

## Canonical Pattern

Canonical paths should follow `library/<category>/<target-ai>/<scope>/<filename>`.

## Proposed Renames

| Current Path | Proposed Canonical Path |
|---|---|
| library/agents/ai/by-stack/angular-typescript/AGENTS.md | library/agents/shared/angular-typescript/AGENTS.md |
| library/agents/ai/by-stack/dotnet-aspnet-core/AGENTS.md | library/agents/shared/dotnet-aspnet-core/AGENTS.md |
| library/agents/ai/by-stack/go-services/AGENTS.md | library/agents/shared/go-services/AGENTS.md |
| library/agents/ai/by-stack/nextjs-tailwind/AGENTS.md | library/agents/shared/nextjs-tailwind/AGENTS.md |
| library/agents/ai/by-stack/python-django/AGENTS.md | library/agents/shared/python-django/AGENTS.md |
| library/agents/ai/by-stack/python-fastapi/AGENTS.md | library/agents/shared/python-fastapi/AGENTS.md |
| library/agents/ai/by-stack/rust-axum/AGENTS.md | library/agents/shared/rust-axum/AGENTS.md |
| library/agents/ai/by-stack/typescript-react/AGENTS.md | library/agents/shared/typescript-react/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/angular-typescript/AGENTS.md | library/agents/augment/angular-typescript/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/dotnet-aspnet-core/AGENTS.md | library/agents/augment/dotnet-aspnet-core/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/go-services/AGENTS.md | library/agents/augment/go-services/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/nextjs-tailwind/AGENTS.md | library/agents/augment/nextjs-tailwind/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/python-django/AGENTS.md | library/agents/augment/python-django/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/python-fastapi/AGENTS.md | library/agents/augment/python-fastapi/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/rust-axum/AGENTS.md | library/agents/augment/rust-axum/AGENTS.md |
| library/agents/ai/by-tool-and-stack/augment/typescript-react/AGENTS.md | library/agents/augment/typescript-react/AGENTS.md |
| library/agents/ai/by-tool/augment/AGENTS.md | library/agents/augment/AGENTS.md |
| library/guidance/ai/by-tool-and-stack/continue/angular-typescript/.continue/rules/starter.md | library/guidance/continue/angular-typescript/starter.md |
| library/guidance/ai/by-tool-and-stack/continue/dotnet-aspnet-core/.continue/rules/starter.md | library/guidance/continue/dotnet-aspnet-core/starter.md |
| library/guidance/ai/by-tool-and-stack/continue/go-services/.continue/rules/starter.md | library/guidance/continue/go-services/starter.md |
| library/guidance/ai/by-tool-and-stack/continue/nextjs-tailwind/.continue/rules/starter.md | library/guidance/continue/nextjs-tailwind/starter.md |
| library/guidance/ai/by-tool-and-stack/continue/python-django/.continue/rules/starter.md | library/guidance/continue/python-django/starter.md |
| library/guidance/ai/by-tool-and-stack/continue/python-fastapi/.continue/rules/starter.md | library/guidance/continue/python-fastapi/starter.md |
| library/guidance/ai/by-tool-and-stack/continue/rust-axum/.continue/rules/starter.md | library/guidance/continue/rust-axum/starter.md |
| library/guidance/ai/by-tool-and-stack/continue/typescript-react/.continue/rules/starter.md | library/guidance/continue/typescript-react/starter.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/angular-typescript/.github/copilot-instructions.md | library/guidance/github-copilot/angular-typescript/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/dotnet-aspnet-core/.github/copilot-instructions.md | library/guidance/github-copilot/dotnet-aspnet-core/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/go-services/.github/copilot-instructions.md | library/guidance/github-copilot/go-services/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/nextjs-tailwind/.github/copilot-instructions.md | library/guidance/github-copilot/nextjs-tailwind/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/python-django/.github/copilot-instructions.md | library/guidance/github-copilot/python-django/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/python-fastapi/.github/copilot-instructions.md | library/guidance/github-copilot/python-fastapi/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/rust-axum/.github/copilot-instructions.md | library/guidance/github-copilot/rust-axum/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/github-copilot/typescript-react/.github/copilot-instructions.md | library/guidance/github-copilot/typescript-react/copilot-instructions.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/angular-typescript/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/angular-typescript/starter.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/dotnet-aspnet-core/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/dotnet-aspnet-core/starter.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/go-services/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/go-services/starter.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/nextjs-tailwind/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/nextjs-tailwind/starter.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/python-django/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/python-django/starter.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/python-fastapi/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/python-fastapi/starter.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/rust-axum/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/rust-axum/starter.md |
| library/guidance/ai/by-tool-and-stack/jetbrains-ai-assistant/typescript-react/.aiassistant/rules/starter.md | library/guidance/jetbrains-ai-assistant/typescript-react/starter.md |
| library/guidance/ai/by-tool/augment/.augment/commands/feature-build.md | library/guidance/augment/feature-build.md |
| library/guidance/ai/by-tool/augment/.augment/commands/migration.md | library/guidance/augment/migration.md |
| library/guidance/ai/by-tool/augment/.augment/commands/review.md | library/guidance/augment/review.md |
| library/guidance/ai/by-tool/augment/.augment/rules/backend.md | library/guidance/augment/backend.md |
| library/guidance/ai/by-tool/augment/.augment/rules/foundation.md | library/guidance/augment/foundation.md |
| library/guidance/ai/by-tool/augment/.augment/rules/frontend.md | library/guidance/augment/frontend.md |
| library/guidance/ai/by-tool/claude-code/.claude/agents/implementer.md | library/guidance/claude-code/implementer.md |
| library/guidance/ai/by-tool/claude-code/.claude/agents/planner.md | library/guidance/claude-code/planner.md |
| library/guidance/ai/by-tool/claude-code/.claude/agents/reviewer.md | library/guidance/claude-code/reviewer.md |
| library/guidance/ai/by-tool/continue/.continue/rules/backend.md | library/guidance/continue/backend.md |
| library/guidance/ai/by-tool/continue/.continue/rules/foundation.md | library/guidance/continue/foundation.md |
| library/guidance/ai/by-tool/continue/.continue/rules/frontend.md | library/guidance/continue/frontend.md |
| library/guidance/ai/by-tool/github-copilot/.github/agents/implementer.agent.md | library/guidance/github-copilot/implementer.agent.md |
| library/guidance/ai/by-tool/github-copilot/.github/agents/planner.agent.md | library/guidance/github-copilot/planner.agent.md |
| library/guidance/ai/by-tool/github-copilot/.github/agents/reviewer.agent.md | library/guidance/github-copilot/reviewer.agent.md |
| library/guidance/ai/by-tool/github-copilot/.github/copilot-instructions.md | library/guidance/github-copilot/copilot-instructions.md |
| library/guidance/ai/by-tool/github-copilot/.github/instructions/backend.instructions.md | library/guidance/github-copilot/backend.instructions.md |
| library/guidance/ai/by-tool/github-copilot/.github/instructions/frontend.instructions.md | library/guidance/github-copilot/frontend.instructions.md |
| library/guidance/ai/by-tool/github-copilot/.github/instructions/testing.instructions.md | library/guidance/github-copilot/testing.instructions.md |
| library/guidance/ai/by-tool/jetbrains-ai-assistant/.aiassistant/rules/backend.md | library/guidance/jetbrains-ai-assistant/backend.md |
| library/guidance/ai/by-tool/jetbrains-ai-assistant/.aiassistant/rules/foundation.md | library/guidance/jetbrains-ai-assistant/foundation.md |
| library/guidance/ai/by-tool/jetbrains-ai-assistant/.aiassistant/rules/frontend.md | library/guidance/jetbrains-ai-assistant/frontend.md |
| library/guidance/ai/by-tool/windsurf/.windsurf/rules/backend.md | library/guidance/windsurf/backend.md |
| library/guidance/ai/by-tool/windsurf/.windsurf/rules/foundation.md | library/guidance/windsurf/foundation.md |
| library/guidance/ai/by-tool/windsurf/.windsurf/rules/frontend.md | library/guidance/windsurf/frontend.md |
| library/instructions/ai/by-stack/angular-typescript/CLAUDE.md | library/instructions/shared/angular-typescript/CLAUDE.md |
| library/instructions/ai/by-stack/dotnet-aspnet-core/CLAUDE.md | library/instructions/shared/dotnet-aspnet-core/CLAUDE.md |
| library/instructions/ai/by-stack/go-services/CLAUDE.md | library/instructions/shared/go-services/CLAUDE.md |
| library/instructions/ai/by-stack/nextjs-tailwind/CLAUDE.md | library/instructions/shared/nextjs-tailwind/CLAUDE.md |
| library/instructions/ai/by-stack/python-django/CLAUDE.md | library/instructions/shared/python-django/CLAUDE.md |
| library/instructions/ai/by-stack/python-fastapi/CLAUDE.md | library/instructions/shared/python-fastapi/CLAUDE.md |
| library/instructions/ai/by-stack/rust-axum/CLAUDE.md | library/instructions/shared/rust-axum/CLAUDE.md |
| library/instructions/ai/by-stack/typescript-react/CLAUDE.md | library/instructions/shared/typescript-react/CLAUDE.md |
| library/instructions/ai/by-tool-and-stack/claude-code/angular-typescript/CLAUDE.md | library/instructions/claude-code/angular-typescript/CLAUDE.md |
| library/instructions/ai/by-tool-and-stack/claude-code/dotnet-aspnet-core/CLAUDE.md | library/instructions/claude-code/dotnet-aspnet-core/CLAUDE.md |
| library/instructions/ai/by-tool-and-stack/claude-code/go-services/CLAUDE.md | library/instructions/claude-code/go-services/CLAUDE.md |
| library/instructions/ai/by-tool-and-stack/claude-code/nextjs-tailwind/CLAUDE.md | library/instructions/claude-code/nextjs-tailwind/CLAUDE.md |
| library/instructions/ai/by-tool-and-stack/claude-code/python-django/CLAUDE.md | library/instructions/claude-code/python-django/CLAUDE.md |
| library/instructions/ai/by-tool-and-stack/claude-code/python-fastapi/CLAUDE.md | library/instructions/claude-code/python-fastapi/CLAUDE.md |

## Notes

- `keep` means the current path already fits the canonical pattern.
- `alias` means the file is already a provenance-preserving pointer.
- `rename-folder` means the folder hierarchy can be normalized without changing the file role.
