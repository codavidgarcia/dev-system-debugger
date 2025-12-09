import React, { useState } from 'react';
import { useTranslation } from '../i18n';
import SkeletonLoader from './LoadingStates';

function SystemOptimizer({ context, loading }) {
  const { t } = useTranslation();
  const [copiedCommand, setCopiedCommand] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);

  if (loading) {
    return (
      <div className="optimizer">
        <SkeletonLoader type="card" count={4} height="120px" />
      </div>
    );
  }

  if (!context || !context.health) {
    return (
      <div className="optimizer-empty">
        <div className="empty-icon" aria-hidden="true"></div>
        <h3>{t('optimizer.noData')}</h3>
        <p>{t('optimizer.noDataDesc')}</p>
      </div>
    );
  }

  const { health, processes } = context;

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--error)';
  };

  const getPriorityColor = (priority) => {
    if (priority === 'high') return 'var(--error)';
    if (priority === 'medium') return 'var(--warning)';
    return 'var(--info)';
  };

  const handleCopyCommand = (command) => {
    navigator.clipboard.writeText(command);
    setCopiedCommand(command);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  const scoreColor = getScoreColor(health.score);

  return (
    <div className="system-optimizer">
      {/* Health Score Card */}
        <div className="health-score-card">
          <div className="score-circle" style={{ borderColor: scoreColor, color: scoreColor }}>
            <span className="score-value">{health.score}</span>
            <span className="score-label">/ 100</span>
          </div>
          <div className="health-status">
            <h3>System Status: <span style={{ color: scoreColor }}>{health.status}</span></h3>
            <p>{health.issues.length === 0 
            ? 'All systems nominal - your environment is healthy.' 
            : `Found ${health.issues.length} issue${health.issues.length > 1 ? 's' : ''} to address`}
          </p>
          </div>
        </div>

      {/* Smart Recommendations */}
      {health.recommendations && health.recommendations.length > 0 && (
        <div className="section">
          <h3 className="section-title">Smart suggestions</h3>
          <div className="suggestions-grid">
            {health.recommendations.map((rec, index) => (
              <div
                key={index}
                className="suggestion-card"
                style={{ borderLeftColor: getPriorityColor(rec.priority) }}
              >
                <div className="suggestion-header">
                  <span className="suggestion-icon" aria-hidden="true"></span>
                  <div className="suggestion-content">
                    <h4>{rec.title}</h4>
                    {rec.description && <p>{rec.description}</p>}
                  </div>
                  <span className={`priority-badge priority-${rec.priority}`}>
                    {rec.priority}
                  </span>
                </div>
                {rec.actions && (
                  <div className="suggestion-actions">
                    {rec.actions.map((action, idx) => (
                      <div key={idx} className="action-item">
                        {action.type === 'command' && (
                          <div className="command-row">
                            <code>{action.command}</code>
                            <button
                              className={`btn-copy ${action.dangerous ? 'dangerous' : ''}`}
                              onClick={() => handleCopyCommand(action.command)}
                            >
                              {copiedCommand === action.command ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        )}
                        {action.type === 'suggestion' && (
                          <span className="suggestion-text">{action.label}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Auto-Detected Issues */}
      {health.detectedIssues && health.detectedIssues.length > 0 && (
        <div className="section">
          <h3 className="section-title">Auto-detected issues</h3>
          <div className="issues-grid">
            {health.detectedIssues.map((issue, index) => (
              <div
                key={index}
                className={`issue-card severity-${issue.severity}`}
              >
                <div className="issue-header">
                  <span className={`severity-dot severity-${issue.severity}`}></span>
                  <span className="issue-type">{issue.type}</span>
                </div>
                <h4>{issue.title}</h4>
                <p>{issue.message}</p>
                {issue.suggestion && <p className="suggestion-hint">{issue.suggestion}</p>}
                {issue.command && (
                  <div className="command-row">
                    <code>{issue.command}</code>
                    <button
                      className="btn-copy"
                      onClick={() => handleCopyCommand(issue.command)}
                    >
                      {copiedCommand === issue.command ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Resource Consumers */}
      {processes && (processes.memory?.length > 0 || processes.cpu?.length > 0) && (
          <div className="section">
            <h3 className="section-title">Top resource consumers</h3>
            <div className="processes-grid">
              {processes.memory && processes.memory.length > 0 && (
                <div className="process-list">
                  <h4>Memory</h4>
                  {processes.memory.slice(0, 5).map((proc, i) => (
                    <div key={i} className="process-row">
                      <span className="proc-name" title={proc.name}>
                        {proc.name.split('/').pop()}
                      </span>
                    <span className={`proc-stat ${parseFloat(proc.mem) > 5 ? 'warning' : ''}`}>
                      {proc.mem}%
                    </span>
                    <button
                      className="btn-kill"
                      onClick={() => handleCopyCommand(`kill -9 ${proc.pid}`)}
                      title="Copy kill command"
                    >
                      {copiedCommand === `kill -9 ${proc.pid}` ? 'Copied' : 'Kill cmd'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {processes.cpu && processes.cpu.length > 0 && (
              <div className="process-list">
                <h4>CPU</h4>
                {processes.cpu.slice(0, 5).map((proc, i) => (
                  <div key={i} className="process-row">
                    <span className="proc-name" title={proc.name}>
                      {proc.name.split('/').pop()}
                    </span>
                    <span className={`proc-stat ${parseFloat(proc.cpu) > 50 ? 'warning' : ''}`}>
                      {proc.cpu}%
                    </span>
                    <button
                      className="btn-kill"
                      onClick={() => handleCopyCommand(`kill -9 ${proc.pid}`)}
                      title="Copy kill command"
                    >
                      {copiedCommand === `kill -9 ${proc.pid}` ? 'Copied' : 'Kill cmd'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* All Good State */}
      {health.issues.length === 0 &&
        (!health.recommendations || health.recommendations.length === 0) &&
        (!health.detectedIssues || health.detectedIssues.length === 0) && (
          <div className="all-good">
            <div className="icon" aria-hidden="true"></div>
            <h3>System Optimized</h3>
            <p>Your environment is running smoothly with no issues detected.</p>
          </div>
        )}

      <style>{`
        .system-optimizer {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .optimizer-empty {
          text-align: center;
          padding: var(--space-12);
          color: var(--text-secondary);
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
          border: 1px dashed var(--border-primary);
        }

        .empty-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: var(--warning-muted);
          border: 2px solid var(--warning);
          margin: 0 auto var(--space-4);
        }

        .health-score-card {
          display: flex;
          align-items: center;
          gap: var(--space-8);
          padding: var(--space-8);
          background: var(--bg-secondary);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-primary);
        }

        .score-circle {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          border: 8px solid;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          flex-shrink: 0;
        }

        .score-value {
          font-size: 2rem;
          line-height: 1;
        }

        .score-label {
          font-size: 0.75rem;
          opacity: 0.7;
        }

        .health-status h3 {
          margin-bottom: var(--space-2);
          font-size: var(--text-xl);
        }

        .health-status p {
          color: var(--text-secondary);
          margin: 0;
        }

        .section {
          margin-bottom: var(--space-4);
        }

        .section-title {
          margin-bottom: var(--space-4);
          font-size: var(--text-lg);
          font-weight: var(--weight-semibold);
        }

        .suggestions-grid,
        .issues-grid {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .suggestion-card,
        .issue-card {
          background: var(--bg-elevated);
          border: 1px solid var(--border-primary);
          border-left: 4px solid var(--primary);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .suggestion-header {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          margin-bottom: var(--space-3);
        }

        .suggestion-icon {
          width: 14px;
          height: 14px;
          border-radius: 4px;
          background: var(--info);
          flex-shrink: 0;
        }

        .suggestion-content {
          flex: 1;
        }

        .suggestion-content h4 {
          margin: 0 0 var(--space-1) 0;
          font-size: var(--text-base);
        }

        .suggestion-content p {
          margin: 0;
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .priority-badge {
          padding: 4px 10px;
          border-radius: var(--radius-full);
          font-size: var(--text-xs);
          font-weight: 600;
          text-transform: uppercase;
        }

        .priority-high {
          background: rgba(239, 68, 68, 0.15);
          color: var(--error);
        }

        .priority-medium {
          background: rgba(251, 191, 36, 0.15);
          color: var(--warning);
        }

        .priority-low {
          background: rgba(59, 130, 246, 0.15);
          color: var(--info);
        }

        .suggestion-actions {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .command-row {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          background: var(--bg-primary);
          padding: var(--space-2) var(--space-3);
          border-radius: var(--radius-md);
          font-family: var(--font-mono);
        }

        .command-row code {
          flex: 1;
          font-size: var(--text-sm);
          color: var(--primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .btn-copy {
          background: var(--bg-secondary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-sm);
          padding: 4px 8px;
          cursor: pointer;
          transition: all 0.2s;
          font-size: var(--text-sm);
        }

        .btn-copy:hover {
          background: var(--bg-hover);
        }

        .btn-copy.dangerous {
          border-color: var(--error);
        }

        .suggestion-text {
          color: var(--text-secondary);
          font-size: var(--text-sm);
        }

        .issue-card {
          border-left-color: var(--info);
        }

        .issue-card.severity-critical {
          border-left-color: var(--error);
        }

        .issue-card.severity-high {
          border-left-color: var(--warning);
        }

        .issue-card.severity-medium {
          border-left-color: var(--info);
        }

        .issue-card.severity-low {
          border-left-color: var(--text-secondary);
        }

        .issue-header {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }

        .severity-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--info);
        }

        .severity-dot.severity-critical {
          background: var(--error);
        }

        .severity-dot.severity-high {
          background: var(--warning);
        }

        .issue-type {
          font-size: var(--text-xs);
          color: var(--text-tertiary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .issue-card h4 {
          margin: 0 0 var(--space-2) 0;
          font-size: var(--text-base);
        }

        .issue-card p {
          margin: 0 0 var(--space-2) 0;
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .suggestion-hint {
          font-style: italic;
          color: var(--text-primary) !important;
        }

        .processes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: var(--space-4);
        }

        .process-list {
          background: var(--bg-elevated);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
        }

        .process-list h4 {
          margin: 0 0 var(--space-3) 0;
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .process-row {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) 0;
          border-bottom: 1px solid var(--border-secondary);
        }

        .process-row:last-child {
          border-bottom: none;
        }

        .proc-name {
          flex: 1;
          font-size: var(--text-sm);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .proc-stat {
          font-family: var(--font-mono);
          font-size: var(--text-sm);
          color: var(--text-secondary);
          min-width: 50px;
          text-align: right;
        }

        .proc-stat.warning {
          color: var(--warning);
          font-weight: 600;
        }

        .btn-kill {
          background: transparent;
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-sm);
          padding: 4px 8px;
          cursor: pointer;
          font-size: var(--text-sm);
          transition: all 0.2s;
        }

        .btn-kill:hover {
          background: rgba(239, 68, 68, 0.1);
          border-color: var(--error);
        }

        .all-good {
          text-align: center;
          padding: var(--space-12);
          background: var(--success-muted);
          border: 1px solid var(--success);
          border-radius: var(--radius-lg);
        }

        .all-good .icon {
          width: 48px;
          height: 48px;
          border-radius: 16px;
          background: var(--success);
          margin: 0 auto var(--space-4);
        }

        .all-good h3 {
          margin: 0 0 var(--space-2) 0;
          color: var(--success);
        }

        .all-good p {
          margin: 0;
          color: var(--text-secondary);
        }

        @media (max-width: 768px) {
          .health-score-card {
            flex-direction: column;
            text-align: center;
          }

          .processes-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default SystemOptimizer;
