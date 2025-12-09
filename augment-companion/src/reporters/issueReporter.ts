import * as vscode from 'vscode';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';
import { IssueReport, SystemInfo, PerformanceStats } from '../shared/types';
import { formatPlatformName, AugmentPaths } from '../shared/utils';

export class IssueReporter {
  constructor(private getPerformanceStats: () => PerformanceStats) {}

  async generateReport(error?: any): Promise<IssueReport> {
    const report: IssueReport = {
      title: error ? `Augment Error: ${error.message}` : 'Augment Issue Report',
      description: error ? error.stack || error.message : '',
      systemInfo: await this.captureSystemInfo(),
      augmentLogs: await this.captureAugmentLogs(),
      augmentConfig: await this.captureAugmentConfig(),
      performanceStats: this.getPerformanceStats(),
      steps: [],
      timestamp: new Date()
    };

    return report;
  }

  private async captureSystemInfo(): Promise<SystemInfo> {
    const augmentExtension = vscode.extensions.getExtension('augment.vscode-augment') ||
                             vscode.extensions.getExtension('augment.vscode-augment-nightly');
    
    const augmentVersion = augmentExtension?.packageJSON.version || 'unknown';
    const augmentChannel = augmentExtension?.id.includes('nightly') ? 'nightly' : 'stable';

    return {
      os: `${formatPlatformName(os.platform())} ${os.release()}`,
      arch: os.arch(),
      memory: `${(os.totalmem() / 1024 / 1024 / 1024).toFixed(1)} GB`,
      vscode: vscode.version,
      augment: augmentVersion,
      augmentChannel
    };
  }

  private async captureAugmentLogs(): Promise<string[]> {
    const logs: string[] = [];

    try {
      // Try to find Augment workspace storage
      const platform = os.platform();
      const home = os.homedir();
      const workspacePaths = AugmentPaths.getWorkspaceStoragePaths(platform, home);

      for (const basePath of workspacePaths) {
        if (!fs.existsSync(basePath)) continue;

        const workspaces = fs.readdirSync(basePath);
        
        for (const workspace of workspaces) {
          const augmentPath = path.join(basePath, workspace, 'Augment.vscode-augment');
          const augmentNightlyPath = path.join(basePath, workspace, 'Augment.vscode-augment-nightly');

          for (const augPath of [augmentPath, augmentNightlyPath]) {
            if (fs.existsSync(augPath)) {
              // Look for log files or state files
              const files = this.findFilesRecursive(augPath, ['.log', '.txt', 'state']);
              
              for (const file of files.slice(0, 5)) { // Limit to 5 files
                try {
                  const content = fs.readFileSync(file, 'utf-8');
                  const lines = content.split('\n').filter(l => l.trim());
                  logs.push(`=== ${path.basename(file)} ===`);
                  logs.push(...lines.slice(-50)); // Last 50 lines
                } catch (err) {
                  // Skip files we can't read
                }
              }
            }
          }
        }
      }

      if (logs.length === 0) {
        logs.push('No Augment logs found');
      }
    } catch (error) {
      logs.push(`Error capturing logs: ${error}`);
    }

    return logs.slice(0, 200); // Limit total lines
  }

  private findFilesRecursive(dir: string, extensions: string[], maxDepth = 2, currentDepth = 0): string[] {
    if (currentDepth >= maxDepth) return [];

    const files: string[] = [];
    
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory()) {
          files.push(...this.findFilesRecursive(fullPath, extensions, maxDepth, currentDepth + 1));
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name);
          if (extensions.some(e => ext === e || entry.name.includes(e))) {
            files.push(fullPath);
          }
        }
      }
    } catch (error) {
      // Skip directories we can't read
    }

    return files;
  }

  private async captureAugmentConfig(): Promise<any> {
    const config = vscode.workspace.getConfiguration('augment');
    
    // Get all settings but redact sensitive ones
    const settings: any = {};
    
    for (const key of ['model', 'apiEndpoint', 'features', 'experimental']) {
      const value = config.get(key);
      if (value !== undefined) {
        settings[key] = value;
      }
    }

    // Redact API key if present
    if (config.has('apiKey')) {
      settings.apiKey = '[REDACTED]';
    }

    return settings;
  }

  formatForGitHub(report: IssueReport): string {
    const stats = report.performanceStats;
    
    return `## ${report.title}

**Timestamp:** ${report.timestamp.toISOString()}

### Description
${report.description || 'No description provided'}

### System Information
- **OS:** ${report.systemInfo.os}
- **Architecture:** ${report.systemInfo.arch}
- **Memory:** ${report.systemInfo.memory}
- **VS Code:** ${report.systemInfo.vscode}
- **Augment:** ${report.systemInfo.augment} (${report.systemInfo.augmentChannel})

### Performance Stats
- **Status:** ${stats.status.toUpperCase()}
- **Avg Response Time:** ${(stats.avgResponseTime / 1000).toFixed(1)}s
- **Last Response Time:** ${(stats.lastResponseTime / 1000).toFixed(1)}s
- **Total Requests:** ${stats.totalRequests}
- **Slow Requests:** ${stats.slowRequests}
- **Errors:** ${stats.errorCount}
- **Warnings:** ${stats.warningCount}

### Augment Configuration
\`\`\`json
${JSON.stringify(report.augmentConfig, null, 2)}
\`\`\`

### Recent Logs
\`\`\`
${report.augmentLogs.slice(0, 100).join('\n')}
\`\`\`

### Steps to Reproduce
${report.steps.length > 0 ? report.steps.map((step, i) => `${i + 1}. ${step}`).join('\n') : 'Not provided'}

---
*Generated by Augment Companion v0.1.0*`;
  }

  async copyToClipboard(report: IssueReport): Promise<void> {
    const formatted = this.formatForGitHub(report);
    await vscode.env.clipboard.writeText(formatted);
    vscode.window.showInformationMessage('✅ Issue report copied to clipboard!');
  }
}

