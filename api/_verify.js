// The last check before an AI answer reaches a visitor. Instructions alone do not stop a model
// from inventing a price, so an answer with a detail that is not in the facts is not shown at all;
// the site then gives its ready answer instead. The check is strict on purpose: a refused good
// answer costs little, an invented price costs a customer.
import { facts, factsText } from './_facts.js'

const CURRENCY = /[$€£₽¥₸₺]|\b(?:usd|eur|rub|uzs|cny|rmb|dollars?|euros?|roubles?|rubles?|lira|so['‘’ʻʼ]?m|yuan)\b|доллар|евро(?!п)|рубл|(?:^|[^а-яё])(?:руб|сум(?:ов|а|ы)?|тенге|юан[ьяе]й?)(?![а-яё])|美元|人民币|欧元|元/iu
const CERTIFICATE = /сертифи[кц]|certif|sertifi|认证|证书|oeko|\bgots\b|\bgrs\b|\biso\b|\bbsci\b|\bsedex\b|\bgost\b|гост(?![а-яё])/iu
const LINK = /(?:https?:\/\/|www\.)[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+/giu
const NUMBER = /\d+(?:[.,]\d+)?/g

export const asksAboutCertificates = text => CERTIFICATE.test(text)

const numbers = text => new Set(text.match(NUMBER) || [])

// The only numbers in the facts are the phones and the house number. They are allowed as a whole,
// in any spacing, so that "132" from a phone cannot pass as a number of days.
const ownContacts = [
  ...facts.phones.split(',').map(phone => new RegExp(`\\+?${phone.replace(/\D/g, '').split('').join('[\\s().-]*')}`, 'g')),
  /(?:Дилкаш|Dilkash)[\s-]*2(?!\d)/giu,
]

// Returns the reason why the answer may not be shown, or null.
export function findUnverified(answer, visitorText = '') {
  if (CURRENCY.test(answer)) return 'price'
  if (CERTIFICATE.test(answer)) return 'certificate'
  for (const link of answer.match(LINK) || []) {
    if (!factsText.includes(link.replace(/[.,;:!?»"]+$/, ''))) return 'link'
  }
  // "1." at the start of a line is a list, not a claim. Numbers the visitor wrote may be repeated.
  const own = numbers(visitorText)
  const claims = ownContacts.reduce((text, known) => text.replace(known, ''), answer.replace(/^\s*\d{1,2}[.)]\s/gm, ''))
  for (const number of numbers(claims)) if (!own.has(number)) return 'number'
  return null
}

// The answer is shown as plain text.
export const plainText = text => text
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '$1: $2')
  .replace(/\*\*|__|`+|^#{1,6}\s+/gm, '')
  .replace(/\n{3,}/g, '\n\n')
  .trim()

// Contact details of the visitor are of no use to the model, so they do not leave the server.
export const maskPersonal = text => text
  .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
  .replace(/\+?\d[\d\s().-]{8,}\d/g, '[phone]')
