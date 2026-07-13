import * as vscode from 'vscode';
import { Logger } from './logger';
import { TriggerBridge } from './triggerBridge';

let bridge: TriggerBridge | undefined;
let logger: Logger | undefined;

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  logger = new Logger(context);
  logger.info('Activating Cross-IDE Notify extension');

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  context.subscriptions.push(statusBar);

  bridge = new TriggerBridge({ workspaceState: context.workspaceState, logger, statusBar });
  bridge.start();
}

export async function deactivate(): Promise<void> {
  if (bridge) {
    await bridge.dispose();
  }

  if (logger) {
    logger.dispose();
  }
}
