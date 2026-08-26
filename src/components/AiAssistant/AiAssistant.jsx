import { useEffect, useRef, useState } from 'react'

const copy = {
  ru: {
    title: 'Помощник TEXTIME', online: 'На связи', hello: 'Здравствуйте! Спросите меня о производстве одежды, материалах, заказе — или о чём угодно.',
    placeholder: 'Напишите вопрос…', send: 'Отправить', thinking: 'Думаю…', error: 'ИИ временно недоступен. Проверьте подключение AI Gateway.',
    quick: ['Минимальный заказ', 'Сроки производства', 'Материалы', 'Рассчитать заказ'],
  },
  en: {
    title: 'TEXTIME Assistant', online: 'Online', hello: 'Hello! Ask me about clothing production, materials, your order — or anything else.',
    placeholder: 'Ask a question…', send: 'Send', thinking: 'Thinking…', error: 'AI is temporarily unavailable. Check the AI Gateway connection.',
    quick: ['Minimum order', 'Production time', 'Materials', 'Calculate an order'],
  },
}

const AiAssistant = ({ language }) => {
  const dictionary = copy[language] || copy.en
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isUnavailable, setIsUnavailable] = useState(false)
  const [messages, setMessages] = useState([{ role: 'assistant', content: dictionary.hello }])
  const messagesRef = useRef(null)

  useEffect(() => {
    setMessages([{ role: 'assistant', content: dictionary.hello }])
  }, [dictionary.hello])

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const sendMessage = async text => {
    const question = text.trim()
    if (!question || isLoading || isUnavailable) return
    const history = [...messages, { role: 'user', content: question }]
    setMessages([...history, { role: 'assistant', content: '' }])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, messages: history.slice(-12) }),
      })
      if (!response.ok || !response.body) throw new Error('AI request failed')
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let answer = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        answer += decoder.decode(value, { stream: true })
        setMessages([...history, { role: 'assistant', content: answer }])
      }
    } catch {
      setMessages([...history, { role: 'assistant', content: dictionary.error }])
      setIsUnavailable(true)
    } finally {
      setIsLoading(false)
    }
  }

  return <div className={`ai-assistant ${isOpen ? 'is-open' : ''}`}>
    {isOpen && <section className="ai-assistant__panel" aria-label={dictionary.title}>
      <div className="ai-assistant__header"><div><strong>{dictionary.title}</strong><span>{dictionary.online}</span></div><button type="button" onClick={() => setIsOpen(false)} aria-label="Close">×</button></div>
      <div className="ai-assistant__messages" ref={messagesRef} aria-live="polite">
        {messages.map((message, index) => <p className={`ai-assistant__message is-${message.role}`} key={index}>{message.content || dictionary.thinking}</p>)}
      </div>
      <div className="ai-assistant__quick">{dictionary.quick.map(item => <button type="button" key={item} disabled={isLoading || isUnavailable} onClick={() => sendMessage(item)}>{item}</button>)}</div>
      <form className="ai-assistant__form" onSubmit={event => { event.preventDefault(); sendMessage(input) }}>
        <input value={input} maxLength="2000" disabled={isLoading || isUnavailable} onChange={event => setInput(event.target.value)} placeholder={dictionary.placeholder} aria-label={dictionary.placeholder} />
        <button type="submit" disabled={isLoading || isUnavailable}>{isLoading ? '…' : dictionary.send}</button>
      </form>
    </section>}
    <button className="ai-assistant__toggle" type="button" onClick={() => setIsOpen(open => !open)} aria-expanded={isOpen} aria-label={dictionary.title}><span>AI</span></button>
  </div>
}

export default AiAssistant
