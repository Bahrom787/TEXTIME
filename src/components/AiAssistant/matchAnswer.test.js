import { matchTopic } from './matchAnswer'

describe('matchTopic', () => {
  it.each([
    ['Какой минимальный заказ?', 'moq'],
    ['Можно ли сшить 300 худи с моим логотипом?', 'branding'],
    ['Сколько стоит футболка?', 'price'],
    ['Сколько дней шьёте партию?', 'leadtime'],
    ['Какие ткани есть?', 'materials'],
    ['Есть размер XXL?', 'sizes'],
    ['Доставка в Москву есть?', 'delivery'],
    ['Где вы находитесь?', 'contacts'],
    ['Как сделать заказ?', 'process'],
    ['What is the price for hoodies?', 'price'],
    ['Do you ship to Germany?', 'delivery'],
    ['Minimal buyurtma qancha?', 'moq'],
    ['Narxi qancha?', 'price'],
    ['Kumaş seçenekleri neler?', 'materials'],
    ['Ne zaman hazır olur?', 'leadtime'],
    ['最低起订量是多少？', 'moq'],
    ['привет', 'greeting'],
    ['hello, how much is a t-shirt?', 'price'],
    ['Спасибо!', 'thanks'],
    ['Есть сертификат на ткани?', 'certificates'],
    ['Are your fabrics OEKO-TEX?', 'certificates'],
    ['Sertifikat bormi?', 'certificates'],
    ['有认证吗？', 'certificates'],
  ])('%s → %s', (question, topic) => {
    expect(matchTopic(question)).toBe(topic)
  })

  it('finds nothing for an unrelated question', () => {
    expect(matchTopic('какая погода в Ташкенте')).toBeNull()
    expect(matchTopic('This is fine')).toBeNull()
  })
})
