import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';

import { uriToPath } from './wrapper.js';
import type { TextEdit, WorkspaceEdit } from './types.js';

export interface ApplyResult {
  success: boolean;
  filesModified: string[];
  totalEdits: number;
  errors: string[];
}

function applyTextEditsToFile(filePath: string, edits: TextEdit[]): { success: true; editCount: number } | { success: false; editCount: 0; error: string } {
  try {
    const lines = readFileSync(filePath, 'utf-8').split('\n');
    const sortedEdits = [...edits].sort((a, b) => {
      if (b.range.start.line !== a.range.start.line) {
        return b.range.start.line - a.range.start.line;
      }
      return b.range.start.character - a.range.start.character;
    });

    for (const edit of sortedEdits) {
      const { line: startLine, character: startChar } = edit.range.start;
      const { line: endLine, character: endChar } = edit.range.end;
      if (startLine === endLine) {
        const line = lines[startLine] ?? '';
        lines[startLine] = `${line.substring(0, startChar)}${edit.newText}${line.substring(endChar)}`;
        continue;
      }
      const firstLine = lines[startLine] ?? '';
      const lastLine = lines[endLine] ?? '';
      const replacement = `${firstLine.substring(0, startChar)}${edit.newText}${lastLine.substring(endChar)}`;
      lines.splice(startLine, endLine - startLine + 1, ...replacement.split('\n'));
    }

    writeFileSync(filePath, lines.join('\n'), 'utf-8');
    return { success: true, editCount: edits.length };
  } catch (error) {
    return { success: false, editCount: 0, error: error instanceof Error ? error.message : String(error) };
  }
}

export function applyWorkspaceEdit(edit: WorkspaceEdit | null): ApplyResult {
  if (!edit) {
    return { success: false, filesModified: [], totalEdits: 0, errors: ['No edit provided'] };
  }

  const result: ApplyResult = { success: true, filesModified: [], totalEdits: 0, errors: [] };

  if (edit.changes) {
    for (const [uri, edits] of Object.entries(edit.changes)) {
      const filePath = uriToPath(uri);
      const applyResult = applyTextEditsToFile(filePath, edits);
      if (applyResult.success) {
        result.filesModified.push(filePath);
        result.totalEdits += applyResult.editCount;
      } else {
        result.success = false;
        result.errors.push(`${filePath}: ${applyResult.error}`);
      }
    }
  }

  if (edit.documentChanges) {
    for (const change of edit.documentChanges) {
      if ('kind' in change) {
        try {
          if (change.kind === 'create') {
            const filePath = uriToPath(change.uri);
            writeFileSync(filePath, '', 'utf-8');
            result.filesModified.push(filePath);
          } else if (change.kind === 'rename') {
            const oldPath = uriToPath(change.oldUri);
            const newPath = uriToPath(change.newUri);
            writeFileSync(newPath, readFileSync(oldPath, 'utf-8'), 'utf-8');
            unlinkSync(oldPath);
            result.filesModified.push(newPath);
          } else if (change.kind === 'delete') {
            const filePath = uriToPath(change.uri);
            unlinkSync(filePath);
            result.filesModified.push(filePath);
          }
        } catch (error) {
          result.success = false;
          result.errors.push(`${change.kind} failed: ${error instanceof Error ? error.message : String(error)}`);
        }
        continue;
      }

      const filePath = uriToPath(change.textDocument.uri);
      const applyResult = applyTextEditsToFile(filePath, change.edits);
      if (applyResult.success) {
        result.filesModified.push(filePath);
        result.totalEdits += applyResult.editCount;
      } else {
        result.success = false;
        result.errors.push(`${filePath}: ${applyResult.error}`);
      }
    }
  }

  return result;
}
