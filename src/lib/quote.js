export const REQUIRED_FIELDS = ['model', 'quantity', 'contact']

// photo is the picture of the model chosen in the catalog. It has no input of its own: several models
// share one name and have no article yet, so only the photo tells the manager which one was meant.
export const OPTIONAL_FIELDS = ['photo', 'article', 'sizes', 'color', 'material', 'branding', 'delivery', 'client', 'comment']

export const emptyQuote = () => Object.fromEntries([...REQUIRED_FIELDS, ...OPTIONAL_FIELDS].map(key => [key, '']))

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const telegramPattern = /^(?:@|(?:https?:\/\/)?t\.me\/)[a-zA-Z0-9_]{4,32}$/

export const isValidContact = value => {
  const contact = String(value || '').trim()
  if (!contact) return false
  if (emailPattern.test(contact)) return true
  if (telegramPattern.test(contact)) return true
  const digits = contact.replace(/\D/g, '')
  return /^[+\d\s()-]+$/.test(contact) && digits.length >= 7 && digits.length <= 15
}

export const isValidQuantity = value => /^\d+$/.test(String(value ?? '').trim()) && Number(value) > 0

export const validateQuote = quote => {
  const errors = {}
  if (!String(quote.model || '').trim()) errors.model = 'required'
  if (!String(quote.quantity ?? '').trim()) errors.quantity = 'required'
  else if (!isValidQuantity(quote.quantity)) errors.quantity = 'quantity'
  if (!String(quote.contact || '').trim()) errors.contact = 'required'
  else if (!isValidContact(quote.contact)) errors.contact = 'contact'
  return errors
}

// Labels are kept in Russian so the manager always gets the same email layout.
const managerLabels = {
  model: 'Модель',
  photo: 'Фото модели',
  article: 'Артикул',
  color: 'Цвет',
  quantity: 'Количество',
  contact: 'Контакт',
  sizes: 'Размеры',
  material: 'Материал / плотность',
  branding: 'Брендирование',
  delivery: 'Город доставки',
  client: 'Имя и компания',
  comment: 'Комментарий',
}

// The email needs a full address; without the page there is nothing to resolve against.
const absoluteUrl = (path, page) => {
  try { return new URL(path, page).href } catch { return path }
}

export const buildQuotePayload = (quote, { subject, language, page } = {}) => {
  const payload = {}
  Object.entries(managerLabels).forEach(([key, label]) => {
    const value = String(quote[key] ?? '').trim()
    if (value) payload[label] = key === 'photo' ? absoluteUrl(value, page) : value
  })
  if (language) payload['Язык сайта'] = language
  if (page) payload['Страница'] = page
  return {
    ...payload,
    _subject: subject || 'Заявка на расчёт партии TEXTIME',
    _template: 'table',
    _captcha: 'false',
    _honey: quote._honey || '',
  }
}

export class QuoteSendError extends Error {}

export async function sendQuote(payload, { endpoint, fetchImpl = globalThis.fetch, timeoutMs = 15000 } = {}) {
  if (!endpoint) throw new QuoteSendError('Quote endpoint is not configured')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    let data = null
    try { data = await response.json() } catch { data = null }
    const confirmed = response.ok && (data?.success === true || data?.success === 'true' || data?.ok === true)
    if (!confirmed) throw new QuoteSendError(data?.message || `Quote request failed with status ${response.status}`)
    return data
  } catch (error) {
    if (error instanceof QuoteSendError) throw error
    throw new QuoteSendError(error?.message || 'Network error')
  } finally {
    clearTimeout(timer)
  }
}
