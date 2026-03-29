import { describe, it, expect } from 'vitest';
import { resolveServerForFile } from '../src/lib/lsp/server-resolution.js';
import { LANGUAGE_MAPPINGS } from '../src/lib/lsp/language-mappings.js';

describe('LSP Infrastructure', () => {
  describe('#given server resolution', () => {
    it('#then resolves TypeScript server for .ts files', () => {
      const server = resolveServerForFile('/path/to/file.ts');
      expect(server).toBeDefined();
      expect(server?.language).toBe('typescript');
    });

    it('#then resolves Python server for .py files', () => {
      const server = resolveServerForFile('/path/to/file.py');
      expect(server).toBeDefined();
      expect(server?.language).toBe('python');
    });

    it('#then returns null for unknown extensions', () => {
      const server = resolveServerForFile('/path/to/file.xyz');
      expect(server).toBeNull();
    });
  });

  describe('#given language mappings', () => {
    it('#then has TypeScript mapping', () => {
      expect(LANGUAGE_MAPPINGS['typescript']).toBeDefined();
    });

    it('#then has Python mapping', () => {
      expect(LANGUAGE_MAPPINGS['python']).toBeDefined();
    });

    it('#then has at least 20 language mappings', () => {
      expect(Object.keys(LANGUAGE_MAPPINGS).length).toBeGreaterThanOrEqual(20);
    });
  });
});
