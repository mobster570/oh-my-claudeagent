import { describe, it, expect } from 'vitest';
import { astGrepSearchSchema } from '../src/tools/ast/search.js';
import { astGrepReplaceSchema } from '../src/tools/ast/replace.js';
import { SUPPORTED_LANGUAGES } from '../src/lib/ast-grep/language-support.js';

describe('AST-Grep Tools', () => {
  it('#then search schema validates correctly', () => {
    const result = astGrepSearchSchema.safeParse({
      pattern: 'console.log($MSG)',
      lang: 'typescript',
    });
    expect(result.success).toBe(true);
  });

  it('#then replace schema validates correctly', () => {
    const result = astGrepReplaceSchema.safeParse({
      pattern: 'console.log($MSG)',
      rewrite: 'logger.info($MSG)',
      lang: 'typescript',
    });
    expect(result.success).toBe(true);
  });

  it('#then has at least 20 supported languages', () => {
    expect(SUPPORTED_LANGUAGES.length).toBeGreaterThanOrEqual(20);
  });

  it('#then TypeScript is a supported language', () => {
    expect(SUPPORTED_LANGUAGES).toContain('typescript');
  });

  it('#then search schema rejects missing pattern', () => {
    const result = astGrepSearchSchema.safeParse({
      lang: 'typescript',
    });
    expect(result.success).toBe(false);
  });

  it('#then search schema rejects missing lang', () => {
    const result = astGrepSearchSchema.safeParse({
      pattern: 'console.log($MSG)',
    });
    expect(result.success).toBe(false);
  });

  it('#then replace schema rejects missing rewrite', () => {
    const result = astGrepReplaceSchema.safeParse({
      pattern: 'console.log($MSG)',
      lang: 'typescript',
    });
    expect(result.success).toBe(false);
  });

  it('#then replace schema defaults dryRun to true', () => {
    const result = astGrepReplaceSchema.safeParse({
      pattern: 'console.log($MSG)',
      rewrite: 'logger.info($MSG)',
      lang: 'typescript',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dryRun).toBe(true);
    }
  });

  it('#then search schema accepts optional paths and globs', () => {
    const result = astGrepSearchSchema.safeParse({
      pattern: 'console.log($MSG)',
      lang: 'javascript',
      paths: ['src/', 'lib/'],
      globs: ['**/*.ts', '!**/*.test.ts'],
      context: 3,
    });
    expect(result.success).toBe(true);
  });

  it('#then has exactly 25 supported languages', () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(25);
  });
});
