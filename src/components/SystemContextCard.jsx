function SystemContextCard({ title, emoji, data, warnings = [] }) {
  if (!data) return null

  const renderValue = (value) => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2)
    }
    return String(value)
  }

  const getValueClass = (key, value) => {
    const lowerKey = key.toLowerCase()
    const lowerValue = String(value).toLowerCase()
    
    if (lowerValue.includes('high') || lowerValue.includes('critical') || lowerValue.includes('error')) {
      return 'error'
    }
    if (lowerValue.includes('medium') || lowerValue.includes('warning') || lowerValue.includes('warn')) {
      return 'warning'
    }
    if (lowerValue.includes('low') || lowerValue.includes('normal') || lowerValue.includes('success')) {
      return 'success'
    }
    return ''
  }

  const renderDataGrid = (obj) => {
    const entries = Object.entries(obj).filter(([key, value]) => {
      // Skip complex nested objects for the grid view
      return typeof value !== 'object' || value === null
    })

    if (entries.length === 0) {
      return (
        <div className="context-preview">
          <pre>{JSON.stringify(obj, null, 2)}</pre>
        </div>
      )
    }

    return (
      <div className="context-grid">
        {entries.map(([key, value]) => (
          <div key={key} className="context-item">
            <div className="context-label">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
            <div className={`context-value ${getValueClass(key, value)}`}>
              {renderValue(value)}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="context-card">
      <h3>
        <span className="emoji">{emoji}</span>
        {title}
        {warnings.length > 0 && (
          <span style={{ marginLeft: 'auto', fontSize: '0.875rem', color: 'var(--warning)' }}>
            {warnings.join(' • ')}
          </span>
        )}
      </h3>
      {renderDataGrid(data)}
    </div>
  )
}

export default SystemContextCard

