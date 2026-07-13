import path from 'path';
import * as vscode from 'vscode';
import { TriggerMonitor } from '@cross-ide-notify/core';
import { Logger } from './logger';
import { NotificationService } from './notificationService';

export interface TriggerBridgeOptions {
  workspaceState: vscode.Memento;
  logger: Logger;
  statusBar: vscode.StatusBarItem;
}

export class TriggerBridge implements vscode.Disposable {
  private readonly logger: Logger;
  private readonly statusBar: vscode.StatusBarItem;
  private readonly notificationService: NotificationService;
  private readonly monitor: TriggerMonitor;
  private disposed = false;

  constructor(options: TriggerBridgeOptions) {
    this.logger = options.logger;
    this.statusBar = options.statusBar;
    const triggerFile = TriggerBridge.resolveTriggerFilePath();
    this.notificationService = new NotificationService({ title: 'Cross-IDE Task Complete' });
    this.monitor = new TriggerMonitor({ triggerFilePath: triggerFile, pollIntervalMs: 1000 });
  }

  public start(): void {
    this.statusBar.text = '$(watch) Notify: waiting';
    this.statusBar.tooltip = 'Waiting for external task completion triggers';
    this.statusBar.show();

    this.monitor.on('ready', () => {
      this.logger.info('TriggerMonitor ready');
    });

    this.monitor.on('triggered', async () => {
      try {
        const message = 'The external LLM/AI generation finished successfully.';
        this.logger.info('Trigger detected, sending notification');
        await this.notificationService.send(message);
        this.statusBar.text = '$(check) Notify: complete';
        this.statusBar.color = new vscode.ThemeColor('charts.green');
        setTimeout(() => {
          if (!this.disposed) {
            this.statusBar.text = '$(watch) Notify: waiting';
            this.statusBar.color = undefined;
          }
        }, 5000);
      } catch (error) {
        this.logger.error('Failed to send notification', error instanceof Error ? error : new Error(String(error)));
        this.statusBar.text = '$(error) Notify: failure';
        this.statusBar.color = new vscode.ThemeColor('charts.red');
      }
    });

    this.monitor.on('error', (error) => {
      this.logger.error('TriggerMonitor error', error);
      this.statusBar.text = '$(issue-opened) Notify: error';
      this.statusBar.color = new vscode.ThemeColor('charts.red');
    });

    this.monitor.start();
  }

  public async dispose(): Promise<void> {
    this.disposed = true;
    this.statusBar.dispose();
    await this.monitor.stop();
  }

  private static resolveTriggerFilePath(): string {
    const tempDirectory = process.env['KIRO_TRIGGER_DIR'] ?? undefined;
    if (tempDirectory) {
      return path.join(tempDirectory, '.kiro', 'notify-trigger.json');
    }

    const fallback = path.join(process.cwd(), '.kiro', 'notify-trigger.json');
    return fallback;
  }
}
