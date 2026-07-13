# Cross-IDE Notify

A modular Cross-IDE notification system for long-running LLM/AI task completion events.

## Architecture

- `core/`: reusable trigger monitor service that watches a shared filesystem trigger, with event-driven emission.
- `vscode-extension/`: VS Code extension that listens for trigger events and displays native OS notifications plus status bar updates.

## Features

- Decoupled Node.js/TypeScript core monitor
- VS Code extension integration with native browser notifications
- Cross-platform support via `node-notifier`
- Production-grade code structure with ESLint and Prettier
- Clean status bar UX for completion/ready/error state

## Getting Started

### Install dependencies

From the repository root:

```bash
npm install
```

### Build all packages

```bash
npm run build
```

### Build only the VS Code extension

```bash
cd vscode-extension
npm run build
```

## VS Code Extension Development

The VS Code extension is located in `vscode-extension/`.

### Recommended launch config

Open the workspace in VS Code and run the extension in the Debug view.

## Kiro Hook Integration

Use the following hook configuration in your Kiro project to signal completion.

```json
{
  "hook": {
    "name": "cross-ide-notify-completion",
    "type": "stop",
    "command": "node",
    "args": ["-e", "const fs=require('fs'); const p=require('path').join(process.cwd(), '.kiro', 'notify-trigger.json'); fs.mkdirSync(require('path').dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify({ completedAt: new Date().toISOString() }), 'utf8');"]
  }
}
```

### Alternative environment-based trigger directory

If you prefer a shared location, set `KIRO_TRIGGER_DIR` to the directory containing the `.kiro/notify-trigger.json` trigger file.

```bash
export KIRO_TRIGGER_DIR=/tmp/kiro-trigger
```

## How it works

1. The extension starts a `TriggerMonitor` on activation.
2. The monitor watches a `.kiro/notify-trigger.json` file.
3. When an external tool updates the trigger file, the extension posts a native notification and updates the status bar.

## Production Notes

- Proper error handling and disposal on extension deactivation
- Uses a simple filesystem-based trigger for robust CLI and hook integration
- Uses a reusable `TriggerMonitor` core package for portability

## Project Structure

- `core/src/TriggerMonitor.ts`
- `vscode-extension/src/extension.ts`
- `vscode-extension/src/triggerBridge.ts`
- `vscode-extension/src/notificationService.ts`
- `vscode-extension/src/logger.ts`

## Remaining steps

- Install dependencies (`npm install`)
- Build the extension
- Install the extension via VS Code debugger or package it

