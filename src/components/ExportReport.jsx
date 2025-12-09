import React, { useState } from 'react';
import { useTranslation } from '../i18n';

function ExportReport({ context, diagnostics }) {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState(false);

  const generateReport = () => {
    if (!context) return null;

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { 
      year: 'numeric', month: 'long', day: 'numeric' 
    });
    const timeStr = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', minute: '2-digit' 
    });

    const healthScore = diagnostics?.healthScore || context?.health?.score || 'N/A';
    const healthStatus = diagnostics?.status || context?.health?.status || 'Unknown';
    const scoreLabel = healthScore >= 90 ? 'Excellent' : healthScore >= 75 ? 'Stable' : healthScore >= 60 ? 'Monitor' : 'Action needed';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevContext Report - ${dateStr}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #1a1a2e;
      background: #ffffff;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      text-align: center;
      padding-bottom: 30px;
      border-bottom: 2px solid #e0e0e0;
      margin-bottom: 30px;
    }
    .header h1 {
      font-size: 28px;
      color: #1a1a2e;
      margin-bottom: 8px;
    }
    .header .subtitle {
      color: #666;
      font-size: 14px;
    }
    .health-banner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
      padding: 24px;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-radius: 12px;
      margin-bottom: 30px;
    }
    .health-score {
      font-size: 48px;
      font-weight: bold;
      color: ${healthScore >= 80 ? '#22c55e' : healthScore >= 60 ? '#f59e0b' : '#ef4444'};
    }
    .health-info h2 {
      font-size: 20px;
      margin-bottom: 4px;
    }
    .health-info .status {
      color: #666;
    }
    .section {
      margin-bottom: 30px;
    }
    .section h3 {
      font-size: 18px;
      color: #1a1a2e;
      padding-bottom: 10px;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 15px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 10px 12px;
      background: #f8f9fa;
      border-radius: 6px;
    }
    .info-item .label {
      color: #666;
      font-size: 13px;
    }
    .info-item .value {
      font-weight: 600;
      color: #1a1a2e;
      font-size: 13px;
    }
    .issue-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .issue-card {
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid;
    }
    .issue-card.critical { 
      background: #fef2f2; 
      border-color: #ef4444; 
    }
    .issue-card.high { 
      background: #fffbeb; 
      border-color: #f59e0b; 
    }
    .issue-card.medium { 
      background: #f0f9ff; 
      border-color: #3b82f6; 
    }
    .issue-card.low { 
      background: #f8fafc; 
      border-color: #94a3b8; 
    }
    .issue-card h4 {
      font-size: 14px;
      margin-bottom: 6px;
    }
    .issue-card p {
      font-size: 13px;
      color: #666;
      margin-bottom: 8px;
    }
    .issue-card .fix {
      font-size: 12px;
      color: #3b82f6;
      font-style: italic;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
    .no-issues {
      text-align: center;
      padding: 30px;
      background: #f0fdf4;
      border-radius: 8px;
      color: #166534;
    }
    .no-issues .icon { font-size: 32px; margin-bottom: 10px; }
    @media print {
      body { padding: 20px; }
      .health-banner { break-inside: avoid; }
      .issue-card { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>DevContext Report</h1>
    <p class="subtitle">Generated on ${dateStr} at ${timeStr}</p>
  </div>

  <div class="health-banner">
    <div class="health-score">${healthScore}</div>
    <div class="health-info">
      <h2>Health Score</h2>
      <p class="status">Status: ${healthStatus} — ${scoreLabel}</p>
    </div>
  </div>

  <div class="section">
    <h3>System Information</h3>
    <div class="info-grid">
      ${context.system ? `
        <div class="info-item">
          <span class="label">Operating System</span>
          <span class="value">${context.system.platformName || context.system.platform} ${context.system.platformVersion || ''}</span>
        </div>
        <div class="info-item">
          <span class="label">Architecture</span>
          <span class="value">${context.system.arch}</span>
        </div>
        <div class="info-item">
          <span class="label">CPU Cores</span>
          <span class="value">${context.system.cpus}</span>
        </div>
        <div class="info-item">
          <span class="label">Total Memory</span>
          <span class="value">${context.system.totalMemory}</span>
        </div>
      ` : '<div class="info-item"><span class="label">System info not available</span></div>'}
    </div>
  </div>

  ${context.performance ? `
  <div class="section">
    <h3>Performance</h3>
    <div class="info-grid">
      <div class="info-item">
        <span class="label">Memory Usage</span>
        <span class="value">${context.performance.memory?.usagePercent || 'N/A'}%</span>
      </div>
      <div class="info-item">
        <span class="label">Memory Used</span>
        <span class="value">${context.performance.memory?.used || 'N/A'}</span>
      </div>
      ${context.performance.disk ? `
        <div class="info-item">
          <span class="label">Disk Usage</span>
          <span class="value">${context.performance.disk.usagePercent}%</span>
        </div>
        <div class="info-item">
          <span class="label">Disk Free</span>
          <span class="value">${context.performance.disk.available}</span>
        </div>
      ` : ''}
      <div class="info-item">
        <span class="label">System Uptime</span>
        <span class="value">${context.performance.uptime?.hours || context.system?.uptime || 'N/A'} hours</span>
      </div>
    </div>
  </div>
  ` : ''}

  ${context.environment ? `
  <div class="section">
    <h3>Environment</h3>
    <div class="info-grid">
      <div class="info-item">
        <span class="label">Node.js</span>
        <span class="value">${context.environment.node || 'N/A'}</span>
      </div>
      <div class="info-item">
        <span class="label">npm</span>
        <span class="value">${context.environment.npm || 'N/A'}</span>
      </div>
      <div class="info-item">
        <span class="label">Shell</span>
        <span class="value">${context.environment.shell || 'N/A'}</span>
      </div>
      <div class="info-item">
        <span class="label">Timezone</span>
        <span class="value">${context.environment.timezone || 'N/A'}</span>
      </div>
    </div>
  </div>
  ` : ''}

  ${context.git?.available ? `
  <div class="section">
    <h3>Git Status</h3>
    <div class="info-grid">
      <div class="info-item">
        <span class="label">Branch</span>
        <span class="value">${context.git.branch}</span>
      </div>
      <div class="info-item">
        <span class="label">Last Commit</span>
        <span class="value">${context.git.commit}</span>
      </div>
      <div class="info-item">
        <span class="label">Status</span>
        <span class="value">${context.git.isClean ? 'Clean workspace' : `${context.git.uncommittedChanges} changes`}</span>
      </div>
    </div>
  </div>
  ` : ''}

  <div class="section">
    <h3>Diagnostics</h3>
    ${diagnostics?.issues?.length > 0 ? `
      <div class="issue-list">
        ${diagnostics.issues.map(issue => `
          <div class="issue-card ${issue.severity}">
            <h4>${issue.title}</h4>
            <p>${issue.description}</p>
            ${issue.suggestion?.title ? `<p class="fix">Suggested fix: ${issue.suggestion.title}</p>` : ''}
          </div>
        `).join('')}
      </div>
    ` : `
      <div class="no-issues">
        <div class="icon"></div>
        <p><strong>All systems nominal.</strong></p>
        <p>No issues detected in your development environment.</p>
      </div>
    `}
  </div>

  <div class="footer">
    <p>Generated by DevContext Pro • Session: ${context.sessionId || 'N/A'}</p>
    <p>This report can be printed to PDF using your browser's print function (Ctrl/Cmd + P)</p>
  </div>
</body>
</html>
    `.trim();
  };

  const handleExport = () => {
    setExporting(true);
    
    const report = generateReport();
    if (!report) {
      setExporting(false);
      return;
    }

    // Open in new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(report);
    printWindow.document.close();
    
    // Auto-trigger print dialog
    setTimeout(() => {
      printWindow.print();
      setExporting(false);
    }, 500);
  };

  const handleDownloadHTML = () => {
    const report = generateReport();
    if (!report) return;

    const blob = new Blob([report], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devcontext-report-${new Date().toISOString().split('T')[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="export-report">
      <button 
        className="btn-export" 
        onClick={handleExport}
        disabled={exporting || !context}
      >
        {exporting ? 'Generating…' : 'Export report (PDF)'}
      </button>
      <button 
        className="btn-export secondary" 
        onClick={handleDownloadHTML}
        disabled={!context}
      >
        Download HTML
      </button>

      <style>{`
        .export-report {
          display: flex;
          gap: var(--space-2);
          margin-top: var(--space-4);
        }

        .btn-export {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          background: var(--primary);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-export:hover:not(:disabled) {
          background: var(--primary-hover);
          transform: translateY(-1px);
        }

        .btn-export:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-export.secondary {
          background: var(--bg-secondary);
          color: var(--text-primary);
          border: 1px solid var(--border-primary);
        }

        .btn-export.secondary:hover:not(:disabled) {
          background: var(--bg-tertiary);
          border-color: var(--border-focus);
        }
      `}</style>
    </div>
  );
}

export default ExportReport;
