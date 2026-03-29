import { spawn } from 'node:child_process';

export interface LaunchOptions {
  systemPrompt: string;
  dryRun?: boolean;
  additionalArgs?: string[];
}

export function launchClaude(options: LaunchOptions): void {
  const { systemPrompt, dryRun = false, additionalArgs = [] } = options;

  const args = [
    '--system-prompt', systemPrompt,
    ...additionalArgs,
  ];

  if (dryRun) {
    // Extract routing tag for summary display
    const routingMatch = systemPrompt.match(/<!--\s*agent-routing[^>]*-->/);
    const routingTag = routingMatch ? routingMatch[0] : '';
    const truncated = systemPrompt.slice(0, 200).replace(/"/g, '\\"') + '...';
    console.log(`claude --system-prompt "${truncated}"`);
    if (routingTag) {
      console.log(`# routing: ${routingTag}`);
    }
    return;
  }

  const proc = spawn('claude', args, {
    stdio: 'inherit',
    shell: false,
  });

  proc.on('error', (err) => {
    console.error(`Failed to launch claude: ${err.message}`);
    process.exit(1);
  });

  proc.on('close', (code) => {
    process.exit(code ?? 0);
  });
}
