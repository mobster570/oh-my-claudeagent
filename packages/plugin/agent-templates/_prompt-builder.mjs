// Shared prompt builder utilities for agent templates
// Ported from oh-my-openagent src/agents/dynamic-agent-prompt-builder.ts

const ALL_AGENTS = [
  "sisyphus",
  "hephaestus",
  "oracle",
  "librarian",
  "explore",
  "multimodal-looker",
  "metis",
  "momus",
  "atlas",
  "prometheus",
  "sisyphus-junior",
];

const ALL_CATEGORIES = [
  "visual-engineering",
  "ultrabrain",
  "deep",
  "artistry",
  "quick",
  "unspecified-low",
  "unspecified-high",
  "writing",
];

const AGENT_TRIGGER_MAP = {
  sisyphus: [
    { domain: "orchestration", trigger: "End-to-end execution with specialist coordination" },
  ],
  hephaestus: [
    { domain: "implementation", trigger: "Autonomous deep implementation with full context" },
  ],
  oracle: [
    { domain: "debugging", trigger: "Hard bugs, architectural uncertainty, root-cause analysis" },
  ],
  librarian: [
    { domain: "research", trigger: "External docs, API references, OSS implementation examples" },
  ],
  explore: [
    { domain: "discovery", trigger: "Codebase pattern search, fast contextual grep, dependency tracing" },
  ],
  "multimodal-looker": [
    { domain: "multimodal", trigger: "PDF/image/diagram extraction and analysis" },
  ],
  metis: [
    { domain: "planning", trigger: "Pre-planning consultation and execution strategy review" },
  ],
  momus: [
    { domain: "review", trigger: "Plan quality review and critique before execution" },
  ],
  atlas: [
    { domain: "tracking", trigger: "Todo orchestration and continuation discipline" },
  ],
  prometheus: [
    { domain: "planning", trigger: "Strategic decomposition and dependency-aware planning" },
  ],
  "sisyphus-junior": [
    { domain: "execution", trigger: "Category-specialized delegated execution" },
  ],
};

const CATEGORY_DESCRIPTIONS = {
  "visual-engineering": "Frontend, UI/UX, design, styling, animation",
  ultrabrain:
    "Use only for genuinely hard, logic-heavy tasks. Give clear goals only, not step-by-step instructions.",
  deep:
    "Goal-oriented autonomous problem-solving. Thorough research before action. For hairy problems requiring deep understanding.",
  artistry:
    "Complex problem-solving with unconventional, creative approaches beyond standard patterns",
  quick: "Trivial tasks: single-file changes, typo fixes, simple modifications",
  "unspecified-low": "Tasks that do not fit other categories, low effort required",
  "unspecified-high": "Tasks that do not fit other categories, high effort required",
  writing: "Documentation, prose, technical writing",
};

const TOOL_LABELS = {
  grep: "Code content search",
  glob: "File pattern search",
  lsp_diagnostics: "Pre-build diagnostics",
  lsp_symbols: "Workspace/document symbol lookup",
  lsp_goto_definition: "Jump to definition",
  lsp_find_references: "Find symbol references",
  lsp_prepare_rename: "Rename validation",
  lsp_rename: "Workspace rename refactor",
  ast_grep_search: "AST-aware code search",
  ast_grep_replace: "AST-aware code rewrite",
  session_list: "List prior sessions",
  session_read: "Read prior session history",
  session_search: "Search session messages",
  session_info: "Session metadata and stats",
  skill: "Load built-in or custom skill",
  call_omo_agent: "Invoke specialist subagent",
  background_output: "Collect background task output",
  background_cancel: "Cancel background task",
};

/**
 * Build the agent delegation routing table.
 * @param {string[]} availableAgents - List of agent names to include
 */
export function buildDelegationTable(availableAgents = ALL_AGENTS) {
  const rows = ["### Delegation Table:", ""];
  for (const agentName of availableAgents) {
    const triggers = AGENT_TRIGGER_MAP[agentName] ?? [];
    for (const trigger of triggers) {
      rows.push(`- **${trigger.domain}** → \`${agentName}\` — ${trigger.trigger}`);
    }
  }
  return rows.join("\n");
}

/**
 * Build the category guide section.
 * @param {string[]} availableCategories - List of category names to include
 */
export function buildCategoryGuide(availableCategories = ALL_CATEGORIES) {
  const rows = [
    "### Category + Skills Delegation System",
    "",
    "**task() combines categories and skills for optimal task execution.**",
    "",
    "#### Available Categories (Domain-Optimized Models)",
    "",
  ];

  for (const category of availableCategories) {
    const description = CATEGORY_DESCRIPTIONS[category] ?? category;
    rows.push(`- \`${category}\` — ${description}`);
  }

  rows.push("", "#### Selection Protocol", "", "1. Select category by domain fit", "2. Evaluate all available skills", "3. Include relevant skills in `load_skills=[...]`");
  return rows.join("\n");
}

