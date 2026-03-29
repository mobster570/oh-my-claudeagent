import { describe, it, expect } from 'vitest';
import { lspGotoDefinitionSchema } from '../src/tools/lsp/goto-definition.js';
import { lspFindReferencesSchema } from '../src/tools/lsp/find-references.js';
import { lspSymbolsSchema } from '../src/tools/lsp/symbols.js';
import { lspDiagnosticsSchema } from '../src/tools/lsp/diagnostics.js';
import { lspPrepareRenameSchema, lspRenameSchema } from '../src/tools/lsp/rename.js';

describe('LSP Tool Schemas', () => {
  it('#then goto-definition schema validates correctly', () => {
    const result = lspGotoDefinitionSchema.safeParse({
      filePath: '/path/to/file.ts',
      line: 1,
      character: 0,
    });
    expect(result.success).toBe(true);
  });

  it('#then find-references schema validates correctly', () => {
    const result = lspFindReferencesSchema.safeParse({
      filePath: '/path/to/file.ts',
      line: 1,
      character: 0,
    });
    expect(result.success).toBe(true);
  });

  it('#then symbols schema validates correctly', () => {
    const result = lspSymbolsSchema.safeParse({
      filePath: '/path/to/file.ts',
      scope: 'document',
    });
    expect(result.success).toBe(true);
  });

  it('#then diagnostics schema validates correctly', () => {
    const result = lspDiagnosticsSchema.safeParse({
      filePath: '/path/to/file.ts',
    });
    expect(result.success).toBe(true);
  });

  it('#then rename schema validates correctly', () => {
    const result = lspRenameSchema.safeParse({
      filePath: '/path/to/file.ts',
      line: 1,
      character: 0,
      newName: 'newFunctionName',
    });
    expect(result.success).toBe(true);
  });

  it('#then prepare-rename schema validates correctly', () => {
    const result = lspPrepareRenameSchema.safeParse({
      filePath: '/path/to/file.ts',
      line: 1,
      character: 0,
    });
    expect(result.success).toBe(true);
  });

  it('#then goto-definition schema rejects invalid line (0-based)', () => {
    const result = lspGotoDefinitionSchema.safeParse({
      filePath: '/path/to/file.ts',
      line: 0,
      character: 0,
    });
    expect(result.success).toBe(false);
  });

  it('#then find-references schema accepts optional includeDeclaration', () => {
    const result = lspFindReferencesSchema.safeParse({
      filePath: '/path/to/file.ts',
      line: 10,
      character: 5,
      includeDeclaration: false,
    });
    expect(result.success).toBe(true);
  });

  it('#then symbols schema accepts workspace scope with query', () => {
    const result = lspSymbolsSchema.safeParse({
      filePath: '/path/to/file.ts',
      scope: 'workspace',
      query: 'MyClass',
      limit: 20,
    });
    expect(result.success).toBe(true);
  });

  it('#then diagnostics schema accepts severity filter', () => {
    const result = lspDiagnosticsSchema.safeParse({
      filePath: '/path/to/file.ts',
      severity: 'error',
      extension: '.ts',
    });
    expect(result.success).toBe(true);
  });
});
