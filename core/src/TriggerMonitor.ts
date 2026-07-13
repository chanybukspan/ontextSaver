import fs from 'fs';
import path from 'path';
import { EventEmitter } from 'events';

export interface TriggerMonitorOptions {
  triggerFilePath: string;
  pollIntervalMs?: number;
}

export type TriggerMonitorEvents = {
  triggered: void;
  error: Error;
  ready: void;
};

export class TriggerMonitor extends EventEmitter {
  private readonly triggerFilePath: string;
  private readonly pollIntervalMs: number;
  private watcher: fs.FSWatcher | null = null;
  private poller: NodeJS.Timeout | null = null;
  private lastModifiedMs = 0;

  constructor(options: TriggerMonitorOptions) {
    super();
    this.triggerFilePath = path.resolve(options.triggerFilePath);
    this.pollIntervalMs = options.pollIntervalMs ?? 1000;
  }

  public start(): void {
    this.ensureDirectoryExists();
    this.watchDirectory();
    this.checkTriggerFile();
    this.emit('ready');
  }

  public async stop(): Promise<void> {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }

    if (this.poller) {
      clearTimeout(this.poller);
      this.poller = null;
    }
  }

  private ensureDirectoryExists(): void {
    const directory = path.dirname(this.triggerFilePath);
    fs.mkdirSync(directory, { recursive: true });
  }

  private watchDirectory(): void {
    try {
      this.watcher = fs.watch(path.dirname(this.triggerFilePath), (eventType, filename) => {
        if (!filename) {
          return;
        }

        if (filename === path.basename(this.triggerFilePath)) {
          this.checkTriggerFile();
        }
      });
    } catch (error) {
      this.schedulePoll();
    }
  }

  private schedulePoll(): void {
    this.poller = setTimeout(() => {
      this.checkTriggerFile();
      this.schedulePoll();
    }, this.pollIntervalMs);
  }

  private checkTriggerFile(): void {
    try {
      if (!fs.existsSync(this.triggerFilePath)) {
        return;
      }

      const stats = fs.statSync(this.triggerFilePath);
      if (stats.mtimeMs > this.lastModifiedMs) {
        this.lastModifiedMs = stats.mtimeMs;
        this.emit('triggered');
      }
    } catch (error) {
      this.emit('error', error instanceof Error ? error : new Error(String(error)));
    }
  }
}