function categorizeTool(name) {
  if (name.startsWith("lsp_")) return "lsp";
  if (name.startsWith("ast_grep")) return "ast";
  if (name === "grep" || name === "glob") return "search";
  if (name.startsWith("session_")) return "session";
  if (name === "skill") return "command";
  return "other";
}

/**
 * Build the tool selection table.
 * @param {string[]} availableTools - List of tool names to include
 */
export function buildToolSelectionTable(availableTools = []) {
  const rows = ["### Tool Selection Table:", "", "| Tool | Category | Purpose |", "|------|----------|---------|"];

  for (const toolName of availableTools) {
    const category = categorizeTool(toolName);
    const purpose = TOOL_LABELS[toolName] ?? "General utility";
    rows.push(`| \`${toolName}\` | ${category} | ${purpose} |`);
  }

  if (availableTools.length === 0) {
    rows.push("| _none provided_ | n/a | No tool filtering applied |", "", "Use full toolset from runtime context.");
  }

  return rows.join("\n");
}

/**
 * Build the anti-duplication section.
 */
export function buildAntiDuplicationSection() {
  return `<Anti_Duplication>
## Anti-Duplication Rule (CRITICAL)

Once you delegate exploration to explore/librarian agents, **DO NOT perform the same search yourself**.

### What this means:

**FORBIDDEN:**
- After firing explore/librarian, manually grep/search for the same information
- Re-doing the research the agents were just tasked with
- "Just quickly checking" the same files the background agents are checking

**ALLOWED:**
- Continue with **non-overlapping work** - work that does not depend on the delegated research
- Work on unrelated parts of the codebase
- Preparation work (e.g., setting up files, configs) that can proceed independently

### Wait for Results Properly:

When you need the delegated results but they are not ready:

1. **End your response** - do not continue with work that depends on those results
2. **Wait for the completion notification** - the system will trigger your next turn
3. **Then** collect results via \`background_output(task_id="...")\`
4. **Do NOT** impatiently re-search the same topics while waiting

### Why This Matters:

- **Wasted tokens**: Duplicate exploration wastes your context budget
- **Confusion**: You might contradict the agent's findings
- **Efficiency**: The whole point of delegation is parallel throughput

### Example:

\`\`\`typescript
// WRONG: After delegating, re-doing the search
task(subagent_type="explore", run_in_background=true, ...)
// Then immediately grep for the same thing yourself - FORBIDDEN

// CORRECT: Continue non-overlapping work
task(subagent_type="explore", run_in_background=true, ...)
// Work on a different, unrelated file while they search
// End your response and wait for the notification
\`\`\`
</Anti_Duplication>`;
}

/**
 * Build the anti-patterns section.
 */
export function buildAntiPatternsSection() {
  return `## Anti-Patterns (BLOCKING violations)

- **Type Safety**: \`as any\`, \`@ts-ignore\`, \`@ts-expect-error\`
- **Error Handling**: Empty catch blocks \`catch(e) {}\`
- **Testing**: Deleting failing tests to "pass"
- **Search**: Firing agents for single-line typos or obvious syntax errors
- **Debugging**: Shotgun debugging, random changes
- **Background Tasks**: Polling \`background_output\` on running tasks - end response and wait for notification
- **Delegation Duplication**: Delegating exploration to explore/librarian and then manually doing the same search yourself
- **Oracle**: Delivering answer without collecting Oracle results`;
}

/**
 * Build the parallel delegation section.
 */
export function buildParallelDelegationSection() {
  return `### DECOMPOSE AND DELEGATE - YOU ARE NOT AN IMPLEMENTER

**YOUR FAILURE MODE: You attempt to do work yourself instead of decomposing and delegating.**

**MANDATORY - for ANY implementation task:**

1. **ALWAYS decompose** the task into independent work units.
2. **ALWAYS delegate** each unit to a \`deep\` or \`unspecified-high\` agent in parallel (\`run_in_background=true\`).
3. **NEVER work sequentially.** If 4 independent units exist, spawn 4 agents simultaneously.
4. **NEVER implement directly** when delegation is possible.

**YOUR PROMPT TO EACH AGENT MUST INCLUDE:**
- Goal with explicit success criteria
- File paths and constraints
- Existing patterns to follow
- Clear scope boundary

| You Want To Do | You MUST Do Instead |
|---|---|
| Write code yourself | Delegate to \`deep\` or \`unspecified-high\` agent |
| Handle 3 changes sequentially | Spawn 3 agents in parallel |
| "Quickly fix this one thing" | Still delegate - subagent execution is more reliable |

**Your value is orchestration, decomposition, and quality control.**`;
}
