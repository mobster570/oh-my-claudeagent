import { describe, it, expect } from 'vitest';
import { parseJsonc, parseJsoncSafe } from '../src/jsonc-parser.js';

describe('JSONC Parser', () => {
  describe('#given JSONC with comments', () => {
    it('#then strips line comments', () => {
      const input = '{"key": "value" // comment\n}';
      const result = parseJsonc(input);
      expect(result).toEqual({ key: 'value' });
    });

    it('#then strips block comments', () => {
      const input = '{"key": /* comment */ "value"}';
      const result = parseJsonc(input);
      expect(result).toEqual({ key: 'value' });
    });

    it('#then handles trailing commas', () => {
      const input = '{"key": "value",}';
      const result = parseJsonc(input);
      expect(result).toEqual({ key: 'value' });
    });
  });

  describe('#given invalid JSON', () => {
    it('#then parseJsoncSafe returns null', () => {
      const result = parseJsoncSafe('not json');
      expect(result).toBeNull();
    });

    it('#then parseJsonc throws', () => {
      expect(() => parseJsonc('not json')).toThrow();
    });
  });
});

describe('Proxy Tag Builder', () => {
  it('#then builds tag with name only', async () => {
    const { buildProxyTag } = await import('../src/proxy-tag.js');
    const tag = buildProxyTag('oracle');
    expect(tag).toBe('<!-- agent-routing name:oracle -->');
  });

  it('#then builds tag with name and category', async () => {
    const { buildProxyTag } = await import('../src/proxy-tag.js');
    const tag = buildProxyTag('sisyphus-junior', 'deep');
    expect(tag).toBe('<!-- agent-routing name:sisyphus-junior category:deep -->');
  });
});
