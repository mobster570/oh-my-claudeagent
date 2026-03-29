import { z } from 'zod';

const AgentOverrideSchema = z.object({
  prompt: z.string().optional(),
  prompt_append: z.string().optional(),
  disable: z.boolean().optional(),
}).strict();

const CategoryOverrideSchema = z.object({
  prompt_append: z.string().optional(),
}).strict();

const CommentCheckerConfigSchema = z.object({
  enabled: z.boolean().default(true),
}).default({});

const GitMasterConfigSchema = z.object({
  enabled: z.boolean().default(true),
}).default({});

const RalphLoopConfigSchema = z.object({
  max_iterations: z.number().int().positive().default(50),
}).default({});

export const OhMyClaudeAgentConfigSchema = z.object({
  default_agent: z.string().default('sisyphus'),
  disabled_agents: z.array(z.string()).default([]),
  disabled_hooks: z.array(z.string()).default([]),
  disabled_skills: z.array(z.string()).default([]),
  disabled_tools: z.array(z.string()).default([]),
  disabled_mcps: z.array(z.string()).default([]),
  agents: z.record(z.string(), AgentOverrideSchema).default({}),
  categories: z.record(z.string(), CategoryOverrideSchema).default({}),
  comment_checker: CommentCheckerConfigSchema,
  git_master: GitMasterConfigSchema,
  ralph_loop: RalphLoopConfigSchema,
}).default({});

export type OhMyClaudeAgentConfig = z.infer<typeof OhMyClaudeAgentConfigSchema>;
export type AgentOverride = z.infer<typeof AgentOverrideSchema>;
export type CategoryOverride = z.infer<typeof CategoryOverrideSchema>;

export function validateConfig(input: unknown): z.SafeParseReturnType<unknown, OhMyClaudeAgentConfig> {
  return OhMyClaudeAgentConfigSchema.safeParse(input);
}

export function getDefaultConfig(): OhMyClaudeAgentConfig {
  return OhMyClaudeAgentConfigSchema.parse({});
}
