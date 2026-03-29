import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';

export interface SpawnLspOptions {
  cwd: string;
  env: NodeJS.ProcessEnv;
}

export function validateCwd(cwd: string): { valid: true } | { valid: false; error: string } {
  try {
    if (!existsSync(cwd)) {
      return { valid: false, error: `Working directory does not exist: ${cwd}` };
    }
    if (!statSync(cwd).isDirectory()) {
      return { valid: false, error: `Path is not a directory: ${cwd}` };
    }
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Cannot access working directory: ${cwd} (${error instanceof Error ? error.message : String(error)})`,
    };
  }
}

export function spawnLspProcess(command: string[], options: SpawnLspOptions): ChildProcess {
  if (command.length === 0) {
    throw new Error('LSP command is empty');
  }
  const cwdValidation = validateCwd(options.cwd);
  if (!cwdValidation.valid) {
    throw new Error(`[LSP] ${cwdValidation.error}`);
  }

  const [cmd, ...args] = command;
  return spawn(cmd, args, {
    cwd: options.cwd,
    env: options.env,
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
    shell: process.platform === 'win32',
  });
}
