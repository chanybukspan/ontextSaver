import * as vscode from 'vscode';

export class Logger implements vscode.Disposable {
  private readonly outputChannel: vscode.OutputChannel;

  constructor(extensionContext: vscode.ExtensionContext) {
    this.outputChannel = vscode.window.createOutputChannel('Cross-IDE Notify');
    extensionContext.subscriptions.push(this.outputChannel);
  }

  public info(message: string): void {
    this.outputChannel.appendLine(`[INFO] ${new Date().toISOString()} ${message}`);
    console.info(message);
  }

  public error(message: string, error?: Error): void {
    const normalized = error ? `${message}: ${error.message}` : message;
    this.outputChannel.appendLine(`[ERROR] ${new Date().toISOString()} ${normalized}`);
    if (error) {
      this.outputChannel.appendLine(error.stack ?? 'No stack trace available');
    }
    console.error(normalized, error ?? '');
  }

  public dispose(): void {
    this.outputChannel.dispose();
  }
}
