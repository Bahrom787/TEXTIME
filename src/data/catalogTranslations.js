import { products } from './products'

const catalogCopy = {
  ru: {
    featuredTitle: 'Избранная коллекция',
    featuredSubtitle: 'Лучшие товары из нашего каталога',
    fullCatalog: 'Полный каталог',
    catalogTitle: 'Каталог товаров',
    category: 'Категория:',
    allCategories: 'Все категории',
    productType: 'Тип товара:',
    allTypes: 'Все типы',
    search: 'Поиск:',
    searchPlaceholder: 'Искать товар...',
    found: 'Найдено товаров:',
    notFound: 'Товары не найдены. Попробуйте изменить фильтры.',
    details: 'Подробнее',
    sizes: 'Размеры:',
    color: 'Цвет:',
    colors: 'Расцветки:',
    price: 'Узнать цену',
    quote: 'Рассчитать стоимость партии',
    specs: 'Трикотаж · Плотность под заказ · MOQ уточняется · Доступен Private Label',
    close: 'Закрыть',
    colorLabel: index => `Цвет ${index + 1}`,
    fallbackProduct: id => `Товар ${id}`,
  },
  en: {
    featuredTitle: 'Featured Collection',
    featuredSubtitle: 'Selected products from our catalog',
    fullCatalog: 'Full catalog',
    catalogTitle: 'Product Catalog',
    category: 'Category:',
    allCategories: 'All categories',
    productType: 'Product type:',
    allTypes: 'All types',
    search: 'Search:',
    searchPlaceholder: 'Search product...',
    found: 'Products found:',
    notFound: 'No products found. Try changing the filters.',
    details: 'Details',
    sizes: 'Sizes:',
    color: 'Color:',
    colors: 'Colorways:',
    price: 'Check price',
    quote: 'Calculate batch cost',
    specs: 'Knitwear · Custom GSM · MOQ to confirm · Private Label available',
    close: 'Close',
    colorLabel: index => `Color ${index + 1}`,
    fallbackProduct: id => `Product ${id}`,
  },
  uz: {
    featuredTitle: 'Tanlangan kolleksiya',
    featuredSubtitle: 'Katalogimizdagi eng yaxshi mahsulotlar',
    fullCatalog: 'To‘liq katalog',
    catalogTitle: 'Mahsulotlar katalogi',
    category: 'Kategoriya:',
    allCategories: 'Barcha kategoriyalar',
    productType: 'Mahsulot turi:',
    allTypes: 'Barcha turlar',
    search: 'Qidiruv:',
    searchPlaceholder: 'Mahsulot qidirish...',
    found: 'Topilgan mahsulotlar:',
    notFound: 'Mahsulotlar topilmadi. Filtrlarni o‘zgartirib ko‘ring.',
    details: 'Batafsil',
    sizes: 'O‘lchamlar:',
    color: 'Rang:',
    colors: 'Ranglar:',
    price: 'Narxni bilish',
    quote: 'Partiya narxini hisoblash',
    specs: 'Trikotaj · Zichlik buyurtmaga mos · MOQ aniqlanadi · Private Label mavjud',
    close: 'Yopish',
    colorLabel: index => `Rang ${index + 1}`,
    fallbackProduct: id => `Mahsulot ${id}`,
  },
  zh: {
    featuredTitle: '精选系列',
    featuredSubtitle: '来自我们目录的精选产品',
    fullCatalog: '完整目录',
    catalogTitle: '产品目录',
    category: '类别：',
    allCategories: '所有类别',
    productType: '产品类型：',
    allTypes: '所有类型',
    search: '搜索：',
    searchPlaceholder: '搜索产品...',
    found: '找到产品：',
    notFound: '未找到产品。请尝试更改筛选条件。',
    details: '详情',
    sizes: '尺码：',
    color: '颜色：',
    colors: '配色：',
    price: '询问价格',
    quote: '计算批量成本',
    specs: '针织 · 可定制克重 · MOQ 待确认 · 支持 Private Label',
    close: '关闭',
    colorLabel: index => `颜色 ${index + 1}`,
    fallbackProduct: id => `产品 ${id}`,
  },
  tr: {
    featuredTitle: 'Öne Çıkan Koleksiyon',
    featuredSubtitle: 'Kataloğumuzdan seçilen ürünler',
    fullCatalog: 'Tam katalog',
    catalogTitle: 'Ürün Kataloğu',
    category: 'Kategori:',
    allCategories: 'Tüm kategoriler',
    productType: 'Ürün tipi:',
    allTypes: 'Tüm tipler',
    search: 'Arama:',
    searchPlaceholder: 'Ürün ara...',
    found: 'Bulunan ürün:',
    notFound: 'Ürün bulunamadı. Filtreleri değiştirmeyi deneyin.',
    details: 'Detaylar',
    sizes: 'Bedenler:',
    color: 'Renk:',
    colors: 'Renk seçenekleri:',
    price: 'Fiyat sor',
    quote: 'Parti maliyetini hesapla',
    specs: 'Triko · Özel gramaj · MOQ onaylanır · Private Label mevcut',
    close: 'Kapat',
    colorLabel: index => `Renk ${index + 1}`,
    fallbackProduct: id => `Ürün ${id}`,
  },
}

