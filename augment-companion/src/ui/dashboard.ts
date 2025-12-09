import { PerformanceStats } from '../shared/types';
import { formatDuration } from '../shared/utils';

export function getDashboardHtml(stats: PerformanceStats): string {
  const statusColor = stats.status === 'healthy' ? '#4caf50' : 
                      stats.status === 'degraded' ? '#ff9800' : '#f44336';
  const statusIcon = stats.status === 'healthy' ? '✅' : 
                     stats.status === 'degraded' ? '⚠️' : '🔴';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Augment Health Dashboard</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      padding: 20px;
      background: var(--vscode-editor-background);
      color: var(--vscode-editor-foreground);
    }
    .header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 30px;
    }
    .status-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 14px;
      background: ${statusColor};
      color: white;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 30px;
    }
    .stat-card {
      background: var(--vscode-editor-inactiveSelectionBackground);
      border: 1px solid var(--vscode-panel-border);
      border-radius: 8px;
      padding: 16px;
    }
    .stat-label {
      font-size: 12px;
      opacity: 0.7;
      margin-bottom: 4px;
    }
    .stat-value {
      font-size: 24px;
      font-weight: 600;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 30px;
    }
    button {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
    }
    button:hover {
      background: var(--vscode-button-hoverBackground);
    }
    .secondary {
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }
    .secondary:hover {
      background: var(--vscode-button-secondaryHoverBackground);
    }
    .recommendations {
      margin-top: 30px;
      padding: 16px;
      background: var(--vscode-textBlockQuote-background);
      border-left: 4px solid var(--vscode-textBlockQuote-border);
      border-radius: 4px;
    }
    .recommendations h3 {
      margin-top: 0;
      font-size: 16px;
    }
    .recommendations ul {
      margin: 8px 0;
      padding-left: 20px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${statusIcon} Augment Health Dashboard</h1>
    <span class="status-badge">${stats.status.toUpperCase()}</span>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-label">Average Response Time</div>
      <div class="stat-value">${formatDuration(stats.avgResponseTime)}</div>
    </div>
    
    <div class="stat-card">
      <div class="stat-label">Last Response Time</div>
      <div class="stat-value">${formatDuration(stats.lastResponseTime)}</div>
    </div>
    
    <div class="stat-card">
      <div class="stat-label">Total Requests</div>
      <div class="stat-value">${stats.totalRequests}</div>
    </div>
    
    <div class="stat-card">
      <div class="stat-label">Slow Requests (>30s)</div>
      <div class="stat-value">${stats.slowRequests}</div>
    </div>
    
    <div class="stat-card">
      <div class="stat-label">Errors</div>
      <div class="stat-value">${stats.errorCount}</div>
    </div>
    
    <div class="stat-card">
      <div class="stat-label">Warnings</div>
      <div class="stat-value">${stats.warningCount}</div>
    </div>
  </div>

  ${getRecommendations(stats)}

  <div class="actions">
    <button onclick="runCommand('augmentCompanion.reportIssue')">📋 Report Issue</button>
    <button onclick="runCommand('augmentCompanion.runAutoFix')" class="secondary">🔧 Run Auto-Fix</button>
    <button onclick="runCommand('augmentCompanion.restartAugment')" class="secondary">🔄 Restart Augment</button>
    <button onclick="runCommand('augmentCompanion.clearCache')" class="secondary">🧹 Clear Cache</button>
    <button onclick="runCommand('augmentCompanion.checkNetwork')" class="secondary">🌐 Check Network</button>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    
    function runCommand(command) {
      vscode.postMessage({ command });
    }
  </script>
</body>
</html>`;
}

function getRecommendations(stats: PerformanceStats): string {
  const recommendations: string[] = [];

  if (stats.status === 'unhealthy') {
    recommendations.push('Performance is critically degraded. Try restarting Augment or clearing cache.');
    recommendations.push('Check your network connection to Augment API.');
  } else if (stats.status === 'degraded') {
    recommendations.push('Performance is slower than usual. Consider restarting Augment.');
  }

  if (stats.slowRequests > 5) {
    recommendations.push(`You have ${stats.slowRequests} slow requests. This may indicate network or API issues.`);
  }

  if (stats.errorCount > 0) {
    recommendations.push(`${stats.errorCount} errors detected. Click "Report Issue" to generate a detailed report.`);
  }

  if (recommendations.length === 0) {
    return '<div class="recommendations"><h3>✅ Everything looks good!</h3><p>Augment is performing normally.</p></div>';
  }

  return `<div class="recommendations">
    <h3>💡 Recommendations</h3>
    <ul>
      ${recommendations.map(r => `<li>${r}</li>`).join('')}
    </ul>
  </div>`;
}

