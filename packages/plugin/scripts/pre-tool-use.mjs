/**
 * PreToolUse hook — bash guard, rules injector, prometheus guard.
 *
 * Consolidates: bash-file-read-guard, rules-injector, prometheus-md-only
 *
 * NOTE: Write-existing-file-guard is NOT ported (CC native feature).
 */
import { readStdin } from './lib/stdin.mjs';
import { readSessionState } from './lib/boulder.mjs';
import { block } from './lib/output.mjs';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const hookData = await readStdin();
if (!hookData) {
  process.exit(0);
}

const cwd = hookData.cwd ?? process.cwd();
const toolName = hookData.tool_name ?? '';
const toolInput = hookData.tool_input ?? {};
const sessionId = hookData.session_id;

// === Bash file-read guard ===
// Warn when using cat/head/tail instead of Read tool
if (toolName === 'Bash') {
  const command = toolInput.command ?? '';
  if (/^(cat|head|tail)\s/.test(command)) {
    process.stdout.write(
      JSON.stringify({
        context:
          '## Tool Usage Warning\nConsider using the Read tool instead of `cat`/`head`/`tail` for reading files. The Read tool provides better context and line numbers.',
      }) + '\n',
    );
    process.exit(0); // Warning only, not blocking
  }
}

// === Prometheus markdown-only guard ===
// Prometheus should only write to .sisyphus/**/*.md
if (toolName === 'Write' || toolName === 'Edit' || toolName === 'MultiEdit') {
  const sessionState = sessionId ? await readSessionState(cwd, sessionId) : null;
  const agentType = sessionState?.agent_type ?? '';

  if (agentType === 'prometheus') {
    const filePath = toolInput.file_path ?? toolInput.path ?? '';
    const sisyphusDir = resolve(cwd, '.sisyphus');
    const absolutePath = resolve(cwd, filePath);

    if (!absolutePath.startsWith(sisyphusDir) || !filePath.endsWith('.md')) {
      block(`Prometheus is restricted to writing .md files in .sisyphus/. Attempted: ${filePath}`);
    }
  }
}

// === Rules injector ===
// Inject .sisyphus/rules/*.md content for Write/Edit operations
if (toolName === 'Write' || toolName === 'Edit' || toolName === 'MultiEdit') {
  const rulesDir = resolve(cwd, '.sisyphus', 'rules');
  if (existsSync(rulesDir)) {
    try {
      const ruleFiles = readdirSync(rulesDir).filter((f) => f.endsWith('.md'));
      if (ruleFiles.length > 0) {
        const ruleContents = ruleFiles
          .map((f) => {
            try {
              return readFileSync(resolve(rulesDir, f), 'utf-8');
            } catch {
              return '';
            }
          })
          .filter(Boolean);

        if (ruleContents.length > 0) {
          process.stdout.write(
            JSON.stringify({
              context: `## Project Rules\n${ruleContents.join('\n\n')}`,
            }) + '\n',
          );
        }
      }
    } catch {
      // Ignore errors reading rules
    }
  }
}

process.exit(0);
