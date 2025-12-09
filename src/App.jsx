import { useState, useEffect } from 'react'
import ContextViewer from './components/ContextViewer'
import FeedbackList from './components/FeedbackList'
import PrivacySettings from './components/PrivacySettings'
import CopyCenter from './components/CopyCenter'
import SystemOptimizer from './components/SystemOptimizer'
import SmartDiagnostics from './components/SmartDiagnostics'
import { useTranslation } from './i18n.jsx'
import { config } from './config'

function App() {
  const [context, setContext] = useState(null)
  const [filteredContext, setFilteredContext] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('submit')
  const [privacySettings, setPrivacySettings] = useState(null)
  const [theme, setTheme] = useState(() => localStorage.getItem('augment-theme') || 'dark')
  const { t, locale, setLocale } = useTranslation()

  useEffect(() => {
    fetchContext()
  }, [])

  useEffect(() => {
    if (context && privacySettings?.settings) {
      setFilteredContext(filterContext(context, privacySettings.settings))
    } else {
      setFilteredContext(context)
    }
  }, [context, privacySettings])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('augment-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'))
  }

  const fetchContext = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${config.apiUrl}/api/context`)
      const data = await response.json()
      setContext(data)
    } catch (error) {
      console.error('Error fetching context:', error)
    } finally {
      setLoading(false)
    }
  }


  const filterContext = (ctx, settings) => {
    const filtered = {
      timestamp: ctx.timestamp,
      sessionId: ctx.sessionId,
      health: ctx.health, // Always include health for diagnostics
      diagnostics: ctx.diagnostics // Always include diagnostics
    }

    if (settings.includeSystem) {
      filtered.system = { ...ctx.system }
    }
    if (settings.includePerformance) {
      filtered.performance = ctx.performance
      filtered.processes = ctx.processes
    }
    if (settings.includeVSCode) filtered.vscode = ctx.vscode
    if (settings.includeAugment) filtered.augment = ctx.augment
    if (settings.includeGit) filtered.git = ctx.git
    if (settings.includeNetwork) filtered.network = ctx.network
    if (settings.includeEnvironment) filtered.environment = ctx.environment

    // Additional filtering for sensitive data
    if (!settings.includeUserInfo && filtered.git) {
      delete filtered.git.user
    }
    if (!settings.includeFilePaths) {
      if (filtered.environment) delete filtered.environment.cwd
      if (filtered.git) delete filtered.git.repoRoot
      if (filtered.system) delete filtered.system.homeDir
    }
    if (!settings.includeNetwork && filtered.system) {
      delete filtered.system.hostname
    }
    if (!settings.includeIPAddresses && filtered.network) {
      delete filtered.network.publicIp
      delete filtered.network.interfaces
    }

    return filtered
  }

  return (
    <div className="app-shell">
      <div className="card">
        <div className="header">
          <div>
            <div className="eyebrow">{t('app.badge')}</div>
            <h1>{t('app.title')}</h1>
            <p>{t('app.subtitle')}</p>
          </div>
          <div className="header-controls">
            <select
              className="language-selector"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
            >
              <option value="es">ES</option>
              <option value="en">EN</option>
            </select>
            <button className="theme-toggle" onClick={toggleTheme}>
              <span className="toggle-dot" aria-hidden="true" data-mode={theme}></span>
              <span>{theme === 'light' ? t('darkmode.light') : t('darkmode.dark')}</span>
            </button>
          </div>
        </div>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'submit' ? 'active' : ''}`}
            onClick={() => setActiveTab('submit')}
          >
            {t('tabs.submit')}
          </button>
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            {t('tabs.overview')}
          </button>
          <button
            className={`tab ${activeTab === 'optimizer' ? 'active' : ''}`}
            onClick={() => setActiveTab('optimizer')}
          >
            {t('tabs.optimizer')}
          </button>
        </div>

        {loading ? (
          <div className="loading">⏳ {t('loading.context')}</div>
        ) : (
          <>
            {activeTab === 'submit' && (
              <div className="tab-pane copy-pane">
                <div className="workspace-pane">
                  <div className="pane-shell">
                    <CopyCenter
                      context={filteredContext || context}
                      privacySettings={privacySettings}
                      onSettingsChange={setPrivacySettings}
                      loading={loading}
                      onRefresh={fetchContext}
                    />
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'optimizer' && (
              <div className="tab-pane">
                <div className="section-header">
                  <div>
                    <div className="eyebrow">{t('tabs.optimizer')}</div>
                    <h2>{t('optimizer.title')}</h2>
                    <p className="text-secondary">{t('optimizer.subtitle')}</p>
                  </div>
                </div>
                <SystemOptimizer context={filteredContext || context} loading={loading} />
              </div>
            )}
            {activeTab === 'overview' && (
              <div className="tab-pane">
                <SmartDiagnostics 
                  diagnostics={context?.diagnostics} 
                  context={context}
                  loading={loading} 
                />
              </div>
            )}
            {activeTab === 'context' && (
              <div className="tab-pane flush">
                <ContextViewer context={context} />
              </div>
            )}
            {activeTab === 'settings' && (
              <div className="tab-pane">
                <div className="section-header" style={{ marginTop: 0 }}>
                  <div>
                    <div className="eyebrow">{t('tabs.settings')}</div>
                    <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-bold)' }}>
                      {t('privacy.title')}
                    </h2>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-8)', fontSize: 'var(--text-base)' }}>
                  {t('privacy.subtitle')}
                </p>
                <PrivacySettings onSettingsChange={setPrivacySettings} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default App
