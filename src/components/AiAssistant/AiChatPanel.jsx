import { useEffect, useMemo, useRef, useState } from 'react'
import { getCatalogCopy } from '../../data/catalogTranslations'
import { contacts } from '../../config/contacts'
import { getSiteCopy } from '../../i18n/siteCopy'
import { getTopicAnswer } from './answers'
import { askAi } from './askAi'
import { matchTopic } from './matchAnswer'

// A typed question goes to the AI (/api/chat), which knows only the site's own facts. When it is off,
// busy, slow or its answer did not pass the check, the chat picks a ready answer from the site's
// texts by the words of the question. Buttons and topics that must be exact never use the AI.
// The panel loads only when the visitor first opens the assistant, so the first page load stays light.
const readyTopics = new Set(['certificates', 'greeting', 'thanks'])

let messageCount = 0
const message = (role, text, { links = false, ai = false } = {}) => {
  messageCount += 1
  return { id: `${role}-${messageCount}`, role, text, links, ai }
}

const AiChatPanel = ({ language, dictionary, cannedAnswers, isOpen, onClose }) => {
  const assistantCopy = getSiteCopy(language).assistant
  const [input, setInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const messagesRef = useRef(null)
  const requestRef = useRef(null)
  const initialMessages = useMemo(() => [{ id: `hello-${language}`, role: 'assistant', text: dictionary.hello, links: false }], [dictionary.hello, language])
  const [messages, setMessages] = useState(initialMessages)

  // Another language starts a new conversation; an answer still on its way is dropped.
  useEffect(() => {
    setMessages(initialMessages)
    setIsThinking(false)
    return () => {
      requestRef.current?.abort()
      requestRef.current = null
    }
  }, [initialMessages])

  useEffect(() => {
    messagesRef.current?.scrollTo?.({ top: messagesRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isThinking])

  const answerQuickQuestion = index => {
    setMessages(current => [
      ...current,
      message('user', dictionary.quick[index]),
      message('assistant', cannedAnswers[index], { links: index === 3 }),
    ])
  }

  const submitMessage = async text => {
    const question = text.trim()
    if (!question || isThinking) return
    setInput('')
    const topic = matchTopic(question)
    const ready = getTopicAnswer(language, topic)
    const readyMessage = message('assistant', ready.text, { links: ready.links })
    if (readyTopics.has(topic)) {
      setMessages(current => [...current, message('user', question), readyMessage])
      return
    }

    // The greeting is not part of the conversation.
    const history = messages.slice(1).map(({ role, text: said }) => ({ role, text: said }))
    setMessages(current => [...current, message('user', question)])
    setIsThinking(true)
    const request = new AbortController()
    requestRef.current = request
    const { answer } = await askAi({ question, history, language, signal: request.signal })
    if (requestRef.current !== request) return
    requestRef.current = null
    setIsThinking(false)
    setMessages(current => [...current, answer ? message('assistant', answer, { ai: true, links: ready.links }) : readyMessage])
  }

  // Stays mounted after closing so the conversation is kept until the page reloads.
  return <section className="ai-assistant__panel" aria-label={dictionary.title} style={isOpen ? undefined : { display: 'none' }}>
      <div className="ai-assistant__header"><div><strong>{dictionary.title}</strong><span>{dictionary.online}</span></div><button type="button" onClick={onClose} aria-label={getCatalogCopy(language).close}>×</button></div>
      <div className="ai-assistant__messages" ref={messagesRef} aria-live="polite">
        {messages.map(item => item.links || item.ai
          ? <div className={`ai-assistant__message is-${item.role} ai-assistant__fallback`} key={item.id}>
              <p className="ai-assistant__text">{item.text}</p>
              {item.ai && <p className="ai-assistant__note">{assistantCopy.aiNote}</p>}
              {item.links && <p className="ai-assistant__links">
                <a href={contacts.telegram} target="_blank" rel="noopener noreferrer">{assistantCopy.manager}</a>
                <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
              </p>}
            </div>
          : <p className={`ai-assistant__message is-${item.role}`} key={item.id}>{item.text}</p>)}
        {isThinking && <p className="ai-assistant__message is-assistant ai-assistant__thinking">{assistantCopy.thinking}</p>}
      </div>
      <div className="ai-assistant__quick">{dictionary.quick.map((item, index) => <button type="button" key={item} onClick={() => answerQuickQuestion(index)}>{item}</button>)}</div>
      <form className="ai-assistant__form" onSubmit={event => { event.preventDefault(); submitMessage(input) }}>
        <input value={input} maxLength="1000" onChange={event => setInput(event.target.value)} placeholder={dictionary.placeholder} aria-label={dictionary.placeholder} />
        <button type="submit" disabled={isThinking}>{dictionary.send}</button>
      </form>
      <p className="ai-assistant__privacy">{assistantCopy.privacy}</p>
  </section>
}

export default AiChatPanel
