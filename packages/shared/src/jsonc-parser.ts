import * as jsoncParser from 'jsonc-parser';
import { readFileSync, existsSync } from 'node:fs';

export function parseJsonc(text: string): unknown {
  const errors: jsoncParser.ParseError[] = [];
  const result = jsoncParser.parse(text, errors, {
    allowTrailingComma: true,
    disallowComments: false,
  });
  if (errors.length > 0) {
    throw new Error(`JSONC parse error: ${errors.map(e => `${e.error} at offset ${e.offset}`).join(', ')}`);
  }
  return result;
}

export function parseJsoncSafe(text: string): unknown | null {
  try {
    return parseJsonc(text);
  } catch {
    return null;
  }
}

export function readJsoncFile(filePath: string): unknown | null {
  if (!existsSync(filePath)) {
    return null;
  }
  try {
    const content = readFileSync(filePath, 'utf-8');
    return parseJsoncSafe(content);
  } catch {
    return null;
  }
}