const typeTranslations = {
  'Футболки': { en: 'T-shirts', uz: 'Futbolkalar', zh: 'T恤', tr: 'Tişörtler' },
  'Платья': { en: 'Dresses', uz: 'Ko‘ylaklar', zh: '连衣裙', tr: 'Elbiseler' },
  'Платье': { en: 'Dress', uz: 'Ko‘ylak', zh: '连衣裙', tr: 'Elbise' },
  'Трусы': { en: 'Underwear', uz: 'Ichki kiyim', zh: '内衣', tr: 'İç giyim' },
  'Велосипедки': { en: 'Biker shorts', uz: 'Veloshortilar', zh: '骑行短裤', tr: 'Bisiklet şortu' },
  'Легинсы': { en: 'Leggings', uz: 'Legginslar', zh: '打底裤', tr: 'Taytlar' },
  'Лосины': { en: 'Leggings', uz: 'Legginslar', zh: '打底裤', tr: 'Taytlar' },
  'Майка': { en: 'Tank top', uz: 'Mayka', zh: '背心', tr: 'Atlet' },
  'Майки': { en: 'Tank tops', uz: 'Maykalar', zh: '背心', tr: 'Atletler' },
  'Лонгслив': { en: 'Long sleeve', uz: 'Longsliv', zh: '长袖上衣', tr: 'Uzun kollu' },
  'Шорты': { en: 'Shorts', uz: 'Shortilar', zh: '短裤', tr: 'Şortlar' },
  'Футболка': { en: 'T-shirt', uz: 'Futbolka', zh: 'T恤', tr: 'Tişört' },
  'Юбки': { en: 'Skirts', uz: 'Yubkalar', zh: '半身裙', tr: 'Etekler' },
  'Комплект': { en: 'Set', uz: 'Komplekt', zh: '套装', tr: 'Takım' },
  'Комбинезон': { en: 'Jumpsuit', uz: 'Kombinezon', zh: '连体衣', tr: 'Tulum' },
  'Комбинезоны': { en: 'Jumpsuits', uz: 'Kombinezonlar', zh: '连体衣', tr: 'Tulumlar' },
}

const genderTranslations = {
  'Женские': { en: 'Women', uz: 'Ayollar', zh: '女装', tr: 'Kadın' },
  'Мужские': { en: 'Men', uz: 'Erkaklar', zh: '男装', tr: 'Erkek' },
  'Детские': { en: 'Kids', uz: 'Bolalar', zh: '童装', tr: 'Çocuk' },
  'Женские/Мужские': { en: 'Women / Men', uz: 'Ayollar / Erkaklar', zh: '女装 / 男装', tr: 'Kadın / Erkek' },
}

