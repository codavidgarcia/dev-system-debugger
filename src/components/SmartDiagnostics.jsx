import { useState } from 'react';
import { useTranslation } from '../i18n';
import { ProgressiveLoader } from './LoadingStates';
import HealthHistory from './HealthHistory';
import ExportReport from './ExportReport';

export default function SmartDiagnostics({ diagnostics, context, loading }) {
  const { t } = useTranslation();
  const [copiedCommand, setCopiedCommand] = useState(null);
  const [expandedIssue, setExpandedIssue] = useState(null);

  // Loading steps for progressive feedback
  const loadingSteps = [
    'Capturing system information...',
    'Analyzing performance metrics...',
    'Checking development tools...',
    'Running diagnostics...',
    'Calculating health score...'
  ];

  // Show progressive loader only when loading AND no data yet
  if (loading && !diagnostics) {
    return (
      <ProgressiveLoader
        steps={loadingSteps}
        currentStep={3}
        progress={75}
      />
    );
  }

  // Show simple message if no diagnostics data available
  if (!diagnostics) {
    return (
      <div className="diagnostics-loading">
        <span className="spinner">⏳</span>
        <p>{t('diagnostics.loading')}</p>
      </div>
    );
  }

  const copyCommand = (command) => {
    navigator.clipboard.writeText(command);
    setCopiedCommand(command);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  const toggleIssue = (issueId) => {
    setExpandedIssue(expandedIssue === issueId ? null : issueId);
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'var(--error)',
      high: 'var(--warning)',
      medium: 'var(--info)',
      low: 'var(--text-secondary)'
    };
    return colors[severity] || colors.low;
  };

  const getHealthColor = (score) => {
    if (score >= 90) return 'var(--success)';
    if (score >= 75) return 'var(--primary)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--error)';
  };

  if (diagnostics.issues.length === 0) {
    return (
      <div className="smart-diagnostics">
        <div className="diagnostics-all-good">
          <div className="all-good-icon" aria-hidden="true"></div>
          <h3>{t('diagnostics.allGood')}</h3>
          <p>{diagnostics.summary}</p>
          <div className="health-score-large" style={{ color: getHealthColor(diagnostics.healthScore) }}>
            {diagnostics.healthScore}/100
          </div>
        </div>
        <HealthHistory 
          currentScore={diagnostics.healthScore} 
          currentStatus={diagnostics.status} 
        />
        <ExportReport context={context} diagnostics={diagnostics} />
      </div>
    );
  }

  return (
    <div className="smart-diagnostics">
      {/* Health Score Header */}
      <div className="diagnostics-header">
        <div className="header-content">
          <h3>{t('diagnostics.smartDiagnostics')}</h3>
          <p className="diagnostics-summary">{diagnostics.summary}</p>
        </div>
        <div className="health-score-badge">
          <div className="score-label">{t('diagnostics.healthScore')}</div>
          <div className="score-value" style={{ color: getHealthColor(diagnostics.healthScore) }}>
            {diagnostics.healthScore}
          </div>
          <div className="score-status">{diagnostics.status}</div>
        </div>
      </div>

      {/* Health History */}
      <HealthHistory 
        currentScore={diagnostics.healthScore} 
        currentStatus={diagnostics.status} 
      />

      {/* Issues List */}
      <div className="issues-list">
        {diagnostics.issues.map((issue) => (
            <div
              key={issue.id}
              className={`issue-card severity-${issue.severity} ${expandedIssue === issue.id ? 'expanded' : ''}`}
            >
              <div className="issue-header" onClick={() => toggleIssue(issue.id)}>
                <div className="issue-title-row">
                <span
                  className="severity-icon"
                  aria-hidden="true"
                  style={{ backgroundColor: getSeverityColor(issue.severity) }}
                ></span>
                <h4>{issue.title}</h4>
                <span className="expand-icon">{expandedIssue === issue.id ? '▼' : '▶'}</span>
              </div>
              <div className="issue-meta">
                <span className="category-badge">{issue.category}</span>
                <span className="severity-badge" style={{ color: getSeverityColor(issue.severity) }}>
                  {issue.severity}
                </span>
              </div>
            </div>

            {expandedIssue === issue.id && (
              <div className="issue-details">
                <div className="issue-description">
                  <p><strong>{t('diagnostics.description')}:</strong> {issue.description}</p>
                  {issue.impact && (
                    <p className="impact-text">
                      <strong>{t('diagnostics.impact')}:</strong> {issue.impact}
                    </p>
                  )}
                </div>

                    {issue.suggestion && (
                    <div className="suggestion-box">
                    <div className="suggestion-header">
                      <span className="suggestion-icon" aria-hidden="true"></span>
                      <h5>{issue.suggestion.title}</h5>
                      {issue.suggestion.estimatedTime && (
                        <span className="time-badge">ETA {issue.suggestion.estimatedTime}</span>
                      )}
                    </div>

                    {issue.suggestion.steps && (
                      <ol className="steps-list">
                        {issue.suggestion.steps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    )}

                    {issue.suggestion.command && (
                      <div className="command-box">
                        <code>{issue.suggestion.command}</code>
                        <button
                          onClick={() => copyCommand(issue.suggestion.command)}
                          className="copy-command-btn"
                          title={t('diagnostics.copyCommand')}
                        >
                          {copiedCommand === issue.suggestion.command ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    )}

                    {issue.suggestion.commands && (
                      <div className="commands-list">
                        {issue.suggestion.commands.map((cmd, idx) => (
                          <div key={idx} className="command-item">
                            <span className="command-label">{cmd.label}:</span>
                            <div className="command-box">
                              <code>{cmd.command}</code>
                              <button
                                onClick={() => copyCommand(cmd.command)}
                                className="copy-command-btn"
                              >
                                {copiedCommand === cmd.command ? 'Copied' : 'Copy'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {issue.suggestion.warning && (
                      <div className="warning-box">
                        Warning: {issue.suggestion.warning}
                      </div>
                    )}

                    {issue.suggestion.docs && (
                      <a
                        href={issue.suggestion.docs}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="docs-link"
                      >
                        {t('diagnostics.learnMore')} →
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Export Report Button */}
      <ExportReport context={context} diagnostics={diagnostics} />

      <style>{`
        .smart-diagnostics {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .diagnostics-loading {
          text-align: center;
          padding: var(--space-12);
          color: var(--text-secondary);
        }

        .diagnostics-all-good {
          text-align: center;
          padding: var(--space-12);
          background: var(--success-muted);
          border-radius: var(--radius-lg);
          border: 1px solid var(--success);
        }

        .all-good-icon {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: var(--success-muted);
          border: 2px solid var(--success);
          margin: 0 auto var(--space-4);
        }

        .health-score-large {
          font-size: 3rem;
          font-weight: var(--weight-bold);
          margin-top: var(--space-4);
        }

        .diagnostics-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: var(--space-6);
          padding: var(--space-6);
          background: var(--bg-elevated);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-primary);
        }

        .header-content h3 {
          font-size: var(--text-2xl);
          font-weight: var(--weight-bold);
          margin-bottom: var(--space-2);
        }

        .diagnostics-summary {
          color: var(--text-secondary);
          font-size: var(--text-base);
        }

        .health-score-badge {
          text-align: center;
          padding: var(--space-4);
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
          min-width: 120px;
        }

        .score-label {
          font-size: var(--text-xs);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-secondary);
          margin-bottom: var(--space-2);
        }

        .score-value {
          font-size: 2.5rem;
          font-weight: var(--weight-bold);
          line-height: 1;
        }

        .score-status {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin-top: var(--space-2);
        }

        .issues-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .issue-card {
          background: var(--bg-elevated);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-primary);
          overflow: hidden;
          transition: all var(--transition-base);
        }

        .issue-card:hover {
          border-color: var(--border-focus);
          box-shadow: var(--shadow-md);
        }

        .issue-card.severity-critical {
          border-left: 4px solid var(--error);
        }

        .issue-card.severity-high {
          border-left: 4px solid var(--warning);
        }

        .issue-card.severity-medium {
          border-left: 4px solid var(--info);
        }

        .issue-card.severity-low {
          border-left: 4px solid var(--text-secondary);
        }

        .issue-header {
          padding: var(--space-5);
          cursor: pointer;
          user-select: none;
        }

        .issue-title-row {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-3);
        }

        .severity-icon {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          display: inline-block;
        }

        .issue-title-row h4 {
          flex: 1;
          font-size: var(--text-lg);
          font-weight: var(--weight-semibold);
          margin: 0;
        }

        .expand-icon {
          color: var(--text-secondary);
          font-size: var(--text-sm);
        }

        .issue-meta {
          display: flex;
          gap: var(--space-2);
          align-items: center;
          margin-left: calc(var(--text-xl) + var(--space-3));
        }

        .category-badge {
          padding: 4px 10px;
          background: var(--bg-secondary);
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
        }

        .severity-badge {
          padding: 4px 10px;
          background: var(--bg-secondary);
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: var(--weight-semibold);
        }

        .issue-details {
          padding: 0 var(--space-5) var(--space-5);
          animation: slideDown 0.2s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .issue-description {
          margin-bottom: var(--space-4);
          padding: var(--space-4);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
        }

        .issue-description p {
          margin: 0 0 var(--space-2);
          line-height: var(--leading-relaxed);
        }

        .impact-text {
          color: var(--text-secondary);
          font-size: var(--text-sm);
        }

        .suggestion-box {
          padding: var(--space-5);
          background: var(--bg-tertiary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-lg);
        }

        .suggestion-header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
        }

        .suggestion-icon {
          width: 14px;
          height: 14px;
          border-radius: 4px;
          background: var(--info);
        }

        .suggestion-header h5 {
          flex: 1;
          font-size: var(--text-lg);
          font-weight: var(--weight-semibold);
          margin: 0;
        }

        .time-badge {
          padding: 4px 10px;
          background: var(--bg-elevated);
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          color: var(--text-secondary);
        }

        .steps-list {
          margin: var(--space-4) 0;
          padding-left: var(--space-6);
        }

        .steps-list li {
          margin-bottom: var(--space-2);
          line-height: var(--leading-relaxed);
        }

        .command-box {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3);
          background: var(--bg-primary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          margin: var(--space-3) 0;
          font-family: var(--font-mono);
        }

        .command-box code {
          flex: 1;
          font-size: var(--text-sm);
          color: var(--primary);
        }

        .copy-command-btn {
          padding: var(--space-2);
          background: var(--bg-secondary);
          border: 1px solid var(--border-secondary);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all var(--transition-fast);
          font-size: var(--text-sm);
        }

        .copy-command-btn:hover {
          background: var(--bg-hover);
          border-color: var(--border-focus);
        }

        .commands-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          margin: var(--space-4) 0;
        }

        .command-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .command-label {
          font-size: var(--text-sm);
          font-weight: var(--weight-medium);
          color: var(--text-secondary);
        }

        .warning-box {
          padding: var(--space-3);
          background: var(--warning-muted);
          border: 1px solid var(--warning);
          border-radius: var(--radius-md);
          color: var(--warning);
          font-size: var(--text-sm);
          margin: var(--space-3) 0;
        }

        .docs-link {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          background: var(--bg-elevated);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-md);
          color: var(--primary);
          text-decoration: none;
          font-weight: var(--weight-medium);
          transition: all var(--transition-fast);
          margin-top: var(--space-3);
        }

        .docs-link:hover {
          background: var(--bg-hover);
          border-color: var(--border-focus);
          transform: translateX(4px);
        }

        @media (max-width: 768px) {
          .diagnostics-header {
            flex-direction: column;
          }

          .health-score-badge {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
