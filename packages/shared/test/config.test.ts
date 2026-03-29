import { describe, it, expect } from 'vitest';
import { mergeConfigs } from '../src/config/merger.js';
import { validateConfig } from '../src/config/schema.js';

describe('Config Merger', () => {
  describe('#given user and project configs', () => {
    describe('#when merging', () => {
      it('#then project overrides scalar values', () => {
        const user = { default_agent: 'sisyphus' };
        const project = { default_agent: 'atlas' };
        const merged = mergeConfigs(user, project);
        expect(merged.default_agent).toBe('atlas');
      });

      it('#then disabled_* arrays use set union', () => {
        const user = { disabled_hooks: ['hook-a'] };
        const project = { disabled_hooks: ['hook-b'] };
        const merged = mergeConfigs(user, project);
        expect(merged.disabled_hooks).toContain('hook-a');
        expect(merged.disabled_hooks).toContain('hook-b');
        expect(merged.disabled_hooks).toHaveLength(2);
      });

      it('#then disabled_* arrays deduplicate', () => {
        const user = { disabled_hooks: ['hook-a', 'hook-b'] };
        const project = { disabled_hooks: ['hook-b', 'hook-c'] };
        const merged = mergeConfigs(user, project);
        expect(merged.disabled_hooks).toHaveLength(3);
      });

      it('#then agents are deep merged', () => {
        const user = { agents: { oracle: { prompt_append: 'user extra' } } };
        const project = { agents: { oracle: { disable: true } } };
        const merged = mergeConfigs(user, project);
        expect(merged.agents?.oracle?.prompt_append).toBe('user extra');
        expect(merged.agents?.oracle?.disable).toBe(true);
      });

      it('#then project agent fields override user agent fields', () => {
        const user = { agents: { oracle: { prompt_append: 'user extra' } } };
        const project = { agents: { oracle: { prompt_append: 'project extra' } } };
        const merged = mergeConfigs(user, project);
        expect(merged.agents?.oracle?.prompt_append).toBe('project extra');
      });
    });
  });

  describe('#given empty configs', () => {
    it('#then merging two empty configs returns defaults', () => {
      const merged = mergeConfigs({}, {});
      expect(merged).toBeDefined();
    });
  });
});

describe('Config Schema', () => {
  it('#then validates valid config', () => {
    const result = validateConfig({ default_agent: 'sisyphus' });
    expect(result.success).toBe(true);
  });

  it('#then rejects invalid config', () => {
    const result = validateConfig({ default_agent: 123 });
    expect(result.success).toBe(false);
  });

  it('#then fills defaults for empty config', () => {
    const result = validateConfig({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.disabled_agents).toEqual([]);
      expect(result.data.disabled_hooks).toEqual([]);
    }
  });
});
