import { useState, useRef } from 'react'
import SlackFormatter from './SlackFormatter'
import { useTranslation } from '../i18n.jsx'
import { config } from '../config'

const DEFAULT_FORM = {
  type: 'bug',
  severity: 'medium',
  title: '',
  description: '',
  steps: '',
  expected: '',
  actual: ''
}

function FeedbackForm({ context, formData: externalFormData, setFormData: externalSetFormData }) {
  const [internalFormData, setInternalFormData] = useState({ ...DEFAULT_FORM })

  // Use external formData if provided, otherwise use internal
  const formData = externalFormData || internalFormData
  const setFormData = externalSetFormData || setInternalFormData

  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)
  const [error, setError] = useState(null)
  const [screenshot, setScreenshot] = useState(null)
  const fileInputRef = useRef(null)
  const { t } = useTranslation()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleScreenshot = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setScreenshot(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeScreenshot = () => {
    setScreenshot(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch(`${config.apiUrl}/api/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          feedback: internalFormData,
          context: context,
          screenshot: screenshot
        })
      })

      const result = await response.json()

      if (!response.ok) {
        // Handle validation errors
        if (result.error === 'Validation failed' && result.details) {
          const errorMessages = result.details.map(err => `${err.path}: ${err.message} `).join('\n')
          setError(`${t('form.error')}: ${errorMessages} `)
        } else {
          setError(result.error || t('form.error'))
        }
        return
      }

      if (result.success) {
        setSuccess(`${t('form.success')} ID: ${result.id} `)
        setFormData({ ...DEFAULT_FORM })
        setScreenshot(null)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      } else {
        setError('Failed to submit feedback')
      }
    } catch (err) {
      setError(`${t('form.error')}: ${err.message} `)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="form-layout">
      <form onSubmit={handleSubmit} className="form-main">
        {success && <div className="success-message">{t('form.success')}</div>}
        {error && <div className="error-message">{t('form.error')}</div>}

        <div className="form-section">
          <div className="section-header">
            <div>
              <div className="eyebrow">{t('form.basicInfo')}</div>
              <h3>{t('form.section.details')}</h3>
            </div>
            <span className="pill">{formData.severity?.toUpperCase()}</span>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="type">{t('form.type')}</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="bug">Bug</option>
                <option value="feature">Feature</option>
                <option value="improvement">Improvement</option>
                <option value="question">Question</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="severity">{t('form.severity')}</label>
              <select
                id="severity"
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                required
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="title">{t('form.title')}</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={t('form.title.placeholder')}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">{t('form.description')}</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={t('form.description.placeholder')}
              required
            />
          </div>
        </div>

        <div className="form-section">
          <div className="section-header">
            <div>
              <div className="eyebrow">{t('form.section.context')}</div>
              <h3>{t('form.steps')}</h3>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="steps">{t('form.steps')}</label>
            <textarea
              id="steps"
              name="steps"
              value={formData.steps}
              onChange={handleChange}
              placeholder={t('form.steps.placeholder')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="expected">{t('form.expected')}</label>
            <textarea
              id="expected"
              name="expected"
              value={formData.expected}
              onChange={handleChange}
              placeholder={t('form.expected.placeholder')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="actual">{t('form.actual')}</label>
            <textarea
              id="actual"
              name="actual"
              value={formData.actual}
              onChange={handleChange}
              placeholder={t('form.actual.placeholder')}
            />
          </div>

          <div className="form-group">
            <label htmlFor="screenshot">{t('form.screenshot')}</label>
            <input
              ref={fileInputRef}
              type="file"
              id="screenshot"
              accept="image/*"
              onChange={handleScreenshot}
            />
            {screenshot && (
              <div className="screenshot-preview">
                <img
                  src={screenshot}
                  alt="Screenshot preview"
                />
                <button
                  type="button"
                  onClick={removeScreenshot}
                  className="btn btn-secondary"
                >
                  {t('form.screenshot.remove')}
                </button>
              </div>
            )}
            <small className="helper-text">{t('form.screenshot.tip')}</small>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? `${t('form.submitting')}…` : t('form.submit')}
        </button>
      </form>

      <aside className="form-preview">
        <SlackFormatter feedback={formData} context={context} screenshot={screenshot} />
      </aside>
    </div>
  )
}

export default FeedbackForm
