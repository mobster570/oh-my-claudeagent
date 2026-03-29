import { delimiter } from 'node:path';
import type { ChildProcess } from 'node:child_process';
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
  type MessageConnection,
} from 'vscode-jsonrpc/node.js';

import type { Diagnostic, ResolvedServer } from './types.js';
import { spawnLspProcess } from './process.js';

export class LSPClientTransport {
  protected proc: ChildProcess | null = null;
  protected connection: MessageConnection | null = null;
  protected readonly stderrBuffer: string[] = [];
  protected processExited = false;
  protected readonly diagnosticsStore = new Map<string, Diagnostic[]>();
  protected readonly requestTimeoutMs = 15_000;

  constructor(protected root: string, protected server: ResolvedServer) {}

  async start(): Promise<void> {
    const env: NodeJS.ProcessEnv = { ...process.env, ...this.server.env };
    const pathKey = process.platform === 'win32' ? 'Path' : 'PATH';
    const inheritedPath = env.PATH ?? env.Path ?? '';
    const spawnPath = [inheritedPath, process.env.PATH ?? ''].filter(Boolean).join(delimiter);
    env.PATH = spawnPath;
    if (pathKey === 'Path') {
      env.Path = spawnPath;
    }

    this.proc = spawnLspProcess(this.server.command, { cwd: this.root, env });
    this.startStderrReading();
    this.processExited = false;

    this.proc.once('exit', () => {
      this.processExited = true;
    });

    await new Promise<void>((resolve) => setTimeout(resolve, 100));
    if (this.proc.exitCode !== null) {
      const stderr = this.stderrBuffer.join('\n');
      throw new Error(`LSP server exited immediately with code ${this.proc.exitCode}${stderr ? `\nstderr: ${stderr}` : ''}`);
    }
    if (!this.proc.stdout || !this.proc.stdin) {
      throw new Error('LSP process missing stdio streams');
    }

    this.connection = createMessageConnection(
      new StreamMessageReader(this.proc.stdout),
      new StreamMessageWriter(this.proc.stdin),
    );

    this.connection.onNotification('textDocument/publishDiagnostics', (params: { uri?: string; diagnostics?: Diagnostic[] }) => {
      if (params.uri) {
        this.diagnosticsStore.set(params.uri, params.diagnostics ?? []);
      }
    });

    this.connection.onRequest('workspace/configuration', (params: { items?: Array<{ section?: string }> }) => {
      return (params.items ?? []).map((item) => (item.section === 'json' ? { validate: { enable: true } } : {}));
    });
    this.connection.onRequest('client/registerCapability', () => null);
    this.connection.onRequest('window/workDoneProgress/create', () => null);
    this.connection.onError(() => {
      this.processExited = true;
    });
    this.connection.onClose(() => {
      this.processExited = true;
    });
    this.connection.listen();
  }

  protected startStderrReading(): void {
    if (!this.proc?.stderr) {
      return;
    }
    this.proc.stderr.on('data', (chunk: Buffer | string) => {
      const text = typeof chunk === 'string' ? chunk : chunk.toString('utf-8');
      this.stderrBuffer.push(text);
      if (this.stderrBuffer.length > 100) {
        this.stderrBuffer.shift();
      }
    });
  }

  protected sendRequest<T>(method: string): Promise<T>;
  protected sendRequest<T>(method: string, params: unknown): Promise<T>;
  protected async sendRequest<T>(method: string, ...args: [] | [unknown]): Promise<T> {
    if (!this.connection) {
      throw new Error('LSP client not started');
    }
    if (this.processExited || this.proc?.exitCode !== null) {
      const stderr = this.stderrBuffer.slice(-10).join('\n');
      throw new Error(`LSP server already exited (code: ${this.proc?.exitCode})${stderr ? `\nstderr: ${stderr}` : ''}`);
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        const stderr = this.stderrBuffer.slice(-5).join('\n');
        reject(new Error(`LSP request timeout (method: ${method})${stderr ? `\nrecent stderr: ${stderr}` : ''}`));
      }, this.requestTimeoutMs);
    });
    const requestPromise = this.connection.sendRequest(method, ...args) as Promise<T>;

    try {
      const result = await Promise.race([requestPromise, timeoutPromise]);
      if (timeoutId) clearTimeout(timeoutId);
      return result;
    } catch (error) {
      if (timeoutId) clearTimeout(timeoutId);
      throw error;
    }
  }

  protected sendNotification(method: string): void;
  protected sendNotification(method: string, params: unknown): void;
  protected sendNotification(method: string, ...args: [] | [unknown]): void {
    if (!this.connection || this.processExited || this.proc?.exitCode !== null) {
      return;
    }
    this.connection.sendNotification(method, ...args);
  }

  isAlive(): boolean {
    return this.proc !== null && !this.processExited && this.proc.exitCode === null;
  }

  async stop(): Promise<void> {
    if (this.connection) {
      try {
        this.sendNotification('shutdown', {});
        this.sendNotification('exit');
      } catch {
        // noop
      }
      this.connection.dispose();
      this.connection = null;
    }

    const proc = this.proc;
    this.proc = null;
    if (proc) {
      const exited = new Promise<void>((resolve) => proc.once('exit', () => resolve()));
      try {
        proc.kill();
      } catch {
        // noop
      }
      await Promise.race([exited, new Promise<void>((resolve) => setTimeout(resolve, 5000))]);
      if (proc.exitCode === null) {
        try {
          proc.kill('SIGKILL');
        } catch {
          // noop
        }
      }
    }

    this.processExited = true;
    this.diagnosticsStore.clear();
  }
}
