import { useMemo } from 'react'
import { useTranslation } from '../i18n.jsx'

function ContextSummary({ context }) {
  const { t } = useTranslation()
  const summary = useMemo(() => buildSummary(context, t), [context, t])

  return (
    <div className="context-summary">
      <div className="context-summary__header">
        <div>
          <div className="eyebrow">{t('context.summary.title')}</div>
          <h3>{t('context.summary.subtitle')}</h3>
        </div>
        <div className="context-summary__session">
          <span className="pill">{context?.sessionId || '—'}</span>
          <span className="pill muted">
            {context?.timestamp ? new Date(context.timestamp).toLocaleTimeString() : t('context.summary.noTime')}
          </span>
        </div>
      </div>

      {!context && (
        <div className="context-summary__empty">
          {t('context.summary.empty')}
        </div>
      )}

      {context && (
        <div className="summary-grid">
          {summary.map((item) => (
            <div key={item.label} className="summary-card">
              <div className="summary-label">{item.label}</div>
              <div className="summary-value">{item.value || '—'}</div>
              {item.meta && <div className="summary-meta">{item.meta}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function buildSummary(context, t) {
  if (!context) return []

  // Git info
  const gitBranch = context.git?.available
    ? context.git.branch
    : t('context.summary.noRepo')
  const commit = context.git?.commit ? context.git.commit.slice(0, 7) : '—'
  const gitChanges = context.git?.uncommittedChanges > 0
    ? `${context.git.uncommittedChanges} ${t('context.summary.uncommitted')}`
    : null

  // OS info - use platformName if available, fallback to platform
  const osName = context.system?.platformName || context.system?.platform || '—'
  const osVersion = context.system?.platformVersion || ''
  const os = osVersion ? `${osName} ${osVersion}` : osName
  const arch = context.system?.arch || ''

  // VSCode info
  const vscode = context.vscode?.available
    ? context.vscode.version
    : t('context.summary.notDetected')

  // Augment info - match SlackFormatter logic
  let augment = t('context.summary.notDetected')
  if (context.augment?.installed) {
    const channel = context.augment.channel || 'stable'
    if (context.augment.installedBoth) {
      const stableVer = context.augment.channels?.stable || '?'
      const nightlyVer = context.augment.channels?.nightly || '?'
      augment = `stable ${stableVer} + nightly ${nightlyVer}`
    } else {
      augment = `${context.augment.version} (${channel})`
    }
  }

  // Network info
  const network = context.network?.internetConnected
    ? t('context.summary.online')
    : t('context.summary.offline')

  // Memory info - match SlackFormatter
  let memoryValue = '—'
  let memoryMeta = null
  if (context.performance?.memory) {
    memoryValue = context.performance.memory.usagePercent || '—'
    memoryMeta = context.performance.memory.pressure
      ? `${t('context.summary.pressure')}: ${context.performance.memory.pressure}`
      : null
  }

  // Disk info
  let diskValue = null
  if (context.performance?.disk?.usagePercent) {
    diskValue = context.performance.disk.usagePercent
  }

  const summary = [
    {
      label: t('context.summary.os'),
      value: os,
      meta: arch ? `${t('context.summary.arch')} ${arch}` : null
    },
    {
      label: t('context.summary.memory'),
      value: memoryValue,
      meta: memoryMeta
    }
  ]

  // Add disk if available
  if (diskValue) {
    summary.push({
      label: t('context.summary.disk'),
      value: diskValue,
      meta: context.performance?.disk?.used && context.performance?.disk?.total
        ? `${context.performance.disk.used} / ${context.performance.disk.total}`
        : null
    })
  }

  summary.push(
    {
      label: t('context.summary.vscode'),
      value: vscode
    },
    {
      label: t('context.summary.augment'),
      value: augment
    },
    {
      label: t('context.summary.branch'),
      value: gitBranch,
      meta: gitChanges || `${t('context.summary.commit')} ${commit}`
    },
    {
      label: t('context.summary.network'),
      value: network
    }
  )

  return summary
}

export default ContextSummary
