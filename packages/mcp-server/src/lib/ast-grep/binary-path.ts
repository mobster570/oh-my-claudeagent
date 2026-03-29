import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { existsSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';

type Platform = 'darwin' | 'linux' | 'win32' | 'unsupported';

function isValidBinary(filePath: string): boolean {
  try {
    return statSync(filePath).size > 10000;
  } catch {
    return false;
  }
}

function getPlatformPackageName(): string | null {
  const platform = process.platform as Platform;
  const arch = process.arch;

  const platformMap: Record<string, string> = {
    'darwin-arm64': '@ast-grep/cli-darwin-arm64',
    'darwin-x64': '@ast-grep/cli-darwin-x64',
    'linux-arm64': '@ast-grep/cli-linux-arm64-gnu',
    'linux-x64': '@ast-grep/cli-linux-x64-gnu',
    'win32-x64': '@ast-grep/cli-win32-x64-msvc',
    'win32-arm64': '@ast-grep/cli-win32-arm64-msvc',
    'win32-ia32': '@ast-grep/cli-win32-ia32-msvc',
  };

  return platformMap[`${platform}-${arch}`] ?? null;
}

function findOnSystemPath(): string | null {
  const binaryName = process.platform === 'win32' ? 'sg.exe' : 'sg';
  try {
    const cmd = process.platform === 'win32' ? `where ${binaryName}` : `which ${binaryName}`;
    const result = execSync(cmd, { stdio: ['pipe', 'pipe', 'pipe'] }).toString().trim();
    const firstLine = result.split('\n')[0]?.trim();
    if (firstLine && existsSync(firstLine) && isValidBinary(firstLine)) {
      return firstLine;
    }
  } catch {
    // not on PATH
  }
  return null;
}

export function findSgCliPath(): string | null {
  const binaryName = process.platform === 'win32' ? 'sg.exe' : 'sg';

  try {
    const require = createRequire(import.meta.url);
    const cliPackageJsonPath = require.resolve('@ast-grep/cli/package.json');
    const cliDirectory = dirname(cliPackageJsonPath);
    const sgPath = join(cliDirectory, binaryName);

    if (existsSync(sgPath) && isValidBinary(sgPath)) {
      return sgPath;
    }
  } catch {
    // @ast-grep/cli not installed
  }

  const platformPackage = getPlatformPackageName();
  if (platformPackage) {
    try {
      const require = createRequire(import.meta.url);
      const packageJsonPath = require.resolve(`${platformPackage}/package.json`);
      const packageDirectory = dirname(packageJsonPath);
      const astGrepBinaryName = process.platform === 'win32' ? 'ast-grep.exe' : 'ast-grep';
      const binaryPath = join(packageDirectory, astGrepBinaryName);

      if (existsSync(binaryPath) && isValidBinary(binaryPath)) {
        return binaryPath;
      }
    } catch {
      // platform-specific package not installed
    }
  }

  if (process.platform === 'darwin') {
    const homebrewPaths = ['/opt/homebrew/bin/sg', '/usr/local/bin/sg'];
    for (const path of homebrewPaths) {
      if (existsSync(path) && isValidBinary(path)) {
        return path;
      }
    }
  }

  return findOnSystemPath();
}

let resolvedCliPath: string | null = null;

export function getSgCliPath(): string | null {
  if (resolvedCliPath !== null && existsSync(resolvedCliPath)) {
    return resolvedCliPath;
  }

  const path = findSgCliPath();
  if (path) {
    resolvedCliPath = path;
  }
  return path;
}

export function isCliAvailable(): boolean {
  const path = findSgCliPath();
  return path !== null && existsSync(path);
}
