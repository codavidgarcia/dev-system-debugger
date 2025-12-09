import * as vscode from 'vscode';
import { PerformanceStats } from '../shared/types';
import { formatDuration } from '../shared/utils';

export class PerformanceMonitor {
  private stats: PerformanceStats = {
    avgResponseTime: 0,
    slowRequests: 0,
    totalRequests: 0,
    lastResponseTime: 0,
    status: 'healthy',
    errorCount: 0,
    warningCount: 0
  };

  private responseTimes: number[] = [];
  private statusBarItem: vscode.StatusBarItem;
  private onStatsChanged?: (stats: PerformanceStats) => void;

  constructor(onStatsChanged?: (stats: PerformanceStats) => void) {
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100
    );
    this.onStatsChanged = onStatsChanged;
  }

  start(): void {
    this.statusBarItem.show();
    this.updateStatusBar();
  }

  recordResponseTime(duration: number): void {
    this.responseTimes.push(duration);
    this.stats.totalRequests++;
    this.stats.lastResponseTime = duration;

    // Keep only last 100 requests
    if (this.responseTimes.length > 100) {
      this.responseTimes.shift();
    }

    // Calculate average
    this.stats.avgResponseTime = 
      this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length;

    // Count slow requests (>30s)
    const threshold = vscode.workspace.getConfiguration('augmentCompanion').get('performanceThreshold', 30000);
    if (duration > threshold) {
      this.stats.slowRequests++;
      this.alertSlowResponse(duration);
    }

    // Update status
    this.updateStatus();
    this.updateStatusBar();
    
    if (this.onStatsChanged) {
      this.onStatsChanged(this.stats);
    }
  }

  recordError(): void {
    this.stats.errorCount++;
    this.updateStatus();
    this.updateStatusBar();
    
    if (this.onStatsChanged) {
      this.onStatsChanged(this.stats);
    }
  }

  recordWarning(): void {
    this.stats.warningCount++;
    this.updateStatus();
    this.updateStatusBar();
    
    if (this.onStatsChanged) {
      this.onStatsChanged(this.stats);
    }
  }

  private updateStatus(): void {
    const avg = this.stats.avgResponseTime;
    const errorRate = this.stats.errorCount / Math.max(this.stats.totalRequests, 1);
    
    if (avg < 5000 && errorRate < 0.1) {
      this.stats.status = 'healthy';
    } else if (avg < 30000 && errorRate < 0.3) {
      this.stats.status = 'degraded';
    } else {
      this.stats.status = 'unhealthy';
    }
  }

  private updateStatusBar(): void {
    const icon = this.getStatusIcon();
    const avgText = this.stats.totalRequests > 0 
      ? formatDuration(this.stats.avgResponseTime)
      : 'N/A';
    
    this.statusBarItem.text = `${icon} Augment: ${avgText}`;
    this.statusBarItem.tooltip = this.getTooltip();
    this.statusBarItem.command = 'augmentCompanion.showDashboard';
  }

  private getStatusIcon(): string {
    switch (this.stats.status) {
      case 'healthy': return '✅';
      case 'degraded': return '⚠️';
      case 'unhealthy': return '🔴';
    }
  }

  private getTooltip(): string {
    return `Augment Performance
Status: ${this.stats.status.toUpperCase()}
Avg Response: ${formatDuration(this.stats.avgResponseTime)}
Last Response: ${formatDuration(this.stats.lastResponseTime)}
Total Requests: ${this.stats.totalRequests}
Slow Requests: ${this.stats.slowRequests}
Errors: ${this.stats.errorCount}
Warnings: ${this.stats.warningCount}

Click for details`;
  }

  private alertSlowResponse(duration: number): void {
    const enableNotifications = vscode.workspace.getConfiguration('augmentCompanion').get('enableNotifications', true);
    
    if (!enableNotifications) {
      return;
    }

    vscode.window.showWarningMessage(
      `Augment is slow (${formatDuration(duration)}). Try restarting the extension.`,
      'Restart Augment',
      'Report Issue',
      'Dismiss'
    ).then(selection => {
      if (selection === 'Restart Augment') {
        vscode.commands.executeCommand('augmentCompanion.restartAugment');
      } else if (selection === 'Report Issue') {
        vscode.commands.executeCommand('augmentCompanion.reportIssue');
      }
    });
  }

  getStats(): PerformanceStats {
    return { ...this.stats };
  }

  dispose(): void {
    this.statusBarItem.dispose();
  }
}

