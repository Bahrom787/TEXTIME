import { contacts } from '../../config/contacts'
import { getSiteCopy } from '../../i18n/siteCopy'
import translations from '../../translations'

// Ready answers built from the site's own FAQ and materials, so they work without the AI service.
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

// Answer for a topic found by matchTopic, in the visitor's language.
// links: true adds the manager's Telegram and email under the answer.
export const getTopicAnswer = (language, topic) => {
  const locale = translations[language] || translations.ru
  const assistantCopy = getSiteCopy(language).assistant
  const faq = locale.b2b.faq.items
  const [moq, leadtime, materials, price] = getCannedAnswers(language)
  const answers = {
    moq,
    sample: faq[1]?.answer,
    techpack: faq[2]?.answer,
    branding: locale.b2b.privateLabel.description || faq[3]?.answer,
    leadtime,
    materials,
    sizes: assistantCopy.sizesAnswer,
    delivery: assistantCopy.deliveryAnswer,
    contacts: `${assistantCopy.contactsIntro} ${contacts.phones.join(', ')}. ${locale.footer.address}.`,
    process: `${assistantCopy.processIntro} ${locale.b2b.process.steps.join(' → ')}.`,
    price,
    catalog: assistantCopy.catalogAnswer,
    certificates: assistantCopy.certificatesAnswer,
    greeting: assistantCopy.greeting,
    thanks: assistantCopy.thanks,
  }
  const text = answers[topic]
  if (!text) return { text: assistantCopy.noMatch, links: true }
  return { text, links: ['contacts', 'price', 'certificates'].includes(topic) }
}
