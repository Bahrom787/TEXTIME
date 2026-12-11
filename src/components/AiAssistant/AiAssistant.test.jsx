import { fireEvent, render, screen } from '@testing-library/react'
import AiAssistant, { getCannedAnswers } from './AiAssistant'
import translations from '../../translations'

describe('AiAssistant ready answers', () => {
  it('answers typical questions without calling the AI service', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<AiAssistant language="ru" />)
    fireEvent.click(screen.getByRole('button', { name: 'Помощник TEXTIME' }))
    fireEvent.click(screen.getByRole('button', { name: 'Минимальный заказ' }))
    expect(screen.getByText(translations.ru.b2b.faq.items[0].answer)).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
    fetchSpy.mockRestore()
  })

  it('has a ready answer for every quick question in every language', () => {
    for (const language of Object.keys(translations)) {
      const answers = getCannedAnswers(language)
      expect(answers).toHaveLength(4)
      answers.forEach(answer => expect(answer).toBeTruthy())
    }
  })
})
