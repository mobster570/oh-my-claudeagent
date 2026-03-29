import { resolveAgentPrompt, getDefaultAgent } from './agent-resolver.js';
import { launchClaude } from './launcher.js';

async function main() {
  const args = process.argv.slice(2);

  const command = args[0];

  if (command !== 'start') {
    console.error('Usage: oh-my-claudeagent start [--agent NAME] [--dry-run]');
    process.exit(1);
  }

  const agentFlagIndex = args.indexOf('--agent');
  const agentArg = agentFlagIndex !== -1 ? args[agentFlagIndex + 1] : null;
  const dryRun = args.includes('--dry-run');

  const agentName = agentArg ?? getDefaultAgent();

  try {
    const systemPrompt = await resolveAgentPrompt(agentName);
    launchClaude({ systemPrompt, dryRun });
  } catch (err) {
    console.error(`Error: ${String(err)}`);
    process.exit(1);
  }
}

main().catch(err => {
  console.error(`Fatal error: ${String(err)}`);
  process.exit(1);
});
