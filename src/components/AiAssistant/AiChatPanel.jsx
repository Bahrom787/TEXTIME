import { useEffect, useMemo, useRef, useState } from 'react'
import { getCatalogCopy } from '../../data/catalogTranslations'
import { contacts } from '../../config/contacts'
import { getSiteCopy } from '../../i18n/siteCopy'
import { getTopicAnswer } from './answers'
import { matchTopic } from './matchAnswer'

// The chat answers on its own, without any AI service: it picks a ready answer
// from the site's texts by the words of the question. It loads only when the
// visitor first opens the assistant, so the first page load stays light.
let messageCount = 0
const message = (role, text, links = false) => {
  messageCount += 1
  return { id: `${role}-${messageCount}`, role, text, links }
}

const AiChatPanel = ({ language, dictionary, cannedAnswers, isOpen, onClose }) => {
  const assistantCopy = getSiteCopy(language).assistant
  const [input, setInput] = useState('')
  const messagesRef = useRef(null)
  const initialMessages = useMemo(() => [{ id: `hello-${language}`, role: 'assistant', text: dictionary.hello, links: false }], [dictionary.hello, language])
  const [messages, setMessages] = useState(initialMessages)

  useEffect(() => {
    setMessages(initialMessages)
  }, [initialMessages])

  useEffect(() => {
    messagesRef.current?.scrollTo?.({ top: messagesRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const answerQuickQuestion = index => {
    setMessages(current => [
      ...current,
      message('user', dictionary.quick[index]),
      message('assistant', cannedAnswers[index], index === 3),
    ])
  }

  const submitMessage = text => {
    const question = text.trim()
    if (!question) return
    const answer = getTopicAnswer(language, matchTopic(question))
    setMessages(current => [...current, message('user', question), message('assistant', answer.text, answer.links)])
    setInput('')
  }

  // Stays mounted after closing so the conversation is kept until the page reloads.
  return <section className="ai-assistant__panel" aria-label={dictionary.title} style={isOpen ? undefined : { display: 'none' }}>
      <div className="ai-assistant__header"><div><strong>{dictionary.title}</strong><span>{dictionary.online}</span></div><button type="button" onClick={onClose} aria-label={getCatalogCopy(language).close}>×</button></div>
      <div className="ai-assistant__messages" ref={messagesRef} aria-live="polite">
        {messages.map(item => item.links
          ? <div className={`ai-assistant__message is-${item.role} ai-assistant__fallback`} key={item.id}>
              <p>{item.text}</p>
              <p className="ai-assistant__links">
                <a href={contacts.telegram} target="_blank" rel="noopener noreferrer">{assistantCopy.manager}</a>
                <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
              </p>
            </div>
          : <p className={`ai-assistant__message is-${item.role}`} key={item.id}>{item.text}</p>)}
      </div>
      <div className="ai-assistant__quick">{dictionary.quick.map((item, index) => <button type="button" key={item} onClick={() => answerQuickQuestion(index)}>{item}</button>)}</div>
      <form className="ai-assistant__form" onSubmit={event => { event.preventDefault(); submitMessage(input) }}>
        <input value={input} maxLength="2000" onChange={event => setInput(event.target.value)} placeholder={dictionary.placeholder} aria-label={dictionary.placeholder} />
        <button type="submit">{dictionary.send}</button>
      </form>
  </section>
}

export default AiChatPanel
