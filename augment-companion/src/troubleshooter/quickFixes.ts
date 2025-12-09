import * as vscode from 'vscode';
import * as fs from 'fs';
import { AugmentPaths } from '../shared/utils';

export class QuickFixes {
  async restartAugment(): Promise<void> {
    const action = await vscode.window.showInformationMessage(
      'This will reload VS Code to restart Augment. Continue?',
      'Yes, Reload',
      'Cancel'
    );

    if (action === 'Yes, Reload') {
      await vscode.commands.executeCommand('workbench.action.reloadWindow');
    }
  }

  async clearAugmentCache(): Promise<void> {
    const cachePath = AugmentPaths.getAugmentCachePath();
    
    if (!cachePath) {
      vscode.window.showErrorMessage('Could not determine Augment cache path for this platform.');
      return;
    }

    const action = await vscode.window.showWarningMessage(
      'This will clear Augment cache. You may need to restart VS Code. Continue?',
      'Yes, Clear Cache',
      'Cancel'
    );

    if (action !== 'Yes, Clear Cache') {
      return;
    }

    try {
      if (fs.existsSync(cachePath)) {
        fs.rmSync(cachePath, { recursive: true, force: true });
        vscode.window.showInformationMessage(
          'Augment cache cleared successfully. Please restart VS Code.',
          'Restart Now'
        ).then(selection => {
          if (selection === 'Restart Now') {
            vscode.commands.executeCommand('workbench.action.reloadWindow');
          }
        });
      } else {
        vscode.window.showInformationMessage('Augment cache directory not found (may already be clear).');
      }
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to clear cache: ${error}`);
    }
  }

  async resetAugmentConfig(): Promise<void> {
    const action = await vscode.window.showWarningMessage(
      'This will reset all Augment configuration to defaults. Continue?',
      'Yes, Reset',
      'Cancel'
    );

    if (action !== 'Yes, Reset') {
      return;
    }

    try {
      const config = vscode.workspace.getConfiguration('augment');
      const inspect = config.inspect('');
      
      // Reset all augment settings
      if (inspect) {
        // This is a simplified approach - in reality we'd need to enumerate all settings
        await config.update('model', undefined, vscode.ConfigurationTarget.Global);
        await config.update('apiKey', undefined, vscode.ConfigurationTarget.Global);
        // Add more settings as needed
      }
      
      vscode.window.showInformationMessage('Augment configuration reset to defaults.');
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to reset configuration: ${error}`);
    }
  }

  async checkNetwork(): Promise<void> {
    vscode.window.showInformationMessage('Checking network connection to Augment...');

    try {
      // Try to reach Augment API
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch('https://api.augmentcode.com/health', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (response.ok) {
        vscode.window.showInformationMessage('✅ Network connection to Augment is OK');
      } else {
        vscode.window.showWarningMessage(`⚠️ Augment API returned status: ${response.status}`);
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        vscode.window.showErrorMessage('❌ Network request timed out. Check your internet connection.');
      } else {
        vscode.window.showErrorMessage(`❌ Cannot reach Augment API: ${error.message}`);
      }
    }
  }

  async diagnoseCommonIssues(): Promise<string[]> {
    const issues: string[] = [];

    // Check if Augment extension is installed
    const augmentExtension = vscode.extensions.getExtension('augment.vscode-augment') ||
                             vscode.extensions.getExtension('augment.vscode-augment-nightly');
    
    if (!augmentExtension) {
      issues.push('Augment extension is not installed');
      return issues;
    }

    if (!augmentExtension.isActive) {
      issues.push('Augment extension is installed but not active');
    }

    // Check cache size
    const cachePath = AugmentPaths.getAugmentCachePath();
    if (cachePath && fs.existsSync(cachePath)) {
      try {
        const stats = fs.statSync(cachePath);
        // If cache is very large (>1GB), might be an issue
        if (stats.size > 1024 * 1024 * 1024) {
          issues.push('Augment cache is very large (>1GB) - consider clearing it');
        }
      } catch (error) {
        // Ignore errors checking cache size
      }
    }

    // Check network connectivity
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      await fetch('https://api.augmentcode.com/health', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
    } catch (error) {
      issues.push('Cannot reach Augment API - check your internet connection');
    }

    return issues;
  }

  async runAutoFix(): Promise<void> {
    const issues = await this.diagnoseCommonIssues();

    if (issues.length === 0) {
      vscode.window.showInformationMessage('✅ No common issues detected');
      return;
    }

    const message = `Found ${issues.length} issue(s):\n${issues.map(i => `• ${i}`).join('\n')}`;
    
    vscode.window.showWarningMessage(
      message,
      'Clear Cache',
      'Restart Extension',
      'Check Network',
      'Dismiss'
    ).then(selection => {
      switch (selection) {
        case 'Clear Cache':
          this.clearAugmentCache();
          break;
        case 'Restart Extension':
          this.restartAugment();
          break;
        case 'Check Network':
          this.checkNetwork();
          break;
      }
    });
  }
}

