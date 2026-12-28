// Picks a ready answer for a visitor's question by its words, without any AI service: for the
// exact topics and whenever the AI is not available. Keywords cover all site languages, so a question
// in Russian is understood on the English page too. Answers come from the site's own texts (FAQ, materials, process).

// Lower-case word beginnings. A trailing space means "whole word only".
// Keywords in Chinese are matched anywhere in the text.
export const topics = [
  { id: 'certificates', keywords: [
    'сертифик', 'сертифиц', 'гост ', 'декларация соответ',
    'certif', 'oeko', 'gots ', 'grs ', 'iso ', 'bsci', 'sedex',
    'sertifi', 'sertifik',
    '认证', '证书',
  ] },
  { id: 'moq', keywords: [
    'минимальн', 'минималк', 'мин заказ', 'мин партия', 'от скольки', 'сколько штук', 'наименьш', 'moq',
    'minimum', 'min order', 'smallest order', 'how many pieces',
    'minimal', 'kamida', 'nechta dona', 'eng kam',
    'en az', 'kaç adet', 'kac adet', 'asgari',
    '起订', '最低', '最少',
  ] },
  { id: 'sample', keywords: [
    'образ', 'пробн', 'тестов',
    'sample', 'prototype', 'test piece',
    'namuna',
    'numune',
    '样品', '样衣', '打样',
  ] },
  { id: 'techpack', keywords: [
    'техпак', 'тех пак', 'эскиз', 'фото', 'чертеж', 'лекал',
    'tech pack', 'techpack', 'sketch', 'photo', 'picture', 'drawing',
    'texnik paket', 'eskiz', 'rasm',
    'teknik paket', 'fotoğraf', 'fotograf', 'çizim', 'cizim',
    '技术包', '草图', '照片', '图片',
  ] },
  { id: 'branding', keywords: [
    'логотип', 'лого ', 'бренд', 'вышив', 'вышивк', 'печат', 'принт', 'бирк', 'этикет', 'маркиров', 'упаков', 'нанес', 'private label', 'privat',
    'logo', 'brand', 'embroider', 'print', 'label', 'tag ', 'tags ', 'packag',
    'logotip', 'brend', 'kashta', 'bosma', 'yorliq', 'qadoq', 'markirov',
    'marka', 'nakış', 'nakis', 'baskı', 'baski', 'etiket', 'paketleme', 'ambalaj',
    '标志', '商标', '品牌', '刺绣', '印花', '吊牌', '标签', '包装', '贴牌',
  ] },
  { id: 'leadtime', keywords: [
    'срок', 'сколько времени', 'как долго', 'как быстро', 'когда будет', 'когда готов', 'сколько дней', 'недел',
    'how long', 'lead time', 'production time', 'turnaround', 'deadline', 'how fast', 'how many days', 'weeks',
    'muddat', 'qancha vaqt', 'qachon', 'necha kun',
    'süre', 'ne zaman', 'kaç gün', 'kac gun', 'termin', 'teslim süresi',
    '周期', '多久', '时间', '几天', '交期', '多长',
  ] },
  { id: 'materials', keywords: [
    'ткан', 'материал', 'полотн', 'хлоп', 'трикотаж', 'футер', 'флис', 'кулир', 'пенье', 'плотност', 'gsm', 'состав',
    'fabric', 'material', 'cotton', 'jersey', 'fleece', 'terry', 'rib ', 'interlock', 'density', 'composition',
    'mato', 'paxta', 'trikotaj', 'zichlik',
    'kumaş', 'kumas', 'malzeme', 'pamuk', 'örme', 'gramaj',
    '面料', '布料', '材料', '棉', '克重', '成分',
  ] },
  { id: 'sizes', keywords: [
    'размер', 'рост ', 'xs ', 'xl ', 'xxl ', 'xxxl ',
    'size',
    'o\'lcham', 'olcham', 'razmer',
    'beden', 'ölçü', 'olcu',
    '尺码', '尺寸', '码数',
  ] },
  { id: 'delivery', keywords: [
    'достав', 'отправ', 'отгруз', 'экспорт', 'логист', 'перевоз', 'таможн',
    'deliver', 'ship', 'export', 'logistic', 'customs',
    'yetkaz', 'jo\'nat', 'jonat', 'eksport', 'logistika', 'bojxona',
    'teslimat', 'kargo', 'gönderi', 'gonderi', 'ihracat', 'lojistik', 'gümrük', 'gumruk',
    '配送', '发货', '运输', '出口', '物流', '海关', '送货', '快递',
  ] },
  { id: 'contacts', keywords: [
    'контакт', 'телефон', 'позвон', 'адрес', 'где вы', 'где наход', 'где ваш', 'где фабрик', 'где цех', 'находитесь', 'телеграм', 'telegram', 'whatsapp', 'ватсап', 'почт', 'email', 'e-mail', 'менеджер', 'связат', 'связь', 'офис', 'приехать',
    'contact', 'phone', 'call ', 'address', 'where are you', 'where is your', 'located', 'manager', 'office', 'visit', 'reach you',
    'kontakt', 'telefon', 'manzil', 'qayerda', 'menejer', 'bog\'lan', 'boglan',
    'iletişim', 'iletisim', 'numara', 'adres', 'nerede', 'e-posta', 'eposta', 'yönetici', 'yonetici', 'ofis',
    '联系', '电话', '地址', '在哪', '邮箱', '经理',
  ] },
  { id: 'process', keywords: [
    'как работ', 'этап', 'процесс', 'порядок', 'как заказ', 'сделать заказ', 'оформить заказ', 'заказать', 'с чего начать', 'шаг',
    'process', 'steps', 'how do you work', 'how does it work', 'how to order', 'how can i order', 'place an order', 'where to start', 'stage',
    'jarayon', 'bosqich', 'qanday ishlaysiz', 'qanday buyurtma',
    'süreç', 'surec', 'aşama', 'asama', 'nasıl çalış', 'nasil calis', 'nasıl sipariş', 'nasil siparis',
    '流程', '步骤', '怎么合作', '如何下单', '怎么下单',
  ] },
  { id: 'price', keywords: [
    'цен', 'стоим', 'сколько стоит', 'прайс', 'расчет', 'рассчит', 'посчит', 'смет', 'оплат', 'скидк', 'дешев', 'дорог',
    'price', 'cost', 'how much', 'quote', 'estimate', 'calculat', 'discount', 'cheap', 'pay',
    'narx', 'qancha turadi', 'hisob', 'to\'lov', 'tolov', 'chegirma',
    'fiyat', 'ücret', 'ucret', 'maliyet', 'teklif', 'hesap', 'ödeme', 'odeme', 'indirim',
    '价格', '多少钱', '报价', '费用', '成本', '计算', '便宜',
  ] },
  { id: 'catalog', keywords: [
    'каталог', 'модел', 'ассортимент', 'что шьете', 'что вы шьете', 'какие изделия', 'футболк', 'худи', 'свитшот', 'плать', 'легинс', 'лосин', 'шорт', 'майк', 'костюм', 'брюк',
    'catalog', 'model', 'products', 'range', 'what do you make', 'what do you sew', 't-shirt', 'tshirt', 'hoodie', 'sweatshirt', 'dress', 'legging', 'shorts', 'tank top', 'pants',
    'katalog', 'mahsulot', 'futbolka', 'xudi', 'hudi', 'ko\'ylak', 'shim',
    'ürün', 'urun', 'tişört', 'tisort', 'elbise', 'tayt', 'şort ',
    '目录', '款式', '产品', 't恤', '卫衣', '连衣裙', '短裤', '打底裤',
  ] },
  { id: 'greeting', keywords: [
    'привет', 'здравств', 'добрый', 'доброе', 'салам', 'хай ',
    'hello', 'hi ', 'hey ', 'good morning', 'good afternoon', 'good evening',
    'salom', 'assalom', 'assalomu',
    'merhaba', 'selam', 'günaydın', 'gunaydin',
    '你好', '您好',
  ] },
  { id: 'thanks', keywords: [
    'спасибо', 'благодар', 'спс ',
    'thank', 'thx ',
    'rahmat', 'tashakkur',
    'teşekkür', 'tesekkur', 'sağol', 'sagol',
    '谢谢', '感谢',
  ] },
]

