import { useState } from 'react'
import { useTranslation } from '../i18n.jsx'

function ContextViewer({ context }) {
  const { t } = useTranslation()
  const [showJson, setShowJson] = useState(false)

  if (!context) {
    return <div className="loading">{t('context.noData')}</div>
  }

  const issues = buildIssues(context)
  const cards = buildCards(context, t)
  const kpis = buildKpis(context, t)
  const health = context.health

  return (
    <div className="dashboard">
      {/* Health Score Banner */}
      {health && (
        <div className={`health-banner health-${getHealthLevel(health.score)}`}>
          <div className="health-banner-content">
            <div className="health-score-circle">
              <div className="health-score-value">{health.score}</div>
              <div className="health-score-label">/ 100</div>
            </div>
            <div className="health-info">
              <h3 className="health-status">{health.status}</h3>
              {health.issues && health.issues.length > 0 && (
                <div className="health-issues">
                  {health.issues.slice(0, 3).map((issue, idx) => (
                    <div key={idx} className={`health-issue health-issue-${issue.level.toLowerCase()}`}>
                      <span className="issue-icon" aria-hidden="true"></span>
                      <span className="issue-message">{issue.message}</span>
                    </div>
                  ))}
                  {health.issues.length > 3 && (
                    <div className="health-issue-more">
                      +{health.issues.length - 3} more issues
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-header">
        <div>
          <h2>{t('context.title')}</h2>
          <p className="text-secondary">
            {issues.length === 0 ? t('context.allgood') : t('context.issues')}
          </p>
        </div>
        <button className="btn" onClick={() => setShowJson(!showJson)}>
          {showJson ? t('context.hideJson') : t('context.showJson')}
        </button>
      </div>

      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={`kpi ${kpi.status}`}>
            <div className="kpi-label">{kpi.label}</div>
            <div className="kpi-value">{kpi.value}</div>
            {kpi.sub && <div className="kpi-sub">{kpi.sub}</div>}
          </div>
        ))}
      </div>

      <div className="card-grid">
        {cards.map((card) => (
          <div key={card.title} className="info-card">
            <div className="info-card-header">
              <span className="info-glyph" data-tone={card.status} aria-hidden="true"></span>
              <div>
                <div className="info-title">{card.title}</div>
                <div className="info-subtitle">{card.subtitle}</div>
              </div>
              <span className={`status-pill ${card.status}`}>{statusLabel(card.status, t)}</span>
            </div>
            <div className="info-body">
              {card.items.length === 0 && <div className="text-secondary">{t('context.noData')}</div>}
              {card.items.map((item) => (
                <div key={item.label} className="info-row">
                  <span className="info-label">{item.label}</span>
                  <span className="info-value">{item.value || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showJson && (
        <div className="context-preview compact" style={{ marginTop: '16px' }}>
          <pre>{JSON.stringify(context, null, 2)}</pre>
        </div>
      )}

      <style>{`
        .health-banner {
          background: var(--bg-tertiary);
          border-radius: var(--radius-lg);
          padding: var(--space-8);
          margin-bottom: var(--space-8);
          border: 1px solid var(--border-primary);
        }
        .health-banner.health-excellent {
          border-color: var(--success);
        }
        .health-banner.health-good {
          border-color: var(--info);
        }
        .health-banner.health-warning {
          border-color: var(--warning);
        }
        .health-banner.health-critical {
          border-color: var(--error);
        }
        .health-banner-content {
          display: flex;
          gap: var(--space-8);
          align-items: flex-start;
        }
        .health-score-circle {
          flex-shrink: 0;
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: var(--bg-secondary);
          border: 4px solid var(--border-primary);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-md);
        }
        .health-excellent .health-score-circle {
          border-color: var(--success);
        }
        .health-good .health-score-circle {
          border-color: var(--info);
        }
        .health-warning .health-score-circle {
          border-color: var(--warning);
        }
        .health-critical .health-score-circle {
          border-color: var(--error);
        }
        .health-score-value {
          font-size: 2.5rem;
          font-weight: 800;
          line-height: 1;
          color: var(--text-primary);
        }
        .health-score-label {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-top: var(--space-1);
        }
        .health-info {
          flex: 1;
        }
        .health-status {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0 0 var(--space-4) 0;
          color: var(--text-primary);
        }
        .health-issues {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .health-issue {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3);
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          border-left: 3px solid var(--border-primary);
        }
        .health-issue-high {
          border-left-color: var(--error);
        }
        .health-issue-medium {
          border-left-color: var(--warning);
        }
        .health-issue-low {
          border-left-color: var(--info);
        }
        .issue-icon {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--warning);
        }
        .issue-message {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }
        .health-issue-more {
          font-size: 0.875rem;
          color: var(--text-tertiary);
          font-style: italic;
          padding-left: var(--space-8);
        }

        .info-glyph {
          width: 14px;
          height: 14px;
          border-radius: 4px;
          background: var(--border-primary);
        }
        .info-glyph[data-tone='ok'] { background: var(--success); }
        .info-glyph[data-tone='warn'] { background: var(--warning); }
        .info-glyph[data-tone='error'] { background: var(--error); }
      `}</style>
    </div>
  )
}

function getHealthLevel(score) {
  if (score >= 90) return 'excellent'
  if (score >= 70) return 'good'
  if (score >= 50) return 'warning'
  return 'critical'
}

function statusLabel(status, t) {
  if (status === 'warn') return t('context.badge.warn')
  if (status === 'error') return t('context.badge.error')
  return t('context.badge.ok')
}

function buildIssues(context) {
  const issues = []
  if (context.performance?.memory?.pressure === 'HIGH') issues.push('memory')
  if (context.performance?.uptime?.status === 'NEEDS_RESTART') issues.push('uptime')
  if (context.performance?.disk?.status === 'CRITICAL') issues.push('disk')
  if (!context.network?.internetConnected) issues.push('network')
  if (!context.git?.available) issues.push('git')
  if (!context.vscode?.available) issues.push('vscode')
  return issues
}

function buildKpis(context, t) {
  return [
    {
      label: t('context.card.memory'),
      value: context.performance?.memory?.usagePercent || '—',
      sub: `${context.performance?.memory?.used || '?'} / ${context.performance?.memory?.total || '?'}`,
      status: pressureToStatus(context.performance?.memory?.pressure)
    },
    {
      label: t('context.card.uptime'),
      value: context.performance?.uptime?.hours ? `${context.performance.uptime.hours}h` : '—',
      sub: context.performance?.uptime?.status === 'NEEDS_RESTART' ? t('context.card.needsRestart') : '',
      status: uptimeToStatus(context.performance?.uptime?.status)
    },
    {
      label: t('context.card.disk'),
      value: context.performance?.disk?.usagePercent || '—',
      sub: context.performance?.disk ? `${context.performance.disk.used} / ${context.performance.disk.total}` : '',
      status: diskToStatus(context.performance?.disk?.status)
    },
    {
      label: t('context.card.network'),
      value: context.network?.internetConnected ? t('context.summary.online') : t('context.summary.offline'),
      sub: context.network?.publicIp ? `${t('context.card.ip')}: ${context.network.publicIp}` : '',
      status: context.network?.internetConnected ? 'ok' : 'error'
    }
  ]
}

function buildCards(context, t) {
  return [
    {
      title: t('context.sections.system'),
      subtitle: context.system?.platformName || context.system?.platform || '',
      status: 'ok',
      items: [
        { label: t('context.card.platform'), value: `${context.system?.platformName || context.system?.platform} ${context.system?.platformVersion}` },
        { label: t('context.card.cpu'), value: `${context.system?.cpus} ${t('context.card.cores')} ${context.system?.arch}` },
        { label: t('context.card.memory'), value: `${context.system?.freeMemory} ${t('context.card.free')} ${t('context.card.of')} ${context.system?.totalMemory}` },
        { label: t('context.card.uptime'), value: context.system?.uptime }
      ]
    },
    {
      title: t('context.sections.performance'),
      subtitle: '',
      status: pressureToStatus(context.performance?.memory?.pressure),
      items: [
        { label: t('context.card.memory'), value: context.performance?.memory?.usagePercent },
        { label: t('context.card.uptime'), value: context.performance?.uptime ? `${context.performance.uptime.hours}h` : '—' },
        { label: t('context.card.disk'), value: context.performance?.disk ? `${context.performance.disk.usagePercent}` : '—' }
      ]
    },
    {
      title: t('context.sections.vscode'),
      subtitle: context.vscode?.available ? t('context.card.detected') : t('context.summary.notDetected'),
      status: context.vscode?.available ? 'ok' : 'warn',
      items: [
        { label: t('context.card.vscodeVersion'), value: context.vscode?.version },
        { label: t('context.card.extensions'), value: context.vscode?.totalExtensions ? `${context.vscode.totalExtensions} ${t('context.card.extensionsLabel')}` : '—' },
        { label: t('context.card.telemetry'), value: context.vscode?.settings?.telemetryEnabled || '—' }
      ]
    },
    {
      title: t('context.sections.augment'),
      subtitle: context.augment?.installed ? t('context.summary.installed') : t('context.summary.notDetected'),
      status: context.augment?.installed ? 'ok' : 'warn',
      items: [
        { label: t('context.card.stable'), value: context.augment?.channels?.stable || '—' },
        { label: t('context.card.nightly'), value: context.augment?.channels?.nightly || '—' },
        { label: t('context.card.extensions'), value: context.augment?.summary ? `${context.augment.summary.total} (${context.augment.summary.stable} ${t('context.card.stable').toLowerCase()} / ${context.augment.summary.nightly} ${t('context.card.nightly').toLowerCase()})` : '—' }
      ]
    },
    {
      title: t('context.sections.git'),
      subtitle: context.git?.available ? context.git.branch : t('context.card.noRepo'),
      status: context.git?.available ? 'ok' : 'warn',
      items: [
        { label: t('context.card.gitBranch'), value: context.git?.branch },
        { label: t('context.card.gitChanges'), value: context.git?.uncommittedChanges != null ? `${context.git.uncommittedChanges} ${t('context.card.changes')}` : '—' },
        { label: t('context.card.lastCommit'), value: context.git?.commit }
      ]
    },
    {
      title: t('context.sections.network'),
      subtitle: context.network?.internetConnected ? t('context.card.connected') : t('context.card.disconnected'),
      status: context.network?.internetConnected ? 'ok' : 'error',
      items: [
        { label: t('context.card.ip'), value: context.network?.publicIp },
        { label: t('context.card.network'), value: context.network?.internetConnected ? t('context.summary.online') : t('context.summary.offline') },
        { label: t('context.card.interfaces'), value: context.network?.interfaces ? context.network.interfaces.map(i => i.address).join(', ') : '—' }
      ]
    },
    {
      title: t('context.sections.environment'),
      subtitle: '',
      status: 'ok',
      items: [
        { label: t('context.card.locale'), value: context.environment?.locale },
        { label: t('context.card.timezone'), value: context.environment?.timezone },
        { label: t('context.card.shell'), value: context.environment?.shell },
        { label: t('context.card.cwd'), value: context.environment?.cwd }
      ]
    }
  ]
}

function pressureToStatus(pressure) {
  if (pressure === 'HIGH') return 'warn'
  if (pressure === 'MEDIUM') return 'warn'
  return 'ok'
}

function uptimeToStatus(status) {
  if (status === 'NEEDS_RESTART') return 'warn'
  if (status === 'LONG') return 'warn'
  return 'ok'
}

function diskToStatus(status) {
  if (status === 'CRITICAL') return 'error'
  if (status === 'HIGH') return 'warn'
  return 'ok'
}

export default ContextViewer
