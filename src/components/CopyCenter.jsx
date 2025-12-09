import React, { useState, useEffect } from 'react'
import { useTranslation } from '../i18n'
import ContextStatusBar from './ContextStatusBar'
import PrivacySettings from './PrivacySettings'
import SkeletonLoader from './LoadingStates'

function CopyCenter({ context, privacySettings, onSettingsChange, onRefresh, loading }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const [activeFormat, setActiveFormat] = useState('slack') // 'slack', 'markdown', 'json'
  const [previewContent, setPreviewContent] = useState('')

  const generateSlackFormat = (ctx) => {
    if (!ctx) return ''

    let message = `*${t('copy.hero.title')}*\n\n`

    // Dynamic iteration to match JSON/Privacy settings
    Object.entries(ctx).forEach(([key, value]) => {
      if (key === 'timestamp' || key === 'sessionId') return // Handle separately

      const sectionTitle = key.charAt(0).toUpperCase() + key.slice(1)
      message += `*${sectionTitle}*\n`

      if (typeof value === 'object' && value !== null) {
        Object.entries(value).forEach(([subKey, subValue]) => {
          // Special handling for arrays/objects to look good in Slack
          if (Array.isArray(subValue)) {
            message += `• ${subKey}: ${subValue.length} items\n`
          } else if (typeof subValue === 'object') {
            message += `• ${subKey}: ${JSON.stringify(subValue)}\n`
          } else {
            message += `• ${subKey}: ${subValue}\n`
          }
        })
      } else {
        message += `${value}\n`
      }
      message += '\n'
    })

    if (ctx.sessionId) message += `\n_Session ID: ${ctx.sessionId}_`
    return message
  }

  const generateMarkdown = (ctx) => {
    if (!ctx) return ''

    let markdown = `# ${t('copy.hero.title')}\n\n`

    Object.entries(ctx).forEach(([key, value]) => {
      if (key === 'timestamp' || key === 'sessionId') return

      const sectionTitle = key.charAt(0).toUpperCase() + key.slice(1)
      markdown += `## ${sectionTitle}\n`

      if (typeof value === 'object' && value !== null) {
        markdown += '```yaml\n'
        Object.entries(value).forEach(([subKey, subValue]) => {
          if (typeof subValue === 'object') {
            markdown += `${subKey}: ${JSON.stringify(subValue)}\n`
          } else {
            markdown += `${subKey}: ${subValue}\n`
          }
        })
        markdown += '```\n\n'
      } else {
        markdown += `${value}\n\n`
      }
    })

    if (ctx.sessionId) markdown += `\n> Session ID: ${ctx.sessionId}`
    return markdown
  }

  useEffect(() => {
    if (!context) {
      setPreviewContent('')
      return
    }
    let content = ''
    if (activeFormat === 'json') {
      content = JSON.stringify(context, null, 2)
    } else if (activeFormat === 'markdown') {
      content = generateMarkdown(context)
    } else {
      content = generateSlackFormat(context)
    }
    setPreviewContent(content)
  }, [context, activeFormat])

  const handleCopy = () => {
    navigator.clipboard.writeText(previewContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Show skeleton while loading
  if (loading) {
    return (
      <div className="copy-center">
        <div className="copy-layout">
          <div className="controls-column">
            <SkeletonLoader type="card" count={3} height="80px" />
          </div>
          <div className="preview-column">
            <SkeletonLoader type="card" count={1} height="400px" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="hero-copy-center">
      <div className="split-layout">
        {/* Left Column: Configuration */}
        <div className="controls-column">
          <div className="controls-scroll-area">
            <div className="hero-header">
              <h2>{t('copy.hero.title')}</h2>
              <p>{t('copy.hero.subtitle')}</p>
            </div>

            <div className="section-block">
              <ContextStatusBar
                context={context}
                privacySettings={privacySettings}
                loading={loading}
                onRefresh={onRefresh}
              />
            </div>

            <div className="section-block">
              <PrivacySettings onSettingsChange={onSettingsChange} />
            </div>

            <div className="privacy-hint">
              <span className="hint-icon" aria-hidden="true"></span>
              {t('copy.privacy.hint', { profile: privacySettings?.profile || 'standard' })}
            </div>
          </div>
        </div>

        {/* Right Column: Live Preview & Actions */}
        <div className="preview-column">
          <div className="preview-header-row">
            <div className="format-tabs">
              <button
                className={`format-tab ${activeFormat === 'slack' ? 'active' : ''}`}
                onClick={() => setActiveFormat('slack')}
              >
                <span className="tab-marker" aria-hidden="true"></span>
                Slack message
              </button>
              <button
                className={`format-tab ${activeFormat === 'markdown' ? 'active' : ''}`}
                onClick={() => setActiveFormat('markdown')}
              >
                <span className="tab-marker" aria-hidden="true"></span>
                Markdown doc
              </button>
              <button
                className={`format-tab ${activeFormat === 'json' ? 'active' : ''}`}
                onClick={() => setActiveFormat('json')}
              >
                <span className="tab-marker" aria-hidden="true"></span>
                JSON payload
              </button>
            </div>

            <button
              className={`copy-btn-modest ${copied ? 'success' : ''}`}
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <span className="label">{t('export.copied')}</span>
                </>
              ) : (
                <>
                  <span className="label">Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="preview-box">
            <pre>{previewContent}</pre>
          </div>
        </div>
      </div>

      <style>{`
        .hero-copy-center {
            height: 100%;
            width: 100%;
            display: flex;
            flex-direction: column;
        }

        .split-layout {
            display: flex;
            flex: 1;
            gap: var(--space-6);
            height: 100%;
            overflow: hidden;
        }

        /* Left Column */
        .controls-column {
            flex: 1;
            display: flex;
            flex-direction: column;
            background: var(--bg-tertiary);
            border-radius: var(--radius-lg);
            border: 1px solid var(--border-primary);
            overflow: hidden;
        }

        .controls-scroll-area {
            flex: 1;
            overflow-y: auto;
            padding: var(--space-6);
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
        }

        .section-block {
            width: 100%;
            margin-bottom: var(--space-6);
            border-bottom: 1px solid var(--border-secondary);
            padding-bottom: var(--space-6);
        }
        .section-block:last-child {
            border-bottom: none;
        }

        .hero-header {
            margin-bottom: var(--space-6);
        }
        .hero-header h2 {
            font-size: 1.6rem;
            font-weight: 700;
            margin-bottom: var(--space-2);
        }
        .hero-header p {
            font-size: 1rem;
            color: var(--text-secondary);
        }

        .privacy-hint {
            font-size: 0.85rem;
            color: var(--text-tertiary);
            padding: var(--space-3) var(--space-4);
            background: var(--bg-secondary);
            border-radius: var(--radius-lg);
            margin-top: auto;
            border: 1px dashed var(--border-primary);
            display: inline-flex;
            align-items: center;
            gap: var(--space-2);
        }

        .privacy-hint .hint-icon {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: var(--primary);
            box-shadow: 0 0 0 4px var(--primary-light);
        }

        /* Right Column */
        .preview-column {
            flex: 1;
            display: flex;
            flex-direction: column;
            background: var(--bg-secondary);
            border-radius: var(--radius-lg);
            border: 1px solid var(--border-primary);
            overflow: hidden;
        }

        .preview-header-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: var(--space-3) var(--space-4);
            background: var(--bg-tertiary);
            border-bottom: 1px solid var(--border-primary);
        }

        .format-tabs {
            display: flex;
            gap: var(--space-2);
        }
        .format-tab {
            padding: var(--space-2) var(--space-4);
            background: transparent;
            border: none;
            border-bottom: 2px solid transparent;
            cursor: pointer;
            font-weight: 600;
            font-size: 0.9rem;
            color: var(--text-secondary);
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: var(--space-2);
        }
        .format-tab:hover {
            color: var(--text-primary);
            background: var(--bg-hover);
            border-radius: var(--radius-md) var(--radius-md) 0 0;
        }
        .format-tab.active {
            color: var(--primary);
            border-bottom-color: var(--primary);
        }

        .tab-marker {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: var(--border-primary);
        }
        .format-tab.active .tab-marker { background: var(--primary); }

        .copy-btn-modest {
            display: inline-flex;
            align-items: center;
            gap: var(--space-2);
            padding: var(--space-2) var(--space-4);
            background: var(--bg-secondary);
            border: 1px solid var(--border-secondary);
            border-radius: var(--radius-md);
            font-size: 0.9rem;
            font-weight: 600;
            color: var(--text-primary);
            cursor: pointer;
            transition: all 0.2s;
        }
        .copy-btn-modest:hover {
            background: var(--bg-hover);
            border-color: var(--border-primary);
        }
        .copy-btn-modest.success {
            background: var(--success-soft);
            color: var(--success);
            border-color: var(--success);
        }

        .preview-box {
            flex: 1;
            overflow-y: auto;
            padding: var(--space-4);
            font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
            font-size: 0.8rem;
            color: var(--text-primary);
            line-height: 1.5;
            background: var(--bg-surface); /* Ensure contrast */
        }
        .preview-box pre {
            margin: 0;
            white-space: pre-wrap;
            word-break: break-word;
        }

        @media (max-width: 768px) {
            .split-layout {
                flex-direction: column;
                overflow-y: auto;
            }
            .controls-column, .preview-column {
                flex: none;
                width: 100%;
            }
            .preview-column {
                height: 400px;
            }
        }
      `}</style>
    </div>
  )
}

// --- Helper functions for consistent formatting ---

function generateSlackFormat(context) {
  const parts = []

  // Header
  parts.push(`*Augment System Report*`)

  // Health
  if (context.health) {
    const indicator = context.health.score > 80 ? 'Healthy' : context.health.score > 60 ? 'Monitor' : 'Action needed'
    parts.push(`*Health Score*: ${context.health.score}/100 (${context.health.status} · ${indicator})`)
    if (context.health.issues && context.health.issues.length > 0) {
      context.health.issues.forEach(issue => parts.push(`> Issue [${issue.level}]: ${issue.message}`))
    }
  }

  // Specs
  if (context.system || context.performance) {
    parts.push(`*System Specs*`)
    if (context.system) {
      parts.push(`• OS: ${context.system.platformName || '?'} ${context.system.platformVersion || ''}`)
      if (context.system.cpus) parts.push(`• CPUs: ${context.system.cpus}`)
    }
    if (context.performance && context.performance.memory) {
      parts.push(`• Memory: ${context.performance.memory.used} / ${context.performance.memory.total} (${context.performance.memory.usagePercent}%)`)
    }
  }

  // Environment
  if (context.vscode || context.augment || context.environment) {
    parts.push(`*Environment*`)
    if (context.vscode?.available) parts.push(`• VSCode: ${context.vscode.version}`)
    if (context.augment?.installed) parts.push(`• Augment: ${context.augment.version} (${context.augment.channel})`)
    if (context.environment?.node) parts.push(`• Node: ${context.environment.node}`)
    if (context.environment?.shell) parts.push(`• Shell: ${context.environment.shell}`)
  }

  // Git (if available)
  if (context.git?.available) {
    parts.push(`*Git Context*`)
    parts.push(`• Branch: \`${context.git.branch}\``)
    parts.push(`• Commit: \`${context.git.commit}\``)
    if (context.git.isClean !== undefined) parts.push(`• Status: ${context.git.isClean ? 'Clean' : 'Dirty'}`)
  }

  // Network
  if (context.network) {
    parts.push(`*Network*`)
    parts.push(`• Internet: ${context.network.internetConnected ? 'Connected' : 'Disconnected'}`)
  }

  return parts.join('\n')
}

function generateMarkdown(context) {
  const parts = []

  // Header
  parts.push(`### Augment System Report`)

  // Health
  if (context.health) {
    const indicator = context.health.score > 80 ? 'Healthy' : context.health.score > 60 ? 'Monitor' : 'Action needed'
    parts.push(`**Health Score**: ${context.health.score}/100 (${context.health.status} · ${indicator})`)
    if (context.health.issues && context.health.issues.length > 0) {
      parts.push(`\n**Issues Detected**:`)
      context.health.issues.forEach(issue => parts.push(`- **[${issue.level}]** ${issue.message}`))
    }
  }
  parts.push('') // Spacer

  // Specs Table
  if (context.system || context.performance) {
    parts.push(`#### System Specs`)
    parts.push(`| Metric | Value |`)
    parts.push(`| :--- | :--- |`)
    if (context.system) {
      parts.push(`| **OS** | ${context.system.platformName || '?'} ${context.system.platformVersion || ''} |`)
      if (context.system.cpus) parts.push(`| **CPUs** | ${context.system.cpus} |`)
    }
    if (context.performance && context.performance.memory) {
      parts.push(`| **Memory** | ${context.performance.memory.used} / ${context.performance.memory.total} (${context.performance.memory.usagePercent}%) |`)
    }
    parts.push('')
  }

  // Environment Table
  if (context.vscode || context.augment || context.environment) {
    parts.push(`#### Environment`)
    parts.push(`| Tool | Version |`)
    parts.push(`| :--- | :--- |`)
    if (context.vscode?.available) parts.push(`| **VSCode** | ${context.vscode.version} |`)
    if (context.augment?.installed) parts.push(`| **Augment** | ${context.augment.version} (${context.augment.channel}) |`)
    if (context.environment?.node) parts.push(`| **Node** | ${context.environment.node} |`)
    if (context.environment?.shell) parts.push(`| **Shell** | ${context.environment.shell} |`)
    parts.push('')
  }

  // Git (if available)
  if (context.git?.available) {
    parts.push(`#### Git Context`)
    parts.push(`- **Branch**: \`${context.git.branch}\``)
    parts.push(`- **Commit**: \`${context.git.commit}\``)
    if (context.git.isClean !== undefined) parts.push(`- **Status**: ${context.git.isClean ? 'Clean' : 'Dirty'}`)
    parts.push('')
  }

  // Network
  if (context.network) {
    parts.push(`#### Network`)
    parts.push(`- **Internet**: ${context.network.internetConnected ? 'Connected' : 'Disconnected'}`)
  }

  return parts.join('\n')
}

export default CopyCenter
