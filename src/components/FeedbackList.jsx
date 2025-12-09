import { useState, useEffect } from 'react'
import { useTranslation } from '../i18n.jsx'
import { config } from '../config'

function FeedbackList() {
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedFeedback, setSelectedFeedback] = useState(null)
  const { t } = useTranslation()

  useEffect(() => {
    fetchFeedback()
  }, [])

  const fetchFeedback = async () => {
    try {
      const response = await fetch(`${config.apiUrl}/api/feedback`)
      const data = await response.json()
      setFeedback(data)
    } catch (error) {
      console.error('Error fetching feedback:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    window.open(`${config.apiUrl}/api/feedback/export`, '_blank')
  }

  const getSeverityBadge = (severity) => {
    const badges = {
      low: 'badge-success',
      medium: 'badge-warning',
      high: 'badge-warning',
      critical: 'badge-danger'
    }
    return badges[severity] || 'badge-success'
  }

  const getTypeLabel = (type) => {
    const labels = {
      bug: 'Bug',
      feature: 'Feature',
      improvement: 'Improvement',
      question: 'Question',
      other: 'Other'
    }
    return labels[type] || 'Other'
  }

  if (loading) {
    return <div className="loading">{t('history.loading')}</div>
  }

  if (selectedFeedback) {
    return (
      <div className="history-detail">
        <button
          type="button"
          onClick={() => setSelectedFeedback(null)}
          className="btn btn-secondary"
        >
          ← {t('history.back')}
        </button>

        <div className="history-detail__header">
          <div>
            <div className="eyebrow">{t('history.title')}</div>
            <h2>{selectedFeedback.title}</h2>
            <div className="history-meta">
              <span className="pill muted">{getTypeLabel(selectedFeedback.type)}</span>
              <span className="pill muted">{new Date(selectedFeedback.timestamp).toLocaleString()}</span>
              <span className="pill muted">ID: {selectedFeedback.id.substring(0, 8)}</span>
            </div>
          </div>
          <span className={`badge ${getSeverityBadge(selectedFeedback.severity)}`}>
            {selectedFeedback.severity.toUpperCase()}
          </span>
        </div>

        <div className="history-section">
          <div className="history-section-title">{t('history.description')}</div>
          <p className="history-text">{selectedFeedback.description}</p>
        </div>

        {selectedFeedback.screenshot && (
          <div className="history-section">
            <div className="history-section-title">{t('history.screenshot')}</div>
            <img
              src={selectedFeedback.screenshot}
              alt="Feedback screenshot"
              className="history-screenshot"
            />
          </div>
        )}

        <div className="history-section">
          <div className="history-section-title">{t('history.context')}</div>
          <div className="context-preview">
            <pre>{JSON.stringify(selectedFeedback.context, null, 2)}</pre>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="history">
        <div className="history-header">
          <div>
            <div className="eyebrow">{t('tabs.view')}</div>
            <h2>{t('history.title')} ({feedback.length})</h2>
          </div>
        <button onClick={handleExport} className="btn btn-primary">
          {t('history.export')}
        </button>
      </div>

      {feedback.length === 0 ? (
        <div className="history-empty">
          {t('history.empty')}
        </div>
      ) : (
        <div className="history-list">
          {feedback.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedFeedback(item)}
              className="history-card"
            >
              <div className="history-card__left">
                <div className="history-title">
                  <span className="pill muted">{getTypeLabel(item.type)}</span>
                  <span>{item.title}</span>
                </div>
                <div className="history-meta">
                  <span className="pill muted">{new Date(item.timestamp).toLocaleString()}</span>
                  <span className="pill muted">ID: {item.id.substring(0, 8)}</span>
                </div>
              </div>
              <div className="history-card__right">
                <span className={`badge ${getSeverityBadge(item.severity)}`}>
                  {item.severity}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default FeedbackList