const productTranslationsByName = {
  'Трикотажное платье': { en: 'Knitted dress', uz: 'Trikotaj ko‘ylak', zh: '针织连衣裙', tr: 'Triko elbise' },
  'Короткие легинсы': { en: 'Short leggings', uz: 'Qisqa legginslar', zh: '短款打底裤', tr: 'Kısa tayt' },
  'Повседневные шорты': { en: 'Casual shorts', uz: 'Kundalik shortilar', zh: '日常短裤', tr: 'Günlük şort' },
  'Майка с подплечниками': { en: 'Padded shoulder top', uz: 'Yelkali mayka', zh: '垫肩背心', tr: 'Vatkalı üst' },
  'Базовые легинсы': { en: 'Basic leggings', uz: 'Bazaviy legginslar', zh: '基础打底裤', tr: 'Basic tayt' },
  'Трикотажное платье-миди': { en: 'Midi knitted dress', uz: 'Midi trikotaj ko‘ylak', zh: '针织中长连衣裙', tr: 'Midi triko elbise' },
  'Базовый лонгслив': { en: 'Basic long sleeve', uz: 'Bazaviy longsliv', zh: '基础长袖上衣', tr: 'Basic uzun kollu' },
  'Платье макси с драпировкой': { en: 'Draped maxi dress', uz: 'Drapirovkali maksi ko‘ylak', zh: '垂褶长款连衣裙', tr: 'Drapeli maksi elbise' },
  'Классическая футболка': { en: 'Classic T-shirt', uz: 'Klassik futbolka', zh: '经典 T 恤', tr: 'Klasik tişört' },
  'Боксеры': { en: 'Boxers', uz: 'Bokserlar', zh: '平角内裤', tr: 'Boxer' },
  'Поло': { en: 'Polo', uz: 'Polo', zh: 'Polo 衫', tr: 'Polo' },
  'Футболки': { en: 'T-shirts', uz: 'Futbolkalar', zh: 'T 恤', tr: 'Tişörtler' },
  'Футболки с принтом': { en: 'Printed T-shirts', uz: 'Printli futbolkalar', zh: '印花 T 恤', tr: 'Baskılı tişörtler' },
  'Детские шорты': { en: 'Kids shorts', uz: 'Bolalar shortilari', zh: '儿童短裤', tr: 'Çocuk şortu' },
  'Детская футболка': { en: 'Kids T-shirt', uz: 'Bolalar futbolkasi', zh: '儿童 T 恤', tr: 'Çocuk tişörtü' },
  'Детское платье': { en: 'Kids dress', uz: 'Bolalar ko‘ylagi', zh: '儿童连衣裙', tr: 'Çocuk elbisesi' },
  'Детские лосины': { en: 'Kids leggings', uz: 'Bolalar legginslari', zh: '儿童打底裤', tr: 'Çocuk taytı' },
  'Футболка-рингер': { en: 'Ringer T-shirt', uz: 'Ringer futbolka', zh: '撞色领 T 恤', tr: 'Ringer tişört' },
  'Женские шорты': { en: 'Women’s shorts', uz: 'Ayollar shortilari', zh: '女士短裤', tr: 'Kadın şortu' },
  'Женская майка': { en: 'Women’s tank top', uz: 'Ayollar maykasi', zh: '女士背心', tr: 'Kadın atleti' },
  'Женские майки': { en: 'Women’s tank tops', uz: 'Ayollar maykalari', zh: '女士背心', tr: 'Kadın atletleri' },
  'Детский комплект': { en: 'Kids set', uz: 'Bolalar komplekti', zh: '儿童套装', tr: 'Çocuk takımı' },
}

const productNameTranslations = Object.fromEntries(
  products.map(product => [product.id, { ru: product.name, ...productTranslationsByName[product.name] }]),
)

export const getCatalogCopy = language => catalogCopy[language] || catalogCopy.ru

export const translateType = (type, language) => {
  if (language === 'ru') return type
  return typeTranslations[type]?.[language] || type
}

export const translateGender = (gender, language) => {
  if (language === 'ru') return gender
  return genderTranslations[gender]?.[language] || gender
}

export const translateProductName = (product, language) => {
  const translatedName = productNameTranslations[product.id]?.[language]
  if (translatedName) return translatedName

  if (language === 'ru') return product.name
  return getCatalogCopy(language).fallbackProduct(product.id)
}
