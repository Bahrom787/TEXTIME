import { buildQuotePayload, isValidContact, sendQuote, validateQuote } from './quote'

describe('quote validation', () => {
  it('requires model, quantity and contact', () => {
    expect(validateQuote({ model: '', quantity: '', contact: '' })).toEqual({ model: 'required', quantity: 'required', contact: 'required' })
  })

  it('accepts only whole numbers above zero', () => {
    for (const quantity of ['0', '-5', '1.5', '2e3', 'abc']) {
      expect(validateQuote({ model: 'Поло', quantity, contact: '+998 97 750 00 55' }).quantity).toBe('quantity')
    }
    expect(validateQuote({ model: 'Поло', quantity: '300', contact: '+998 97 750 00 55' })).toEqual({})
  })

  it('accepts phone, email or Telegram as contact', () => {
    for (const contact of ['+998 97 750 00 55', 'buyer@example.com', '@buyer_shop', 'https://t.me/buyer_shop']) {
      expect(isValidContact(contact)).toBe(true)
    }
    for (const contact of ['hello', '123', 'buyer@', '@ab']) {
      expect(isValidContact(contact)).toBe(false)
    }
  })
})

describe('buildQuotePayload', () => {
  it('puts the fields the manager needs and skips empty ones', () => {
    const payload = buildQuotePayload({ model: 'Поло', article: 'TX-12', color: 'Белый', quantity: '500', contact: '@buyer_shop', comment: '' })
    expect(payload).toMatchObject({ Модель: 'Поло', Артикул: 'TX-12', Цвет: 'Белый', Количество: '500', Контакт: '@buyer_shop' })
    expect(payload).not.toHaveProperty('Комментарий')
    expect(payload).not.toHaveProperty('Фото модели')
  })

  it('gives the photo of the chosen model as a full address, also under a base path', () => {
    const photo = page => buildQuotePayload({ photo: 'img/products/8.jpg' }, { page })['Фото модели']
    expect(photo('https://textime.test/?x=1#quote')).toBe('https://textime.test/img/products/8.jpg')
    expect(photo('https://host.test/TEXTIME/#quote')).toBe('https://host.test/TEXTIME/img/products/8.jpg')
    expect(photo('')).toBe('img/products/8.jpg')
  })
})

describe('sendQuote', () => {
  const ok = body => vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body })

  it('resolves only after the service confirms', async () => {
    await expect(sendQuote({}, { endpoint: 'https://x.test', fetchImpl: ok({ success: 'true' }) })).resolves.toBeTruthy()
    await expect(sendQuote({}, { endpoint: 'https://x.test', fetchImpl: ok({ success: 'false', message: 'needs activation' }) })).rejects.toThrow('needs activation')
  })

  it('rejects on HTTP and network errors', async () => {
    const failed = vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) })
    await expect(sendQuote({}, { endpoint: 'https://x.test', fetchImpl: failed })).rejects.toThrow()
    await expect(sendQuote({}, { endpoint: 'https://x.test', fetchImpl: vi.fn().mockRejectedValue(new TypeError('offline')) })).rejects.toThrow('offline')
  })
})
