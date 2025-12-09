import { useMemo, useState } from 'react'
import { useTranslation } from '../i18n.jsx'

function SlackFormatter({ feedback, context, screenshot, hideTitle = false, privacyProfile }) {
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('message')
  const { t } = useTranslation()

  const TAB_OPTIONS = {
    message: { label: t('export.tab.message'), format: 'slack', hint: t('export.hint.message') },
    text: { label: t('export.tab.text'), format: 'text', hint: t('export.hint.text') },
    markdown: { label: t('export.tab.markdown'), format: 'markdown', hint: t('export.hint.markdown') },
    json: { label: t('export.tab.json'), format: 'json', hint: t('export.hint.json') }
  }

  const safeContext = context || {}
  const profileLabel = privacyProfile ? t(`privacy.profiles.${privacyProfile}`) || privacyProfile : null

  const formatSeverity = (sev) => {
    if (!sev) return 'N/A'
    return sev.charAt(0).toUpperCase() + sev.slice(1).toLowerCase()
  }

  const formatType = (type) => {
    if (!type) return 'N/A'
    return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()
  }

  const formatTimestamp = (ts) => {
    if (!ts) return 'N/A'
    return new Date(ts).toLocaleString('en-US', {
      timeZone: 'America/Los_Angeles',
      hour12: false
    }) + ' PT'
  }

  const formatForSlack = () => {
    const lines = []

    const title = feedback.title?.trim() || 'Sin título'
    const desc = feedback.description?.trim() || 'Sin descripción'

    lines.push(`*${getTypeLabel(feedback.type)} · ${title}*`)
    lines.push(`_Severidad: ${formatSeverity(feedback.severity)} | Tipo: ${formatType(feedback.type)} | Fecha: ${formatTimestamp(safeContext.timestamp)}_`)
    lines.push('')

    lines.push('*Descripción:*')
    lines.push(desc)
    lines.push('')

    if (feedback.steps) {
      lines.push('*Pasos para reproducir:*')
      lines.push(feedback.steps)
      lines.push('')
    }

    if (feedback.expected || feedback.actual) {
      lines.push('*Resultado esperado vs actual:*')
      if (feedback.expected) lines.push(`• Esperado: ${feedback.expected}`)
      if (feedback.actual) lines.push(`• Actual: ${feedback.actual}`)
      lines.push('')
    }

    if (profileLabel) {
      lines.push(`Privacidad: ${profileLabel}`)
    }

    lines.push('*Contexto del sistema:*')

    if (safeContext.system) {
      const osName = safeContext.system.platformName || safeContext.system.platform
      lines.push(`• Plataforma: ${osName} ${safeContext.system.platformVersion}`)
      lines.push(`• Arquitectura: ${safeContext.system.arch}`)
      lines.push(`• Memoria: ${safeContext.system.totalMemory} (${safeContext.system.freeMemory} libre)`)
    }

    if (safeContext.performance) {
      const memUse = safeContext.performance.memory?.usagePercent || 'N/A'
      const memPress = safeContext.performance.memory?.pressure || 'N/A'
      lines.push(`• Memoria: ${memUse} (presión: ${memPress})`)
      if (safeContext.performance.uptime?.status === 'NEEDS_RESTART') {
        lines.push(`• Uptime: ${safeContext.performance.uptime.hours}h (necesita reinicio)`)
      }
      if (safeContext.performance.disk?.usagePercent) {
        lines.push(`• Disco: ${safeContext.performance.disk.usagePercent} (${safeContext.performance.disk.used} / ${safeContext.performance.disk.total})`)
      }
    }

    if (safeContext.vscode?.available) {
      lines.push(`• VSCode: ${safeContext.vscode.version}`)
    }

    if (safeContext.augment?.installed) {
      const channel = safeContext.augment.channel || 'stable'
      const stableVersion = safeContext.augment.channels?.stable
      const nightlyVersion = safeContext.augment.channels?.nightly

      if (safeContext.augment.installedBoth) {
        lines.push(`• Augment: stable ${stableVersion || '?'} + nightly ${nightlyVersion || '?'}`)
      } else {
        lines.push(`• Augment: ${safeContext.augment.version} (${channel})`)
      }

      if (safeContext.augment.summary) {
        const { stable, nightly } = safeContext.augment.summary
        if (stable > 0 && nightly > 0) {
          lines.push(`  - Ejecutando estable (${stable}) y nightly (${nightly})`)
        }
      }

      if (safeContext.augment.recentLogs?.errors?.length > 0) {
        lines.push(`  - Errores recientes detectados (${safeContext.augment.recentLogs.errors.length})`)
      }
    }

    if (safeContext.git?.available) {
      lines.push(`• Git: ${safeContext.git.branch} (${safeContext.git.commit})`)
      if (safeContext.git.uncommittedChanges > 0) {
        lines.push(`  - ${safeContext.git.uncommittedChanges} cambios sin commitear`)
      }
    }

    if (screenshot) {
      lines.push('• Screenshot: adjunta en el formulario local')
    }

    lines.push('')
    lines.push('---')
    lines.push(`Session: ${safeContext.sessionId || 'N/A'}`)
    lines.push(`Timestamp: ${formatTimestamp(safeContext.timestamp)}`)

    return lines.join('\n')
  }

  const formatForMarkdown = () => {
    const lines = []

    const title = feedback.title?.trim() || 'Sin título'
    const desc = feedback.description?.trim() || 'Sin descripción'

    lines.push(`# ${getTypeLabel(feedback.type)} · ${title}`)
    lines.push('')
    lines.push(`**Severidad:** ${formatSeverity(feedback.severity)} | **Tipo:** ${formatType(feedback.type)} | **Fecha:** ${formatTimestamp(safeContext.timestamp)}`)
    lines.push('')
    lines.push('## Descripción')
    lines.push(desc)
    lines.push('')
    if (feedback.steps) {
      lines.push('## Pasos para reproducir')
      lines.push(feedback.steps)
      lines.push('')
    }
    if (feedback.expected || feedback.actual) {
      lines.push('## Resultado esperado vs actual')
      if (feedback.expected) lines.push(`- Esperado: ${feedback.expected}`)
      if (feedback.actual) lines.push(`- Actual: ${feedback.actual}`)
      lines.push('')
    }
    if (profileLabel) {
      lines.push(`**${t('privacy.profileLabel')}:** ${profileLabel}`)
      lines.push('')
    }

    lines.push('## Contexto del sistema')
    lines.push('')
    lines.push('```json')
    lines.push(JSON.stringify(safeContext, null, 2))
    lines.push('```')
    lines.push('')
    if (screenshot) {
      lines.push('')
      lines.push('_Screenshot adjunta en el formulario (no incluida en este texto)._')
    }

    return lines.join('\n')
  }

  const formatForPlainText = () => {
    const lines = []

    const title = feedback.title?.trim() || 'Sin título'
    const desc = feedback.description?.trim() || 'Sin descripción'

    lines.push(`${getTypeLabel(feedback.type)} | ${title}`)
    lines.push(`Severidad: ${formatSeverity(feedback.severity)} | Tipo: ${formatType(feedback.type)} | Fecha: ${formatTimestamp(safeContext.timestamp)}`)
    lines.push('')
    lines.push('Descripción:')
    lines.push(desc)
    lines.push('')
    if (feedback.steps) {
      lines.push('Pasos:')
      lines.push(feedback.steps)
      lines.push('')
    }
    if (feedback.expected || feedback.actual) {
      lines.push('Resultado esperado vs actual:')
      if (feedback.expected) lines.push(`Esperado: ${feedback.expected}`)
      if (feedback.actual) lines.push(`Actual: ${feedback.actual}`)
      lines.push('')
    }
    if (profileLabel) {
      lines.push(`${t('privacy.profileLabel')}: ${profileLabel}`)
    }
    lines.push('Contexto (filtrado):')
    lines.push(JSON.stringify(safeContext, null, 2))
    lines.push('')
    lines.push(`Fecha: ${formatTimestamp(safeContext.timestamp)}`)
    if (screenshot) {
      lines.push('Screenshot: adjunta en el formulario (no se copia aquí).')
    }

    return lines.join('\n')
  }

  const formatForJson = () => JSON.stringify(safeContext, null, 2)

  const formatters = {
    slack: formatForSlack,
    text: formatForPlainText,
    markdown: formatForMarkdown,
    json: formatForJson
  }

  const previewText = useMemo(() => {
    const formatKey = TAB_OPTIONS[activeTab].format
    return formatters[formatKey]?.() || ''
  }, [activeTab, feedback, context, screenshot])

  const handleCopy = () => {
    navigator.clipboard.writeText(previewText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const renderMessagePreview = () => (
    <pre className="slack-preview">{formatForSlack()}</pre>
  )

  const renderTabContent = () => {
    if (activeTab === 'message') return renderMessagePreview()
    return <pre className="slack-preview">{previewText}</pre>
  }

  return (
    <div className="slack-formatter preview-card">
      {!hideTitle && (
        <div className="formatter-header">
          <div>
            <h3>{t('export.title')}</h3>
            <p className="formatter-subtitle">{t('export.subtitle')}</p>
          </div>
        </div>
      )}

      <div className="preview-tabs">
        {Object.entries(TAB_OPTIONS).map(([key, value]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`preview-tab ${activeTab === key ? 'active' : ''}`}
          >
            {value.label}
          </button>
        ))}
      </div>

      <>
        <div className="preview-actions">
          <button
            className="btn ghost"
            type="button"
            onClick={handleCopy}
          >
            {copied ? t('export.copied') : t('export.copy')}
          </button>
          <span className="format-hint">{TAB_OPTIONS[activeTab].hint}</span>
        </div>

        {renderTabContent()}
      </>
    </div>
  )
}

function getTypeLabel(type) {
  const labels = {
    bug: 'Bug',
    feature: 'Feature',
    improvement: 'Improvement',
    question: 'Question',
    other: 'Other'
  }
  return labels[type] || 'Other'
}

export default SlackFormatter