// A question about certificates always gets the exact ready answer, whatever else it mentions.
const firstTopic = 'certificates'
const softTopics = new Set(['greeting', 'thanks'])

export const normalizeQuestion = text => ` ${String(text)
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/[‘’ʻʼ`´]/g, '\'')
  .replace(/[^\p{L}\p{N}'\s-]+/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim()} `

const hasCjk = keyword => /[\u3400-\u9fff]/.test(keyword)

const matches = (haystack, keyword) => (
  hasCjk(keyword) ? haystack.includes(keyword) : haystack.includes(` ${keyword}`)
)

// Returns the id of the best topic, or null when nothing fits.
export const matchTopic = text => {
  const haystack = normalizeQuestion(text)
  const first = topics.find(topic => topic.id === firstTopic)
  if (first.keywords.some(keyword => matches(haystack, keyword))) return first.id
  let best = null
  let bestScore = 0
  for (const topic of topics) {
    if (softTopics.has(topic.id)) continue
    const score = topic.keywords.filter(keyword => matches(haystack, keyword)).length
    if (score > bestScore) {
      best = topic.id
      bestScore = score
    }
  }
  if (best) return best
  for (const topic of topics) {
    if (softTopics.has(topic.id) && topic.keywords.some(keyword => matches(haystack, keyword))) return topic.id
  }
  return null
}
