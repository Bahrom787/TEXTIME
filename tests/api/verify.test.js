// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { findUnverified, maskPersonal, plainText } from '../../api/_verify.js'

describe('answers that may be shown', () => {
  it.each([
    'Минимальная партия зависит от модели и материала, менеджер её подтвердит.',
    'Срок подтверждается после согласования образца.',
    'We sew T-shirts, dresses and leggings. Try asking a manager about hoodies.',
    'Наш адрес: Ташкент, Учтепинский район, улица Дилкаш-2. Телефон: +998 97 750 00 55 или +998911320055.',
    'Напишите нам: https://t.me/BakhriddinB или bakhriddin.r@gmail.com.',
    '1. Заявка\n2. Расчёт\n3. Образец',
    'Есть европейские рубашки? Это уточнит менеджер, как и общую сумму.',
    'Buyurtma muddatini menejer tasdiqlaydi.',
    '最低订量取决于款式和面料，由经理确认。',
  ])('%s', answer => expect(findUnverified(answer)).toBeNull())

  it('may repeat the numbers of the visitor', () => {
    expect(findUnverified('Для 300 худи укажите размеры и цвет.', 'Хочу 300 худи')).toBeNull()
  })
})

describe('invented details are caught', () => {
  it.each([
    ['Худи стоит 12 долларов.', 'price'],
    ['Цена от 45 000 сум за штуку.', 'price'],
    ['It costs $5 per piece.', 'price'],
    ['Narxi 50000 so‘m.', 'price'],
    ['Fiyatı 100 lira.', 'price'],
    ['价格是20元。', 'price'],
    ['Да, у нас есть сертификат.', 'certificate'],
    ['Our fabrics are OEKO-TEX certified.', 'certificate'],
    ['Работаем по ГОСТ.', 'certificate'],
    ['Минимальный заказ — 200 штук.', 'number'],
    ['Сделаем за 14 дней.', 'number'],
    ['French Terry плотностью 340 GSM.', 'number'],
    ['Сделаем за 55 дней.', 'number'],
    ['Партия готова через 132 дня.', 'number'],
    ['Каталог: https://textime-shop.example/catalog', 'link'],
    ['Пишите на sales@textime.example', 'link'],
  ])('%s → %s', (answer, reason) => expect(findUnverified(answer)).toBe(reason))
})

it('turns Markdown into plain text', () => {
  expect(plainText('## Ткани\n**Rib** и `Fleece`\n\n\n\nКонец')).toBe('Ткани\nRib и Fleece\n\nКонец')
})

it('removes contact details of the visitor', () => {
  expect(maskPersonal('Я Али, +998 90 123-45-67, ali@example.com, нужно 300 худи')).toBe('Я Али, [phone], [email], нужно 300 худи')
})
