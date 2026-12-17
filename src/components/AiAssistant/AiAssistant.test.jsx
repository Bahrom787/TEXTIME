import { fireEvent, render, screen } from '@testing-library/react'
import AiAssistant, { getCannedAnswers } from './AiAssistant'
import translations from '../../translations'
import { getSiteCopy } from '../../i18n/siteCopy'
import { getTopicAnswer } from './answers'
import { topics } from './matchAnswer'

describe('AiAssistant ready answers', () => {
  it('answers typical questions without calling the AI service', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<AiAssistant language="ru" />)
    fireEvent.click(screen.getByRole('button', { name: 'Помощник TEXTIME' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Минимальный заказ' }))
    expect(screen.getByText(translations.ru.b2b.faq.items[0].answer)).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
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

  it('answers a typed question by its words, without calling any service', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<AiAssistant language="ru" />)
    fireEvent.click(screen.getByRole('button', { name: 'Помощник TEXTIME' }))
    const input = await screen.findByRole('textbox', { name: 'Напишите вопрос…' })
    fireEvent.change(input, { target: { value: 'Можно сделать образец?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Отправить' }))
    expect(screen.getByText(translations.ru.b2b.faq.items[1].answer)).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it('offers the manager when no ready answer fits', async () => {
    render(<AiAssistant language="en" />)
    fireEvent.click(screen.getByRole('button', { name: 'TEXTIME Assistant' }))
    const input = await screen.findByRole('textbox', { name: 'Ask a question…' })
    fireEvent.change(input, { target: { value: 'What is the weather today' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByText(getSiteCopy('en').assistant.noMatch)).toBeInTheDocument()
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
