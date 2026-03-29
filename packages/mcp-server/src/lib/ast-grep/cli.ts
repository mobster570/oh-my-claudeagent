import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { getSgCliPath } from './binary-path.js';
import { createSgResultFromStdout } from './output-parser.js';
import { formatReplaceResult, formatSearchResult } from './result-formatter.js';
import { DEFAULT_TIMEOUT_MS } from './language-support.js';
import type { CliLanguage, SgResult } from './types.js';

export interface RunOptions {
  pattern: string;
  lang: CliLanguage;
  paths?: string[];
  globs?: string[];
  rewrite?: string;
  context?: number;
  updateAll?: boolean;
}

export interface AstGrepSearchOptions {
  pattern: string;
  lang: string;
  paths?: string[];
  globs?: string[];
  context?: number;
}

export interface AstGrepReplaceOptions {
  pattern: string;
  rewrite: string;
  lang: string;
  paths?: string[];
  globs?: string[];
  dryRun?: boolean;
}

function runProcess(
  cmd: string,
  args: string[],
  timeoutMs: number,
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve, reject) => {
    let timedOut = false;
    const proc = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';

    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill();
      reject(new Error(`ast-grep search timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    proc.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      if (!timedOut) reject(err);
    });

    proc.on('close', (code) => {
      clearTimeout(timer);
      if (!timedOut) resolve({ stdout, stderr, exitCode: code ?? 0 });
    });
  });
}

function notFoundError(): SgResult {
  return {
    matches: [],
    totalMatches: 0,
    truncated: false,
    error:
      `ast-grep (sg) binary not found.\n\n` +
      `Install options:\n` +
      `  npm install -g @ast-grep/cli\n` +
      `  npm install --save-dev @ast-grep/cli\n` +
      `  cargo install ast-grep --locked\n` +
      `  brew install ast-grep`,
  };
}

export async function runSg(options: RunOptions): Promise<SgResult> {
  const shouldSeparateWritePass = !!(options.rewrite && options.updateAll);

  const args = ['run', '-p', options.pattern, '--lang', options.lang, '--json=compact'];

  if (options.rewrite) {
    args.push('-r', options.rewrite);
    if (options.updateAll && !shouldSeparateWritePass) {
      args.push('--update-all');
    }
  }

  if (options.context && options.context > 0) {
    args.push('-C', String(options.context));
  }

  if (options.globs) {
    for (const glob of options.globs) {
      args.push('--globs', glob);
    }
  }

  const paths = options.paths && options.paths.length > 0 ? options.paths : ['.'];
  args.push(...paths);

  const cliPath = getSgCliPath();

  if (!cliPath || !existsSync(cliPath)) {
    return notFoundError();
  }

  const timeout = DEFAULT_TIMEOUT_MS;

  let stdout: string;
  let stderr: string;
  let exitCode: number;

  try {
    const output = await runProcess(cliPath, args, timeout);
    stdout = output.stdout;
    stderr = output.stderr;
    exitCode = output.exitCode;
  } catch (error) {
    if (error instanceof Error && error.message.includes('timed out')) {
      return {
        matches: [],
        totalMatches: 0,
        truncated: true,
        truncatedReason: 'timeout',
        error: error.message,
      };
    }

    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code?: unknown }).code
        : undefined;
    const isNoEntry =
      errorCode === 'ENOENT' || errorMessage.includes('ENOENT') || errorMessage.includes('not found');

    if (isNoEntry) {
      return notFoundError();
    }

    return {
      matches: [],
      totalMatches: 0,
      truncated: false,
      error: `Failed to spawn ast-grep: ${errorMessage}`,
    };
  }

  if (exitCode !== 0 && stdout.trim() === '') {
    if (stderr.includes('No files found')) {
      return { matches: [], totalMatches: 0, truncated: false };
    }
    if (stderr.trim()) {
      return { matches: [], totalMatches: 0, truncated: false, error: stderr.trim() };
    }
    return { matches: [], totalMatches: 0, truncated: false };
  }

  const jsonResult = createSgResultFromStdout(stdout);

  if (shouldSeparateWritePass && jsonResult.matches.length > 0) {
    const writeArgs = args.filter((a) => a !== '--json=compact');
    writeArgs.push('--update-all');

    try {
      const writeOutput = await runProcess(cliPath, writeArgs, timeout);
      if (writeOutput.exitCode !== 0) {
        const errorDetail =
          writeOutput.stderr.trim() || `ast-grep exited with code ${writeOutput.exitCode}`;
        return { ...jsonResult, error: `Replace failed: ${errorDetail}` };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return { ...jsonResult, error: `Replace failed: ${errorMessage}` };
    }
  }

  return jsonResult;
}

export async function runAstGrepSearch(options: AstGrepSearchOptions): Promise<string> {
  const result = await runSg({
    pattern: options.pattern,
    lang: options.lang,
    paths: options.paths,
    globs: options.globs,
    context: options.context,
  });
  return formatSearchResult(result);
}

export async function runAstGrepReplace(options: AstGrepReplaceOptions): Promise<string> {
  const isDryRun = options.dryRun !== false;
  const result = await runSg({
    pattern: options.pattern,
    rewrite: options.rewrite,
    lang: options.lang,
    paths: options.paths,
    globs: options.globs,
    updateAll: !isDryRun,
  });
  return formatReplaceResult(result, isDryRun);
}
