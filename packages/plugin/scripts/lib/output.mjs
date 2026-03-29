/**
 * Output helpers for Claude Code hook scripts.
 *
 * Claude Code hook protocol:
 * - exit 0: allow (no blocking)
 * - exit 2: block (attempt to block -- may not work in all modes per T1 spike)
 * - stdout: context to inject
 * - stderr: messages shown to user
 */

/**
 * Allow the hook event to proceed (exit 0).
 * Optionally write context to stdout.
 */
export function allow(context) {
  if (context) {
    process.stdout.write(JSON.stringify({ context }) + '\n');
  }
  process.exit(0);
}

/**
 * Attempt to block the hook event (exit 2).
 * Writes reason to stderr.
 * NOTE: Per T1 spike, exit 2 may not reliably block in headless/print mode.
 * Use this for best-effort blocking; always also write state for session-start re-injection.
 */
export function block(reason) {
  process.stderr.write(`[oh-my-claudeagent] Blocked: ${reason}\n`);
  process.exit(2);
}

/**
 * Add context to inject into the conversation (exit 0).
 */
export function addContext(text) {
  process.stdout.write(JSON.stringify({ context: text }) + '\n');
  process.exit(0);
}
