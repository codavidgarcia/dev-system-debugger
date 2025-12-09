import * as vscode from 'vscode';
import { PerformanceMonitor } from './monitors/performanceMonitor';
import { IssueReporter } from './reporters/issueReporter';
import { QuickFixes } from './troubleshooter/quickFixes';
import { getDashboardHtml } from './ui/dashboard';

let performanceMonitor: PerformanceMonitor;
let issueReporter: IssueReporter;
let quickFixes: QuickFixes;

export function activate(context: vscode.ExtensionContext) {
  console.log('Augment Companion is now active!');

  // Check if Augment is installed
  const augmentExtension = vscode.extensions.getExtension('augment.vscode-augment') ||
                           vscode.extensions.getExtension('augment.vscode-augment-nightly');

  if (!augmentExtension) {
    vscode.window.showWarningMessage(
      'Augment extension not found. Augment Companion requires Augment to be installed.',
      'Install Augment'
    ).then(selection => {
      if (selection === 'Install Augment') {
        vscode.env.openExternal(vscode.Uri.parse('https://marketplace.visualstudio.com/items?itemName=augment.vscode-augment'));
      }
    });
    return;
  }

  // Initialize components
  performanceMonitor = new PerformanceMonitor((stats) => {
    // Stats changed callback - could trigger updates to dashboard
  });
  
  issueReporter = new IssueReporter(() => performanceMonitor.getStats());
  quickFixes = new QuickFixes();

  // Start monitoring
  performanceMonitor.start();

  // Simulate some performance data for demo (remove in production)
  // This would normally come from monitoring Augment's actual activity
  setTimeout(() => {
    performanceMonitor.recordResponseTime(2300);
    performanceMonitor.recordResponseTime(1800);
    performanceMonitor.recordResponseTime(3200);
  }, 2000);

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('augmentCompanion.showDashboard', () => showDashboard(context)),
    vscode.commands.registerCommand('augmentCompanion.reportIssue', reportIssue),
    vscode.commands.registerCommand('augmentCompanion.restartAugment', () => quickFixes.restartAugment()),
    vscode.commands.registerCommand('augmentCompanion.clearCache', () => quickFixes.clearAugmentCache()),
    vscode.commands.registerCommand('augmentCompanion.resetConfig', () => quickFixes.resetAugmentConfig()),
    vscode.commands.registerCommand('augmentCompanion.checkNetwork', () => quickFixes.checkNetwork()),
    vscode.commands.registerCommand('augmentCompanion.runAutoFix', () => quickFixes.runAutoFix())
  );

  // Show welcome message
  vscode.window.showInformationMessage(
    'Augment Companion is now monitoring Augment performance',
    'Show Dashboard'
  ).then(selection => {
    if (selection === 'Show Dashboard') {
      vscode.commands.executeCommand('augmentCompanion.showDashboard');
    }
  });
}

async function showDashboard(context: vscode.ExtensionContext) {
  const panel = vscode.window.createWebviewPanel(
    'augmentDashboard',
    'Augment Health Dashboard',
    vscode.ViewColumn.One,
    { 
      enableScripts: true,
      retainContextWhenHidden: true
    }
  );

  const stats = performanceMonitor.getStats();
  panel.webview.html = getDashboardHtml(stats);

  // Handle messages from webview
  panel.webview.onDidReceiveMessage(
    message => {
      switch (message.command) {
        case 'augmentCompanion.restartAugment':
          quickFixes.restartAugment();
          break;
        case 'augmentCompanion.clearCache':
          quickFixes.clearAugmentCache();
          break;
        case 'augmentCompanion.resetConfig':
          quickFixes.resetAugmentConfig();
          break;
        case 'augmentCompanion.checkNetwork':
          quickFixes.checkNetwork();
          break;
        case 'augmentCompanion.reportIssue':
          reportIssue();
          break;
        case 'augmentCompanion.runAutoFix':
          quickFixes.runAutoFix();
          break;
      }
    },
    undefined,
    context.subscriptions
  );

  // Update dashboard every 5 seconds
  const interval = setInterval(() => {
    if (panel.visible) {
      const updatedStats = performanceMonitor.getStats();
      panel.webview.html = getDashboardHtml(updatedStats);
    }
  }, 5000);

  panel.onDidDispose(() => {
    clearInterval(interval);
  });
}

async function reportIssue() {
  const report = await issueReporter.generateReport();
  
  const action = await vscode.window.showInformationMessage(
    'Issue report generated. What would you like to do?',
    'Copy to Clipboard',
    'View Report',
    'Cancel'
  );

  if (action === 'Copy to Clipboard') {
    await issueReporter.copyToClipboard(report);
  } else if (action === 'View Report') {
    const doc = await vscode.workspace.openTextDocument({
      content: issueReporter.formatForGitHub(report),
      language: 'markdown'
    });
    await vscode.window.showTextDocument(doc);
  }
}

export function deactivate() {
  if (performanceMonitor) {
    performanceMonitor.dispose();
  }
}

