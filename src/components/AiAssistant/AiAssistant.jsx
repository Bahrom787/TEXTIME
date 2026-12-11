import { getCatalogCopy } from '../../data/catalogTranslations'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useMemo, useRef, useState } from 'react'
import { contacts } from '../../config/contacts'
import { getSiteCopy } from '../../i18n/siteCopy'
import translations from '../../translations'

const copy = {
  ru: {
    title: 'Помощник TEXTIME', online: 'На связи', hello: 'Здравствуйте! Спросите меня о производстве одежды, материалах, заказе — или о чём угодно.',
    placeholder: 'Напишите вопрос…', send: 'Отправить', thinking: 'Думаю…',
    quick: ['Минимальный заказ', 'Сроки производства', 'Материалы', 'Рассчитать заказ'],
  },
  en: {
    title: 'TEXTIME Assistant', online: 'Online', hello: 'Hello! Ask me about clothing production, materials, your order — or anything else.',
    placeholder: 'Ask a question…', send: 'Send', thinking: 'Thinking…',
    quick: ['Minimum order', 'Production time', 'Materials', 'Calculate an order'],
  },
  uz: {
    title: 'TEXTIME yordamchisi', online: 'Onlayn', hello: 'Assalomu alaykum! Kiyim ishlab chiqarish, materiallar yoki buyurtmangiz haqida savol bering.',
    placeholder: 'Savolingizni yozing…', send: 'Yuborish', thinking: 'O‘ylayapman…',
    quick: ['Minimal buyurtma', 'Ishlab chiqarish muddati', 'Materiallar', 'Buyurtma hisob-kitobi'],
  },
  zh: {
    title: 'TEXTIME 助手', online: '在线', hello: '您好！您可以咨询服装生产、面料、订单或其他问题。',
    placeholder: '请输入问题…', send: '发送', thinking: '思考中…',
    quick: ['最低订量', '生产周期', '面料', '计算订单'],
  },
  tr: {
    title: 'TEXTIME Asistanı', online: 'Çevrimiçi', hello: 'Merhaba! Giyim üretimi, kumaşlar veya siparişiniz hakkında soru sorabilirsiniz.',
    placeholder: 'Sorunuzu yazın…', send: 'Gönder', thinking: 'Düşünüyorum…',
    quick: ['Minimum sipariş', 'Üretim süresi', 'Kumaşlar', 'Sipariş hesaplama'],
  },
}

const textMessage = (role, text, id) => ({ id, role, parts: [{ type: 'text', text }] })

// Ready answers built from the site's own FAQ and materials, so they work without the AI service.
// eslint-disable-next-line react-refresh/only-export-components
export const getCannedAnswers = language => {
  const locale = translations[language] || translations.ru
  const assistantCopy = getSiteCopy(language).assistant
  const faq = locale.b2b.faq.items
  const materials = locale.b2b.materials.items.map(item => `${item.title}: ${item.text}`).join('; ')
  return [
    faq[0]?.answer,
    faq[4]?.answer,
    `${assistantCopy.materialsIntro} ${materials}. ${faq[2]?.answer || ''}`.trim(),
    assistantCopy.quoteAnswer,
  ]
}

const textFromMessage = message => message.parts?.filter(part => part.type === 'text').map(part => part.text).join('') || ''

const AiAssistant = ({ language }) => {
  const dictionary = copy[language] || copy.en
  const assistantCopy = getSiteCopy(language).assistant
  const cannedAnswers = useMemo(() => getCannedAnswers(language), [language])
  const [isOpen, setIsOpen] = useState(false)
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

  return <div className={`ai-assistant ${isOpen ? 'is-open' : ''}`}>
    {isOpen && <section className="ai-assistant__panel" aria-label={dictionary.title}>
      <div className="ai-assistant__header"><div><strong>{dictionary.title}</strong><span>{dictionary.online}</span></div><button type="button" onClick={() => setIsOpen(false)} aria-label={getCatalogCopy(language).close}>×</button></div>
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
    </section>}
    <button className="ai-assistant__toggle" type="button" onClick={() => setIsOpen(open => !open)} aria-expanded={isOpen} aria-label={dictionary.title}><span>AI</span></button>
  </div>
}

export default AiAssistant
