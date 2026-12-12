import { lazy, Suspense, useMemo, useState } from 'react'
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

const loadPanel = () => import('./AiChatPanel')
const AiChatPanel = lazy(loadPanel)

const AiAssistant = ({ language }) => {
  const dictionary = copy[language] || copy.en
  const cannedAnswers = useMemo(() => getCannedAnswers(language), [language])
  const [isOpen, setIsOpen] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)

  const toggle = () => {
    setHasOpened(true)
    setIsOpen(open => !open)
  }

  return <div className={`ai-assistant ${isOpen ? 'is-open' : ''}`}>
    {hasOpened && <Suspense fallback={null}>
      <AiChatPanel
        language={language}
        dictionary={dictionary}
        cannedAnswers={cannedAnswers}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </Suspense>}
    <button className="ai-assistant__toggle" type="button" onClick={toggle} onPointerEnter={loadPanel} onFocus={loadPanel} onTouchStart={loadPanel} aria-expanded={isOpen} aria-label={dictionary.title}><span>AI</span></button>
  </div>
}

export default AiAssistant
