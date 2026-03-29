import { LSPClient } from './client.js';
import type { ResolvedServer } from './types.js';

interface ManagedClient {
  client: LSPClient;
  lastUsedAt: number;
  refCount: number;
  initPromise?: Promise<void>;
  isInitializing: boolean;
  initializingSince?: number;
}

class LSPServerManager {
  private static instance: LSPServerManager;
  private clients = new Map<string, ManagedClient>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;
  private readonly idleTimeoutMs = 5 * 60 * 1000;
  private readonly initTimeoutMs = 60 * 1000;

  private constructor() {
    this.startCleanupTimer();
  }

  static getInstance(): LSPServerManager {
    if (!LSPServerManager.instance) {
      LSPServerManager.instance = new LSPServerManager();
    }
    return LSPServerManager.instance;
  }

  private getKey(root: string, serverId: string): string {
    return `${root}::${serverId}`;
  }

  private startCleanupTimer(): void {
    if (this.cleanupInterval) return;
    this.cleanupInterval = setInterval(() => this.cleanupIdleClients(), 60_000);
  }

  private cleanupIdleClients(): void {
    const now = Date.now();
    for (const [key, managed] of this.clients) {
      if (managed.refCount === 0 && now - managed.lastUsedAt > this.idleTimeoutMs) {
        void managed.client.stop();
        this.clients.delete(key);
      }
    }
  }

  async getClient(root: string, server: ResolvedServer): Promise<LSPClient> {
    const key = this.getKey(root, server.id);
    let managed = this.clients.get(key);

    if (managed) {
      const now = Date.now();
      if (managed.isInitializing && managed.initializingSince !== undefined && now - managed.initializingSince >= this.initTimeoutMs) {
        try {
          await managed.client.stop();
        } catch {
          // noop
        }
        this.clients.delete(key);
        managed = undefined;
      }
    }

    if (managed?.initPromise) {
      try {
        await managed.initPromise;
      } catch {
        try {
          await managed.client.stop();
        } catch {
          // noop
        }
        this.clients.delete(key);
        managed = undefined;
      }
    }

    if (managed) {
      if (managed.client.isAlive()) {
        managed.refCount += 1;
        managed.lastUsedAt = Date.now();
        return managed.client;
      }
      try {
        await managed.client.stop();
      } catch {
        // noop
      }
      this.clients.delete(key);
    }

    const client = new LSPClient(root, server);
    const initPromise = (async () => {
      await client.start();
      await client.initialize();
    })();
    const now = Date.now();
    this.clients.set(key, {
      client,
      lastUsedAt: now,
      refCount: 1,
      initPromise,
      isInitializing: true,
      initializingSince: now,
    });

    try {
      await initPromise;
    } catch (error) {
      this.clients.delete(key);
      try {
        await client.stop();
      } catch {
        // noop
      }
      throw error;
    }

    const current = this.clients.get(key);
    if (current) {
      current.initPromise = undefined;
      current.isInitializing = false;
      current.initializingSince = undefined;
    }
    return client;
  }

  warmupClient(root: string, server: ResolvedServer): void {
    const key = this.getKey(root, server.id);
    if (this.clients.has(key)) return;

    const client = new LSPClient(root, server);
    const initPromise = (async () => {
      await client.start();
      await client.initialize();
    })();
    const now = Date.now();
    this.clients.set(key, {
      client,
      lastUsedAt: now,
      refCount: 0,
      initPromise,
      isInitializing: true,
      initializingSince: now,
    });

    initPromise
      .then(() => {
        const current = this.clients.get(key);
        if (!current) return;
        current.initPromise = undefined;
        current.isInitializing = false;
        current.initializingSince = undefined;
      })
      .catch(() => {
        this.clients.delete(key);
        void client.stop();
      });
  }

  releaseClient(root: string, serverId: string): void {
    const managed = this.clients.get(this.getKey(root, serverId));
    if (!managed || managed.refCount <= 0) return;
    managed.refCount -= 1;
    managed.lastUsedAt = Date.now();
  }

  isServerInitializing(root: string, serverId: string): boolean {
    return this.clients.get(this.getKey(root, serverId))?.isInitializing ?? false;
  }

  async stopAll(): Promise<void> {
    for (const [, managed] of this.clients) {
      await managed.client.stop();
    }
    this.clients.clear();
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }
}

export const lspManager = LSPServerManager.getInstance();
