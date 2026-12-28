import { fireEvent, render, screen } from '@testing-library/react'
import AiAssistant, { getCannedAnswers } from './AiAssistant'
import translations from '../../translations'
import { getSiteCopy } from '../../i18n/siteCopy'
import { getTopicAnswer } from './answers'
import { resetAi } from './askAi'
import { topics } from './matchAnswer'

const typeQuestion = async (text, language = 'ru') => {
  const names = { ru: ['Помощник TEXTIME', 'Напишите вопрос…', 'Отправить'], en: ['TEXTIME Assistant', 'Ask a question…', 'Send'] }[language]
  const toggle = screen.getByRole('button', { name: names[0] })
  if (toggle.getAttribute('aria-expanded') !== 'true') fireEvent.click(toggle)
  fireEvent.change(await screen.findByRole('textbox', { name: names[1] }), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: names[2] }))
}
const json = (body, init) => Promise.resolve(Response.json(body, init))

let fetchSpy
beforeEach(() => {
  resetAi()
  fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => json({ error: 'unavailable' }, { status: 503 }))
})
afterEach(() => fetchSpy.mockRestore())

describe('AiAssistant ready answers', () => {
  it('answers typical questions without calling the AI service', async () => {
    render(<AiAssistant language="ru" />)
    fireEvent.click(screen.getByRole('button', { name: 'Помощник TEXTIME' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Минимальный заказ' }))
    expect(screen.getByText(translations.ru.b2b.faq.items[0].answer)).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('keeps the conversation when the panel is closed and opened again', async () => {
    render(<AiAssistant language="ru" />)
    const toggle = screen.getByRole('button', { name: 'Помощник TEXTIME' })
    fireEvent.click(toggle)
    fireEvent.click(await screen.findByRole('button', { name: 'Сроки производства' }))
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(screen.getByText(translations.ru.b2b.faq.items[4].answer)).toBeVisible()
  })

  it('offers the manager when no ready answer fits', async () => {
    render(<AiAssistant language="en" />)
    await typeQuestion('What is the weather today', 'en')
    expect(await screen.findByText(getSiteCopy('en').assistant.noMatch)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Message a manager' })).toBeInTheDocument()
  })

  it('has a ready answer for every quick question in every language', () => {
    for (const language of Object.keys(translations)) {
      const answers = getCannedAnswers(language)
      expect(answers).toHaveLength(4)
      answers.forEach(answer => expect(answer).toBeTruthy())
    }
  })

  it('has an answer for every topic in every language', () => {
    for (const language of Object.keys(translations)) {
      for (const topic of topics) expect(getTopicAnswer(language, topic.id).text).toBeTruthy()
    }
  })
})

describe('AiAssistant with the AI', () => {
  const ready = translations.ru.b2b.faq.items[1].answer

  it('shows the AI answer, says that it is one, and sends the conversation', async () => {
    fetchSpy.mockImplementation(() => json({ answer: 'Да, сначала сошьём образец.' }))
    render(<AiAssistant language="ru" />)
    await typeQuestion('Можно сделать образец?')
    expect(screen.getByText('Думаю…')).toBeInTheDocument()
    expect(await screen.findByText('Да, сначала сошьём образец.')).toBeInTheDocument()
    expect(screen.getByText(getSiteCopy('ru').assistant.aiNote)).toBeInTheDocument()
    expect(screen.queryByText('Думаю…')).not.toBeInTheDocument()

    await typeQuestion('А из какой ткани?')
    await screen.findAllByText('Да, сначала сошьём образец.')
    expect(JSON.parse(fetchSpy.mock.calls[1][1].body)).toEqual({
      language: 'ru',
      messages: [
        { role: 'user', text: 'Можно сделать образец?' },
        { role: 'assistant', text: 'Да, сначала сошьём образец.' },
        { role: 'user', text: 'А из какой ткани?' },
      ],
    })
  })

  it.each([
    ['is switched off', () => json({ error: 'unavailable' }, { status: 503 })],
    ['is absent (static hosting)', () => Promise.resolve(new Response('<html>', { status: 404 }))],
    ['cannot be reached', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['answers with a page instead of data', () => Promise.resolve(new Response('<html>', { status: 200 }))],
    ['reached a limit', () => json({ error: 'rate_limit' }, { status: 429, headers: { 'Retry-After': '30' } })],
    ['gave an answer that did not pass the check', () => json({ answer: null, reason: 'price' })],
  ])('gives the ready answer when the AI %s', async (_, respond) => {
    fetchSpy.mockImplementation(respond)
    render(<AiAssistant language="ru" />)
    await typeQuestion('Можно сделать образец?')
    expect(await screen.findByText(ready)).toBeInTheDocument()
    expect(screen.queryByText(getSiteCopy('ru').assistant.aiNote)).not.toBeInTheDocument()
  })

  it('does not make the visitor wait for the same failure twice', async () => {
    render(<AiAssistant language="ru" />)
    await typeQuestion('Можно сделать образец?')
    await screen.findByText(ready)
    await typeQuestion('Какие сроки производства?')
    expect(await screen.findByText(translations.ru.b2b.faq.items[4].answer)).toBeInTheDocument()
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  it.each(['Есть сертификат на ткани?', 'Привет', 'Спасибо'])('answers by itself without the AI: %s', async question => {
    render(<AiAssistant language="ru" />)
    await typeQuestion(question)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('drops an answer that arrives after the language has changed', async () => {
    let respond
    fetchSpy.mockImplementation(() => new Promise(resolve => { respond = resolve }))
    const { rerender } = render(<AiAssistant language="ru" />)
    await typeQuestion('Можно сделать образец?')
    rerender(<AiAssistant language="en" />)
    respond(Response.json({ answer: 'Поздний ответ' }))
    await new Promise(resolve => { setTimeout(resolve, 20) })
    expect(screen.queryByText('Поздний ответ')).not.toBeInTheDocument()
    expect(screen.queryByText('Thinking…')).not.toBeInTheDocument()
  })
})
