import { useState } from 'react'
import { contacts, quoteEndpoint } from '../../config/contacts'
import { getSiteCopy } from '../../i18n/siteCopy'
import { buildQuotePayload, emptyQuote, sendQuote, validateQuote } from '../../lib/quote'

const QuoteForm = ({ locale, language = 'ru', quote, onQuoteChange, endpoint = quoteEndpoint, send = sendQuote }) => {
  const { b2b } = locale
  const { fields, placeholders } = b2b.quote
  const copy = getSiteCopy(language).form
  const [status, setStatus] = useState('idle')
  const [errors, setErrors] = useState({})
  const [honey, setHoney] = useState('')
  const [offline, setOffline] = useState(false)

  const update = key => event => {
    const value = event.target.value
    // Another model typed by hand no longer matches the photo chosen in the catalog.
    onQuoteChange({ ...quote, [key]: value, ...(key === 'model' && { photo: '' }) })
    if (errors[key]) setErrors(current => Object.fromEntries(Object.entries(current).filter(([name]) => name !== key)))
    if (status === 'error' || status === 'success') setStatus('idle')
  }

  const submit = async event => {
    event.preventDefault()
    if (status === 'sending') return
    const nextErrors = validateQuote(quote)
    setErrors(nextErrors)
    const firstInvalid = Object.keys(nextErrors)[0]
    if (firstInvalid) {
      event.currentTarget.querySelector(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    if (honey) { setStatus('success'); return }

    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false
    setOffline(isOffline)
    if (isOffline) { setStatus('error'); return }

    setStatus('sending')
    try {
      const page = typeof window !== 'undefined' ? window.location.href : ''
      await send(buildQuotePayload(quote, { subject: b2b.quote.subject, language, page }), { endpoint })
      setStatus('success')
      onQuoteChange(emptyQuote())
    } catch (error) {
      console.error('[quote] sending failed', error)
      setOffline(typeof navigator !== 'undefined' && navigator.onLine === false)
      setStatus('error')
    }
  }

  const errorText = key => errors[key] && <span className="quote-form__error" id={`quote-${key}-error`}>{copy.errors[errors[key]]}</span>
  const fieldProps = key => ({
    name: key,
    id: `quote-${key}`,
    value: quote[key] ?? '',
    onChange: update(key),
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': errors[key] ? `quote-${key}-error` : undefined,
  })

  if (status === 'success') {
    return <div className="quote-form quote-form__result" role="status">
      <strong className="quote-form__success">{copy.success}</strong>
      <p>{copy.successText}</p>
      <button type="button" className="button button--ghost" onClick={() => setStatus('idle')}>{copy.newRequest}</button>
    </div>
  }

  return <form className="quote-form" onSubmit={submit} noValidate aria-busy={status === 'sending'}>
    <p className="quote-form__wide quote-form__note">{copy.requiredNote}</p>
    <label htmlFor="quote-model">{copy.model} *<input {...fieldProps('model')} required autoComplete="off" />{errorText('model')}</label>
    <label htmlFor="quote-article">{copy.article}<input {...fieldProps('article')} autoComplete="off" /></label>
    <label htmlFor="quote-quantity">{copy.quantity} *<input {...fieldProps('quantity')} type="number" inputMode="numeric" min="1" step="1" required />{errorText('quantity')}</label>
    <label htmlFor="quote-color">{fields.color}<input {...fieldProps('color')} /></label>
    <label className="quote-form__wide" htmlFor="quote-contact">{copy.contact} *<input {...fieldProps('contact')} placeholder={copy.contactPlaceholder} autoComplete="tel" required />{errorText('contact')}</label>
    <label htmlFor="quote-sizes">{fields.sizes}<input {...fieldProps('sizes')} placeholder={placeholders.sizes} /></label>
    <label htmlFor="quote-material">{fields.material}<input {...fieldProps('material')} placeholder={placeholders.material} /></label>
    <label htmlFor="quote-branding">{fields.branding}<select {...fieldProps('branding')}><option value="">—</option>{b2b.quote.brandingOptions.map(option => <option key={option}>{option}</option>)}</select></label>
    <label htmlFor="quote-delivery">{copy.delivery}<input {...fieldProps('delivery')} autoComplete="address-level2" /></label>
    <label className="quote-form__wide" htmlFor="quote-client">{fields.client}<input {...fieldProps('client')} autoComplete="organization" /></label>
    <label className="quote-form__wide" htmlFor="quote-comment">{fields.comment}<textarea {...fieldProps('comment')} rows="4" /></label>
    <div className="quote-form__honey" aria-hidden="true" hidden>
      <input type="text" name="_honey" tabIndex="-1" autoComplete="off" value={honey} onChange={event => setHoney(event.target.value)} />
    </div>
    {status === 'error' && <div className="quote-form__wide quote-form__alert" role="alert">
      <p>{offline ? copy.offline : copy.error}</p>
      <a className="quote-form__telegram" href={contacts.telegram} target="_blank" rel="noopener noreferrer">{copy.telegram}</a>
    </div>}
    <button className="button button--primary button--shimmer quote-form__wide" type="submit" disabled={status === 'sending'}>
      {status === 'sending' ? copy.sending : status === 'error' ? copy.retry : b2b.quote.submit}
    </button>
  </form>
}

export default QuoteForm
