import { describe, it, expect } from 'vitest';
import { loadConfig, mergeConfigs, validateConfig } from '../../packages/shared/src/config/index.js';

describe('Config Integration', () => {
  describe('#given user and project configs', () => {
    it('#then merges correctly with set union for disabled arrays', () => {
      const user = { disabled_hooks: ['hook-a'], default_agent: 'sisyphus' };
      const project = { disabled_hooks: ['hook-b'], default_agent: 'atlas' };
      const merged = mergeConfigs(user, project);
      expect(merged.default_agent).toBe('atlas');
      expect(merged.disabled_hooks).toContain('hook-a');
      expect(merged.disabled_hooks).toContain('hook-b');
    });

    it('#then validates merged config', () => {
      const merged = mergeConfigs({}, {});
      const result = validateConfig(merged);
      expect(result.success).toBe(true);
    });
  });

  describe('#given loadConfig', () => {
    it('#then loads config from cwd without errors', () => {
      // Should not throw even if no config files exist
      expect(() => loadConfig(process.cwd())).not.toThrow();
    });
  });
});
