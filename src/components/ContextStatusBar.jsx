import { useMemo } from 'react'
import { useTranslation } from '../i18n.jsx'

const SECTION_FLAGS = [
  { flag: 'includeSystem', label: 'context.sections.system' },
  { flag: 'includePerformance', label: 'context.sections.performance' },
  { flag: 'includeVSCode', label: 'context.sections.vscode' },
  { flag: 'includeAugment', label: 'context.sections.augment' },
  { flag: 'includeGit', label: 'context.sections.git' },
  { flag: 'includeNetwork', label: 'context.sections.network' },
  { flag: 'includeEnvironment', label: 'context.sections.environment' },
  { flag: 'includeUserInfo', label: 'privacy.setting.user' },
  { flag: 'includeFilePaths', label: 'privacy.setting.paths' },
  { flag: 'includeIPAddresses', label: 'privacy.setting.ip' }
]

function ContextStatusBar({ context, privacySettings, loading, onRefresh }) {
  const { t } = useTranslation()

  const timestamp = context?.timestamp ? new Date(context.timestamp) : null
  const isStale = timestamp ? Date.now() - timestamp.getTime() > 10 * 60 * 1000 : false

  const { included, excluded } = useMemo(() => {
    if (!privacySettings) return { included: [], excluded: [] }

    const includedFlags = []
    const excludedFlags = []

    SECTION_FLAGS.forEach(({ flag, label }) => {
      const enabled = privacySettings[flag]
      const target = enabled ? includedFlags : excludedFlags
      if (enabled !== undefined) {
        target.push(t(label))
      }
    })

    return { included: includedFlags, excluded: excludedFlags }
  }, [privacySettings, t])

  const statusTone = !context ? 'idle' : isStale ? 'warn' : 'ok'

  return (
    <div className="context-status">
      <div className="context-status__main">
        <div className={`context-status__dot ${statusTone}`} />
        <div>
          <div className="context-status__title">
            {!context && t('context.noData')}
            {context && !isStale && t('context.bar.captured')}
            {context && isStale && t('context.bar.stale')}
          </div>
          <div className="context-status__meta">
            {context ? (
              <>
                <span>{t('context.bar.lastUpdated')} {timestamp?.toLocaleTimeString()}</span>
              </>
            ) : (
              <span>{t('loading.context')}</span>
            )}
          </div>
        </div>
      </div>

      <div className="context-status__actions">
        <button className="btn ghost" onClick={onRefresh} disabled={loading}>
          {loading ? '…' : `↻ ${t('context.bar.refresh')}`}
        </button>
      </div>

      <div className="context-status__chips">
        <div className="chip-label">{t('context.bar.included')}</div>
        {included.length === 0 && (
          <span className="chip muted">{t('context.bar.noPrivacy')}</span>
        )}
        {included.map((label) => (
          <span key={`inc-${label}`} className="chip">{label}</span>
        ))}

        <div className="chip-label">{t('context.bar.excluded')}</div>
        {excluded.length === 0 && (
          <span className="chip muted">{t('context.bar.none')}</span>
        )}
        {excluded.map((label) => (
          <span key={`exc-${label}`} className="chip muted">{label}</span>
        ))}
      </div>
    </div>
  )
}

export default ContextStatusBar
