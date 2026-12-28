import { describe, expect, it } from 'vitest'
import { facts, factsText } from '../../api/_facts.js'
import { contacts } from '../../src/config/contacts'
import { catalogProducts } from '../../src/data/productGroups'
import { productSpecs } from '../../src/data/productSpecs'
import { getSiteCopy } from '../../src/i18n/siteCopy'
import translations from '../../src/translations'

// The AI must know exactly what the site says: when a text changes here, change api/_facts.js too.
describe('facts for the AI', () => {
  it('are the texts published on the site', () => {
    const { about, b2b, footer } = translations.ru
    const assistant = getSiteCopy('ru').assistant
    expect(facts).toEqual({
      company: about.description,
      minimumOrder: b2b.faq.items[0].answer,
      sample: b2b.faq.items[1].answer,
      sources: b2b.faq.items[2].answer,
      branding: b2b.faq.items[3].answer,
      leadTime: b2b.faq.items[4].answer,
      materials: b2b.materials.items.map(item => `${item.title}: ${item.text}`).join('; '),
      process: b2b.process.steps.join(' → '),
      catalogTypes: [...new Set(catalogProducts.flatMap(p => p.typeOptions))].sort((a, b) => a.localeCompare(b, 'ru')).join(', '),
      sizes: assistant.sizesAnswer,
      delivery: assistant.deliveryAnswer,
      quote: assistant.quoteAnswer,
      address: footer.address,
      phones: contacts.phones.join(', '),
      telegram: contacts.telegram,
      email: contacts.email,
    })
  })

  it('hold no prices, and confirmed specifications are not forgotten', () => {
    expect(factsText).not.toMatch(/\b(500|350|300)\b|₽|\$|сум/)
    // When the firm confirms densities or minimum batches, add them to the facts and update this line.
    expect(Object.keys(productSpecs)).toHaveLength(0)
  })
})
