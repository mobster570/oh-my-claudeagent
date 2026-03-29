import type { OhMyClaudeAgentConfig } from './schema.js';

type PartialConfig = Partial<OhMyClaudeAgentConfig>;

const DISABLED_ARRAY_KEYS = [
  'disabled_agents',
  'disabled_hooks',
  'disabled_skills',
  'disabled_tools',
  'disabled_mcps',
] as const;

const DEEP_MERGE_KEYS = ['agents', 'categories'] as const;

function deepMergeObjects<T extends Record<string, unknown>>(base: T, override: Partial<T>): T {
  const result = { ...base };
  for (const key of Object.keys(override) as (keyof T)[]) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (
      baseVal !== null &&
      overrideVal !== null &&
      typeof baseVal === 'object' &&
      typeof overrideVal === 'object' &&
      !Array.isArray(baseVal) &&
      !Array.isArray(overrideVal)
    ) {
      result[key] = deepMergeObjects(
        baseVal as Record<string, unknown>,
        overrideVal as Record<string, unknown>
      ) as T[keyof T];
    } else if (overrideVal !== undefined) {
      result[key] = overrideVal as T[keyof T];
    }
  }
  return result;
}

export function mergeConfigs(user: PartialConfig, project: PartialConfig): PartialConfig {
  const result: Record<string, unknown> = { ...user };

  for (const key of Object.keys(project)) {
    const projectVal = (project as Record<string, unknown>)[key];
    if (projectVal === undefined) continue;

    if ((DISABLED_ARRAY_KEYS as readonly string[]).includes(key)) {
      const userArr = ((user as Record<string, unknown>)[key] as string[] | undefined) ?? [];
      const projectArr = projectVal as string[];
      result[key] = [...new Set([...userArr, ...projectArr])];
      continue;
    }

    if ((DEEP_MERGE_KEYS as readonly string[]).includes(key)) {
      const userObj = ((user as Record<string, unknown>)[key] as Record<string, unknown> | undefined) ?? {};
      const projectObj = projectVal as Record<string, unknown>;
      result[key] = deepMergeObjects(userObj, projectObj);
      continue;
    }

    result[key] = projectVal;
  }

  return result as PartialConfig;
}
