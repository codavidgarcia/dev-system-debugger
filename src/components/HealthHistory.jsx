import React, { useState, useEffect } from 'react';
import { useTranslation } from '../i18n';

const HISTORY_KEY = 'devcontext-health-history';
const MAX_HISTORY = 20;

function HealthHistory({ currentScore, currentStatus }) {
  const { t } = useTranslation();
  const [history, setHistory] = useState([]);
  const [showAll, setShowAll] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(HISTORY_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        setHistory([]);
      }
    }
  }, []);

  // Add current score to history when it changes
  useEffect(() => {
    if (currentScore === undefined || currentScore === null) return;

    const now = new Date();
    const newEntry = {
      score: currentScore,
      status: currentStatus,
      timestamp: now.toISOString(),
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setHistory(prev => {
      // Don't add if same score as last entry within 5 minutes
      if (prev.length > 0) {
        const last = prev[0];
        const lastTime = new Date(last.timestamp).getTime();
        const nowTime = now.getTime();
        if (last.score === currentScore && (nowTime - lastTime) < 5 * 60 * 1000) {
          return prev;
        }
      }

      const updated = [newEntry, ...prev].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, [currentScore, currentStatus]);

  const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--success)';
    if (score >= 60) return 'var(--warning)';
    return 'var(--error)';
  };

  const getTrend = () => {
    if (history.length < 2) return null;
    const recent = history.slice(0, 5);
    const avgRecent = recent.reduce((a, b) => a + b.score, 0) / recent.length;
    const older = history.slice(5, 10);
    if (older.length === 0) return null;
    const avgOlder = older.reduce((a, b) => a + b.score, 0) / older.length;
    
    const diff = avgRecent - avgOlder;
    if (diff > 5) return { direction: 'up', label: 'Improving' };
    if (diff < -5) return { direction: 'down', label: 'Declining' };
    return { direction: 'stable', label: 'Stable' };
  };

  const trend = getTrend();
  const displayHistory = showAll ? history : history.slice(0, 5);

  if (history.length === 0) {
    return null;
  }

  return (
    <div className="health-history">
      <div className="history-header">
        <h4>Health history</h4>
        {trend && (
          <span className={`trend trend-${trend.direction}`}>
            {trend.label}
          </span>
        )}
      </div>

      <div className="history-chart">
        {history.slice(0, 10).map((entry, i) => (
          <div
            key={i}
            className="chart-bar"
            style={{
              height: `${entry.score}%`,
              backgroundColor: getScoreColor(entry.score),
              opacity: 1 - (i * 0.08)
            }}
            title={`${entry.score}/100 - ${entry.date} ${entry.time}`}
          />
        ))}
      </div>

      <div className="history-list">
        {displayHistory.map((entry, i) => (
          <div key={i} className="history-entry">
            <span className="entry-score" style={{ color: getScoreColor(entry.score) }}>
              {entry.score}
            </span>
            <span className="entry-status">{entry.status}</span>
            <span className="entry-time">{entry.date} {entry.time}</span>
          </div>
        ))}
      </div>

      <div className="history-actions">
        {history.length > 5 && (
          <button className="btn-link" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show less' : `Show all (${history.length})`}
          </button>
        )}
        <button className="btn-link danger" onClick={clearHistory}>
          Clear history
        </button>
      </div>

      <style>{`
        .health-history {
          background: var(--bg-secondary);
          border: 1px solid var(--border-primary);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          margin-top: var(--space-4);
        }

        .history-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-4);
        }

        .history-header h4 {
          margin: 0;
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .trend {
          font-size: var(--text-xs);
          padding: 4px 8px;
          border-radius: var(--radius-full);
          background: var(--bg-tertiary);
        }

        .trend-up {
          color: var(--success);
        }

        .trend-down {
          color: var(--error);
        }

        .trend-stable {
          color: var(--text-secondary);
        }

        .history-chart {
          display: flex;
          align-items: flex-end;
          gap: 4px;
          height: 60px;
          padding: var(--space-2) 0;
          border-bottom: 1px solid var(--border-secondary);
          margin-bottom: var(--space-3);
        }

        .chart-bar {
          flex: 1;
          min-width: 8px;
          border-radius: 2px 2px 0 0;
          transition: all 0.2s;
          cursor: pointer;
        }

        .chart-bar:hover {
          opacity: 1 !important;
          transform: scaleY(1.05);
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          max-height: 200px;
          overflow-y: auto;
        }

        .history-entry {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2);
          background: var(--bg-elevated);
          border-radius: var(--radius-sm);
          font-size: var(--text-sm);
        }

        .entry-score {
          font-weight: bold;
          min-width: 30px;
        }

        .entry-status {
          flex: 1;
          color: var(--text-secondary);
          text-transform: capitalize;
        }

        .entry-time {
          color: var(--text-tertiary);
          font-size: var(--text-xs);
        }

        .history-actions {
          display: flex;
          justify-content: space-between;
          margin-top: var(--space-3);
          padding-top: var(--space-3);
          border-top: 1px solid var(--border-secondary);
        }

        .btn-link {
          background: none;
          border: none;
          color: var(--primary);
          font-size: var(--text-xs);
          cursor: pointer;
          padding: var(--space-1) var(--space-2);
        }

        .btn-link:hover {
          text-decoration: underline;
        }

        .btn-link.danger {
          color: var(--text-tertiary);
        }

        .btn-link.danger:hover {
          color: var(--error);
        }
      `}</style>
    </div>
  );
}

export default HealthHistory;
