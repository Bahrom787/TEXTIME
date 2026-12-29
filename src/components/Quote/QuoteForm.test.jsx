import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import QuoteForm from './QuoteForm'
import translations from '../../translations'
import { getSiteCopy } from '../../i18n/siteCopy'
import { emptyQuote } from '../../lib/quote'

const copy = getSiteCopy('ru').form

const Harness = ({ send, initial = {} }) => {
  const [quote, setQuote] = useState({ ...emptyQuote(), ...initial })
  return <QuoteForm locale={translations.ru} language="ru" quote={quote} onQuoteChange={setQuote} endpoint="https://quote.test" send={send} />
}

const fill = (label, value) => fireEvent.change(screen.getByLabelText(new RegExp(`^${label}`)), { target: { value } })

describe('QuoteForm', () => {
  it('requires model, quantity and contact and sends nothing until they are valid', async () => {
    const send = vi.fn()
    render(<Harness send={send} />)
    fireEvent.click(screen.getByRole('button', { name: translations.ru.b2b.quote.submit }))
    expect(await screen.findAllByText(copy.errors.required)).toHaveLength(3)

    fill(copy.model, 'Поло')
    fill(copy.quantity, '1.5')
    fill(copy.contact, 'hello')
    fireEvent.click(screen.getByRole('button', { name: translations.ru.b2b.quote.submit }))
    expect(await screen.findByText(copy.errors.quantity)).toBeInTheDocument()
    expect(screen.getByText(copy.errors.contact)).toBeInTheDocument()
    expect(send).not.toHaveBeenCalled()
  })

  it('shows "Заявка отправлена" only after the service confirms, with the prefilled model data', async () => {
    let resolve
    const send = vi.fn(() => new Promise(done => { resolve = done }))
    render(<Harness send={send} initial={{ model: 'Поло', article: 'TX-12', color: 'Белый' }} />)
    fill(copy.quantity, '300')
    fill(copy.contact, '@buyer_shop')
    fireEvent.click(screen.getByRole('button', { name: translations.ru.b2b.quote.submit }))

    expect(await screen.findByRole('button', { name: copy.sending })).toBeDisabled()
    expect(screen.queryByText(copy.success)).not.toBeInTheDocument()
    expect(send.mock.calls[0][0]).toMatchObject({ Модель: 'Поло', Артикул: 'TX-12', Цвет: 'Белый', Количество: '300', Контакт: '@buyer_shop' })
    expect(send.mock.calls[0][1]).toEqual({ endpoint: 'https://quote.test' })

    resolve({ success: 'true' })
    expect(await screen.findByText(copy.success)).toBeInTheDocument()
  })

  it('keeps the entered data, offers a retry and the Telegram link when sending fails', async () => {
    const send = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce({ success: 'true' })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<Harness send={send} />)
    fill(copy.model, 'Поло')
    fill(copy.quantity, '300')
    fill(copy.contact, 'buyer@example.com')
    fill(translations.ru.b2b.quote.fields.comment, 'Нужен образец')
    fireEvent.click(screen.getByRole('button', { name: translations.ru.b2b.quote.submit }))

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.error)
    expect(screen.getByRole('link', { name: copy.telegram })).toHaveAttribute('href', expect.stringContaining('t.me/'))
    expect(screen.getByLabelText(new RegExp(`^${copy.model}`))).toHaveValue('Поло')
    expect(screen.getByLabelText(translations.ru.b2b.quote.fields.comment)).toHaveValue('Нужен образец')

    fireEvent.click(screen.getByRole('button', { name: copy.retry }))
    await waitFor(() => expect(screen.getByText(copy.success)).toBeInTheDocument())
    expect(send).toHaveBeenCalledTimes(2)
  })
  it('sends the photo of the model chosen in the catalog', async () => {
    const send = vi.fn().mockResolvedValue({ success: 'true' })
    render(<Harness send={send} initial={{ model: 'Трикотажное платье', photo: 'img/products/8.jpg' }} />)
    fill(copy.quantity, '300')
    fill(copy.contact, '@buyer_shop')
    fireEvent.click(screen.getByRole('button', { name: translations.ru.b2b.quote.submit }))
    await screen.findByText(copy.success)
    expect(send.mock.calls[0][0]['Фото модели']).toMatch(/^http.*\/img\/products\/8\.jpg$/)
  })

  it('drops the photo as soon as the model name is changed by hand', async () => {
    const send = vi.fn().mockResolvedValue({ success: 'true' })
    render(<Harness send={send} initial={{ model: 'Трикотажное платье', photo: 'img/products/8.jpg', quantity: '300', contact: '@buyer_shop' }} />)
    fill(copy.model, 'Поло')
    fireEvent.click(screen.getByRole('button', { name: translations.ru.b2b.quote.submit }))
    await screen.findByText(copy.success)
    expect(send.mock.calls[0][0]).toMatchObject({ Модель: 'Поло' })
    expect(send.mock.calls[0][0]).not.toHaveProperty('Фото модели')
  })

  it('keeps the data and says there is no internet when sent offline', async () => {
    const send = vi.fn()
    const onLine = vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(false)
    try {
      render(<Harness send={send} initial={{ model: 'Поло' }} />)
      fill(copy.quantity, '300')
      fill(copy.contact, '@buyer_shop')
      fireEvent.click(screen.getByRole('button', { name: translations.ru.b2b.quote.submit }))
      expect(await screen.findByText(copy.offline)).toBeInTheDocument()
      expect(send).not.toHaveBeenCalled()
      expect(screen.getByLabelText(new RegExp(`^${copy.model}`))).toHaveValue('Поло')
      expect(screen.getByRole('button', { name: copy.retry })).toBeInTheDocument()
    } finally {
      onLine.mockRestore()
    }
  })
})
