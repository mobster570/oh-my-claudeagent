# oh-my-claudeagent

A Claude Code plugin that ports the core features of oh-my-openagent, enabling multi-agent orchestration with mythological naming, boulder continuation, and model routing via proxy.

## Installation

### Quick Start

1. Clone this repository
2. Install dependencies: `npm install`
3. Build all packages: `npm run build`
4. Generate agent files: `node packages/plugin/agent-templates/_render.mjs --all`
5. Load the plugin in Claude Code: `claude --plugin-dir packages/plugin`

### CLI Launcher

```bash
npx oh-my-claudeagent start [--agent NAME]
```

## Agents

### Mythological Agents (11)

| Agent | Description |
|-------|-------------|
| sisyphus | Master Orchestrator — coordinates agents, delegates tasks |
| hephaestus | Autonomous deep worker — independent problem-solving |
| oracle | Read-only consultation — architecture, debugging |
| librarian | Codebase understanding — multi-repo analysis |
| explore | Fast codebase grep — contextual search |
| multimodal-looker | Media file analysis — PDFs, images, diagrams |
| metis | Pre-planning consultant — identifies ambiguities |
| momus | Expert reviewer — evaluates work plans |
| atlas | Todo orchestrator — manages .sisyphus/plans/ |
| prometheus | Strategic planner — interview mode planning |
| sisyphus-junior | Category executor — domain-specific tasks |

### Category Agents (8)

| Category | Use For |
|----------|---------|
| visual-engineering | Frontend, UI/UX, design, styling |
| ultrabrain | Hard logic, architecture decisions |
| deep | Autonomous research + execution |
| artistry | Creative, unconventional approaches |
| quick | Single-file changes, typos |
| unspecified-low | Low-effort miscellaneous tasks |
| unspecified-high | High-effort miscellaneous tasks |
| writing | Documentation, prose |

## Skills

| Skill | Description |
|-------|-------------|
| setup | Generate agent files, configure MCPs |
| git-master | Atomic commits, rebase, history search |
| frontend-ui-ux | Design-first UI development |
| ralph-loop | Self-referential dev loop |
| ulw-loop | Ultrawork variant with unlimited iterations |
| cancel-ralph | Cancel active loop |
| stop-continuation | Stop all continuation |
| init-deep | Generate hierarchical CLAUDE.md files |
| refactor | Intelligent refactoring with LSP + AST-grep |
| start-work | Start Sisyphus work session from plan |
| handoff | Create context summary for new session |
| ultrawork | Maximum effort mode |
| search | Comprehensive search mode |
| analyze | Deep analysis mode |

## Configuration

Config files (JSONC format):
- User: `~/.config/claude/oh-my-claudeagent.jsonc`
- Project: `.claude/oh-my-claudeagent.jsonc`

Key fields:
- `default_agent`: Default agent to use (default: "sisyphus")
- `disabled_agents`: List of agents to disable
- `disabled_hooks`: List of hooks to disable
- `agents`: Per-agent overrides (prompt, prompt_append, disable)
- `categories`: Per-category overrides (prompt_append)

## Model Routing

Agents include proxy routing tags: `<!-- agent-routing name:xxx [category:yyy] -->`

These tags are read by a proxy at `ANTHROPIC_BASE_URL` to route requests to the appropriate model.

## Build

```bash
npm install          # Install dependencies
npm run build        # Build all packages
npm test             # Run all tests
npm run typecheck    # TypeScript type check
```

## MCP Tools

The plugin includes 15 MCP tools:
- **LSP**: goto-definition, find-references, symbols, diagnostics, prepare-rename, rename
- **AST-Grep**: search, replace
- **Boulder/Notepad**: boulder_read, boulder_write, boulder_clear, plan_progress, plan_list, notepad_read, notepad_write
