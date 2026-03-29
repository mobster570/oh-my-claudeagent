---
name: setup
description: "Set up oh-my-claudeagent: generate agent files, configure MCPs, validate installation. Use when: 'setup oh-my-claudeagent', 'generate agents', 'install oh-my-claudeagent', 'configure agents'"
---

# oh-my-claudeagent Setup

You are setting up oh-my-claudeagent. Follow these steps:

## Step 1: Check Current State

Check if agent files already exist:
```bash
ls packages/plugin/agents/*.md 2>/dev/null | wc -l
```

If files exist, ask the user if they want to regenerate them.

## Step 2: Generate Agent Files

Run the rendering engine to generate all 19 agent .md files:

!`node ${CLAUDE_SKILL_DIR}/../../agent-templates/_render.mjs --all`

This generates:
- 11 mythological agents: sisyphus, hephaestus, oracle, librarian, explore, multimodal-looker, metis, momus, atlas, prometheus, sisyphus-junior
- 8 category agents: visual-engineering, ultrabrain, deep, artistry, quick, unspecified-low, unspecified-high, writing

## Step 3: Verify Generation

Verify all 19 agent files were generated:
```bash
ls packages/plugin/agents/*.md | wc -l
```

Expected: 19 files

Check each agent has a proxy routing tag:
```bash
grep -l "agent-routing" packages/plugin/agents/*.md | wc -l
```

Expected: 19 files with routing tags

## Step 4: Optional MCP Configuration

If the user wants to configure built-in MCPs (websearch, context7, grep_app), create or update `.mcp.json` in the project root with the desired MCP servers.

## Step 5: Report

Report the setup results:
- List generated agents
- Note any disabled agents (from config)
- Confirm MCP status

## Notes

- This skill is idempotent and safe to re-run (overwrites existing .md files)
- Agent files are gitignored (packages/plugin/agents/*.md)
- To customize agents, edit `.claude/oh-my-claudeagent.jsonc` and re-run setup
- Config locations:
  - User: `~/.config/claude/oh-my-claudeagent.jsonc`
  - Project: `.claude/oh-my-claudeagent.jsonc`
