import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getCatalogCopy } from '../../data/catalogTranslations'
import { contacts } from '../../config/contacts'
import { getSiteCopy } from '../../i18n/siteCopy'

// The chat itself (AI SDK, streaming) is a separate file that loads only when
// the visitor first opens the assistant, so the first page load stays light.
const textMessage = (role, text, id) => ({ id, role, parts: [{ type: 'text', text }] })

const textFromMessage = message => message.parts?.filter(part => part.type === 'text').map(part => part.text).join('') || ''

const AiChatPanel = ({ language, dictionary, cannedAnswers, isOpen, onClose }) => {
  const assistantCopy = getSiteCopy(language).assistant
  const [input, setInput] = useState('')
  const messagesRef = useRef(null)
  const transport = useMemo(() => new DefaultChatTransport({
    api: import.meta.env.VITE_AI_API_URL || '/api/chat',
  }), [])
  const initialMessages = useMemo(() => [{
    id: `hello-${language}`,
    role: 'assistant',
    parts: [{ type: 'text', text: dictionary.hello }],
  }], [dictionary.hello, language])

  const { messages, setMessages, sendMessage, status, error, clearError } = useChat({
    messages: initialMessages,
    transport,
  })
  const isLoading = status === 'submitted' || status === 'streaming'
  const isDisabled = isLoading

  useEffect(() => {
    clearError()
    setMessages(initialMessages)
  }, [clearError, initialMessages, setMessages])

  useEffect(() => {
    messagesRef.current?.scrollTo?.({ top: messagesRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, error])

  const answerQuickQuestion = index => {
    if (isDisabled) return
    clearError()
    const question = dictionary.quick[index]
    const stamp = Date.now()
    setMessages(current => [
      ...current,
      textMessage('user', question, `quick-q-${stamp}`),
      textMessage('assistant', cannedAnswers[index], `quick-a-${stamp}`),
    ])
  }

  const submitMessage = text => {
    const question = text.trim()
    if (!question || isDisabled) return
    clearError()
    sendMessage({ text: question }, { body: { language } })
    setInput('')
  }

  // Stays mounted after closing so the conversation is kept until the page reloads.
  return <section className="ai-assistant__panel" aria-label={dictionary.title} style={isOpen ? undefined : { display: 'none' }}>
      <div className="ai-assistant__header"><div><strong>{dictionary.title}</strong><span>{dictionary.online}</span></div><button type="button" onClick={onClose} aria-label={getCatalogCopy(language).close}>×</button></div>
      <div className="ai-assistant__messages" ref={messagesRef} aria-live="polite">
        {messages.map((message, index) => {
          const text = textFromMessage(message)
          return <p className={`ai-assistant__message is-${message.role}`} key={message.id || index}>{text || dictionary.thinking}</p>
        })}
        {error && <div className="ai-assistant__message is-assistant ai-assistant__fallback" role="alert">
          <p>{assistantCopy.error}</p>
          <p className="ai-assistant__links">
            <a href={contacts.telegram} target="_blank" rel="noopener noreferrer">{assistantCopy.manager}</a>
            <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
          </p>
        </div>}
      </div>
      <div className="ai-assistant__quick">{dictionary.quick.map((item, index) => <button type="button" key={item} disabled={isDisabled} onClick={() => answerQuickQuestion(index)}>{item}</button>)}</div>
      <form className="ai-assistant__form" onSubmit={event => { event.preventDefault(); submitMessage(input) }}>
        <input value={input} maxLength="2000" disabled={isDisabled} onChange={event => setInput(event.target.value)} placeholder={dictionary.placeholder} aria-label={dictionary.placeholder} />
        <button type="submit" disabled={isDisabled}>{isLoading ? '…' : dictionary.send}</button>
      </form>
  </section>
}

export default AiChatPanel
