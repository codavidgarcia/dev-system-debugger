import { useState, useEffect } from 'react'
import { useTranslation } from '../i18n.jsx'

const PRIVACY_PROFILES = {
  minimal: {
    name: 'Minimal',
    description: 'Only essential information (no personal data)',
    settings: {
      includeSystem: true,
      includePerformance: false,
      includeVSCode: true,
      includeAugment: true,
      includeGit: false,
      includeNetwork: false,
      includeEnvironment: false,
      includeUserInfo: false,
      includeFilePaths: false,
      includeIPAddresses: false
    }
  },
  standard: {
    name: 'Standard',
    description: 'Balanced - helpful context without sensitive data',
    settings: {
      includeSystem: true,
      includePerformance: true,
      includeVSCode: true,
      includeAugment: true,
      includeGit: true,
      includeNetwork: false,
      includeEnvironment: true,
      includeUserInfo: false,
      includeFilePaths: true,
      includeIPAddresses: false
    }
  },
  full: {
    name: 'Full',
    description: 'Complete diagnostic information (recommended for debugging)',
    settings: {
      includeSystem: true,
      includePerformance: true,
      includeVSCode: true,
      includeAugment: true,
      includeGit: true,
      includeNetwork: true,
      includeEnvironment: true,
      includeUserInfo: true,
      includeFilePaths: true,
      includeIPAddresses: true
    }
  }
}

function PrivacySettings({ onSettingsChange }) {
  const [selectedProfile, setSelectedProfile] = useState('standard')
  const [customSettings, setCustomSettings] = useState(PRIVACY_PROFILES.standard.settings)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const { t } = useTranslation()

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem('augment-privacy-settings')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setSelectedProfile(parsed.profile || 'standard')
        setCustomSettings(parsed.settings || PRIVACY_PROFILES.standard.settings)
      } catch (e) {
        // Use defaults
      }
    }
  }, [])

  useEffect(() => {
    // Save to localStorage and notify parent
    localStorage.setItem('augment-privacy-settings', JSON.stringify({
      profile: selectedProfile,
      settings: customSettings
    }))
    onSettingsChange?.({
      profile: selectedProfile,
      settings: customSettings
    })
  }, [selectedProfile, customSettings, onSettingsChange])

  const handleProfileChange = (profile) => {
    setSelectedProfile(profile)
    setCustomSettings(PRIVACY_PROFILES[profile].settings)
    setShowAdvanced(false)
  }

  const handleCustomToggle = (key) => {
    setSelectedProfile('custom')
    setCustomSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  return (
    <div className="privacy-settings">
      <h3>{t('privacy.title')}</h3>
      <p className="privacy-description">
        {t('privacy.subtitle')}
      </p>

      <div className="privacy-profiles">
        {Object.entries(PRIVACY_PROFILES).map(([key, profile]) => (
          <button
            key={key}
            className={`privacy-profile ${selectedProfile === key ? 'active' : ''}`}
            onClick={() => handleProfileChange(key)}
          >
            <div className="profile-name">{translateProfileName(key, t)}</div>
            <div className="profile-description">{translateProfileDesc(key, t)}</div>
          </button>
        ))}
      </div>

      <button 
        className="toggle-advanced"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? '▼' : '▶'} {t('privacy.advanced')}
      </button>

      {showAdvanced && (
        <div className="advanced-settings">
          {selectedProfile === 'custom' && (
            <div className="custom-badge">{t('privacy.custom')}</div>
          )}
          
          {Object.entries(customSettings).map(([key, value]) => (
            <label key={key} className="setting-item">
              <input
                type="checkbox"
                checked={value}
                onChange={() => handleCustomToggle(key)}
              />
              <span className="setting-label">
                {getSettingLabel(key, t)}
              </span>
              <span className="setting-hint">
                {getSettingHint(key, t)}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

function getSettingHint(key, t) {
  const map = {
    includeSystem: 'privacy.hint.system',
    includePerformance: 'privacy.hint.performance',
    includeVSCode: 'privacy.hint.vscode',
    includeAugment: 'privacy.hint.augment',
    includeGit: 'privacy.hint.git',
    includeNetwork: 'privacy.hint.network',
    includeEnvironment: 'privacy.hint.environment',
    includeUserInfo: 'privacy.hint.user',
    includeFilePaths: 'privacy.hint.paths',
    includeIPAddresses: 'privacy.hint.ip'
  }
  return t(map[key]) || ''
}

function getSettingLabel(key, t) {
  const map = {
    includeSystem: 'privacy.setting.system',
    includePerformance: 'privacy.setting.performance',
    includeVSCode: 'privacy.setting.vscode',
    includeAugment: 'privacy.setting.augment',
    includeGit: 'privacy.setting.git',
    includeNetwork: 'privacy.setting.network',
    includeEnvironment: 'privacy.setting.environment',
    includeUserInfo: 'privacy.setting.user',
    includeFilePaths: 'privacy.setting.paths',
    includeIPAddresses: 'privacy.setting.ip'
  }
  return t(map[key]) || key
}

function translateProfileName(key, t) {
  const map = {
    minimal: t('privacy.profiles.minimal'),
    standard: t('privacy.profiles.standard'),
    full: t('privacy.profiles.full'),
    custom: t('privacy.custom')
  }
  return map[key] || key
}

function translateProfileDesc(key, t) {
  const map = {
    minimal: t('privacy.profiles.minimal.desc'),
    standard: t('privacy.profiles.standard.desc'),
    full: t('privacy.profiles.full.desc'),
    custom: ''
  }
  return map[key] || ''
}

export default PrivacySettings
