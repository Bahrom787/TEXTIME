import { MessageCircle } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { getCannedAnswers } from './answers'

const copy = {
  ru: {
    title: 'Помощник TEXTIME', online: 'На связи', hello: 'Здравствуйте! Спросите о заказе, сроках, тканях или брендировании, или нажмите готовый вопрос ниже.',
    placeholder: 'Напишите вопрос…', send: 'Отправить',
    quick: ['Минимальный заказ', 'Сроки производства', 'Материалы', 'Рассчитать заказ'],
  },
  en: {
    title: 'TEXTIME Assistant', online: 'Online', hello: 'Hello! Ask about orders, lead times, fabrics or branding, or tap a ready question below.',
    placeholder: 'Ask a question…', send: 'Send',
    quick: ['Minimum order', 'Production time', 'Materials', 'Calculate an order'],
  },
  uz: {
    title: 'TEXTIME yordamchisi', online: 'Onlayn', hello: 'Assalomu alaykum! Buyurtma, muddatlar, matolar yoki brendlash haqida so‘rang yoki quyidagi tayyor savolni bosing.',
    placeholder: 'Savolingizni yozing…', send: 'Yuborish',
    quick: ['Minimal buyurtma', 'Ishlab chiqarish muddati', 'Materiallar', 'Buyurtma hisob-kitobi'],
  },
  zh: {
    title: 'TEXTIME 助手', online: '在线', hello: '您好！您可以咨询订单、生产周期、面料或品牌定制，也可以点击下方的常见问题。',
    placeholder: '请输入问题…', send: '发送',
    quick: ['最低订量', '生产周期', '面料', '计算订单'],
  },
  tr: {
    title: 'TEXTIME Asistanı', online: 'Çevrimiçi', hello: 'Merhaba! Sipariş, üretim süresi, kumaşlar veya markalama hakkında sorun ya da aşağıdaki hazır sorulardan birine dokunun.',
    placeholder: 'Sorunuzu yazın…', send: 'Gönder',
    quick: ['Minimum sipariş', 'Üretim süresi', 'Kumaşlar', 'Sipariş hesaplama'],
  },
}

// eslint-disable-next-line react-refresh/only-export-components
export { getCannedAnswers } from './answers'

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
    <button className="ai-assistant__toggle" type="button" onClick={toggle} onPointerEnter={loadPanel} onFocus={loadPanel} onTouchStart={loadPanel} aria-expanded={isOpen} aria-label={dictionary.title}><MessageCircle size={24} strokeWidth={2.2} aria-hidden="true" /></button>
  </div>
}

export default AiAssistant
