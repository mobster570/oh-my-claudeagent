# oh-my-claudeagent — Claude Code Plugin

## Project Structure

```
oh-my-claudeagent/
├── packages/
│   ├── shared/          # Config, boulder state, JSONC parser, proxy tag
│   ├── plugin/          # Claude Code plugin (hooks, agents, skills)
│   │   ├── .claude-plugin/  # plugin.json
│   │   ├── hooks/           # hooks.json
│   │   ├── scripts/         # 9 hook scripts (.mjs)
│   │   ├── agent-templates/ # 19 agent templates (.mjs)
│   │   ├── agents/          # Generated agent .md files (gitignored)
│   │   └── skills/          # 14 SKILL.md files
│   ├── mcp-server/      # 15 MCP tools (LSP, AST-Grep, Boulder)
│   └── cli/             # CLI launcher (oh-my-claudeagent start)
├── test/
│   └── integration/     # End-to-end integration tests
└── CLAUDE.md            # This file
```

## Build Commands

```bash
npm install                    # Install all dependencies
npm run build                  # Build all packages
npm test                       # Run all tests (vitest)
npm run typecheck              # TypeScript type check (tsc --noEmit)

# Individual packages
npm run build -w packages/shared
npm run build -w packages/mcp-server
npm run build -w packages/cli

# Generate agent files
node packages/plugin/agent-templates/_render.mjs --all
```

## Conventions

- **Runtime**: Node.js only (ESM .mjs for hook scripts, .ts for TypeScript packages)
- **TypeScript**: strict mode, ESNext, NodeNext moduleResolution
- **Test framework**: Vitest (given/when/then style with nested describe)
- **Module**: NodeNext — all imports use .js extension (even for .ts source files)
- **Windows ESM**: Use `pathToFileURL(path).href` for absolute path imports
- **Hook scripts**: ESM .mjs files, no build step, import from `scripts/lib/`
- **Agent templates**: ESM .mjs files, export `default(config)` function

## Anti-Patterns

- No Bun APIs — Node.js only
- No catch-all files (utils.ts, helpers.ts, service.ts)
- No in-memory state in hook scripts — all state in .sisyphus/state/
- No `as any`, `@ts-ignore`, `@ts-expect-error`
- No empty catch blocks
- No AGENTS.md references — use CLAUDE.md

## State Management

Boulder state lives in `.sisyphus/`:
- `boulder.json` — active plan state
- `plans/` — plan markdown files
- `notepads/` — per-plan notepad files
- `rules/` — project rules injected by pre-tool-use hook
- `state/` — per-session state (agent tracking, failure counts)
- `evidence/` — QA evidence files

## Hook Scripts

9 hook scripts in `packages/plugin/scripts/`:
- `session-start.mjs` — injects boulder context on session start
- `pre-compact.mjs` — preserves state before compaction
- `subagent-start.mjs` — tracks active subagent
- `user-prompt-submit.mjs` — keyword detection (ultrawork, search, analyze)
- `pre-tool-use.mjs` — bash guard, rules injector, prometheus guard
- `permission-request.mjs` — atlas path enforcement, read-only agent guard
- `post-tool-use.mjs` — comment checker, delegation reminder
- `post-tool-use-failure.mjs` — edit error recovery, JSON error recovery
- `stop.mjs` — boulder continuation with exponential backoff
