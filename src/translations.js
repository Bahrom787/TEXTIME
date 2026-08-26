const translations = {
  ru: {
    nav: {
      about: 'О компании',
      collection: 'Коллекция',
      contact: 'Контакты',
      theme: 'Тема',
      language: 'Язык',
      light: 'Светлая',
      dark: 'Тёмная'
    },
    hero: {
      eyebrow: 'TEXTIME — оптовое производство одежды',
      title: 'Производство одежды оптом под вашим брендом',
      description: 'Шьём партии для брендов, магазинов и оптовых заказчиков — от образца до контроля качества и отправки.',
      benefits: 'Собственное производство · Оптовые партии · Private Label · Контроль качества',
      quoteBtn: 'Рассчитать стоимость партии',
      primaryBtn: 'Посмотреть коллекцию',
      ghostBtn: 'Заказать образец'
    },
    about: {
      sectionLabel: 'О компании',
      title: 'TEXTIME — надежное производство одежды под ваш бренд',
      description: 'Мы шьем одежду для оптовых покупателей, магазинов и локальных брендов. Берем в работу партии разных объемов, подбираем ткани под бюджет и следим за качеством на каждом этапе производства.',
      items: [
        {
          title: 'Оптовое производство',
          text: 'Шьем партии одежды для магазинов, брендов и предпринимателей.'
        },
        {
          title: 'Модели под ваш заказ',
          text: 'Можем работать по вашим образцам или помочь подобрать подходящие модели из нашей базы.'
        },
        {
          title: 'Материалы под бюджет',
          text: 'Подбираем ткани и фурнитуру для эконом и среднего сегмента без лишнего удорожания.'
        },
        {
          title: 'Контроль качества',
          text: 'Проверяем посадку, швы и общий вид изделий перед передачей заказа.'
        },
        {
          title: 'Гибкие партии',
          text: 'Обсуждаем объем, сроки и комплектацию заказа под ваши задачи.'
        },
        {
          title: 'Поддержка на каждом этапе',
          text: 'Помогаем с выбором модели, расчетом партии и запуском пошива.'
        }
      ]
    },
    b2b: {
      materials: {
        sectionLabel: 'Материалы',
        title: 'Подберём ткань под изделие и бюджет',
        items: [
          { title: 'Cotton Jersey', text: 'Хлопковый трикотаж для футболок и лёгких изделий' },
          { title: 'French Terry', text: 'Петельчатый трикотаж для свитшотов и худи' },
          { title: 'Fleece', text: 'Тёплый материал для худи и спортивных костюмов' },
          { title: 'Rib', text: 'Эластичный трикотаж для манжет, горловин и топов' },
          { title: 'Interlock', text: 'Плотное гладкое полотно для базовой и детской одежды' },
        ],
      },
      process: {
        sectionLabel: 'Прозрачный процесс',
        title: 'Как мы работаем',
        steps: ['Заявка', 'Расчёт', 'Создание образца', 'Согласование', 'Производство партии', 'Контроль качества и отправка'],
      },
      privateLabel: {
        sectionLabel: 'Private Label',
        title: 'Ваш бренд — наше производство',
        description: 'Нанесём логотип, выполним вышивку или печать, добавим собственные бирки, маркировку и упаковку.',
        button: 'Получить расчёт',
      },
      faq: {
        sectionLabel: 'FAQ',
        title: 'Частые вопросы',
        items: [
          { question: 'Какой минимальный заказ?', answer: 'Минимальная партия зависит от модели и материала. Укажите изделие и количество — менеджер подтвердит MOQ.' },
          { question: 'Можно изготовить тестовый образец?', answer: 'Да, образец создаётся и согласовывается до запуска основной партии.' },
          { question: 'Вы работаете по фотографии или техпаку?', answer: 'Да. Для точного расчёта лучше приложить техпак, эскиз или фотографию образца.' },
          { question: 'Какие виды брендирования доступны?', answer: 'Вышивка, печать, собственные бирки, маркировка и индивидуальная упаковка.' },
          { question: 'Как определяется срок производства?', answer: 'Срок зависит от модели, ткани, объёма и брендирования и подтверждается после согласования образца.' },
        ],
      },
      quote: {
        sectionLabel: 'Заявка',
        title: 'Рассчитать стоимость партии',
        description: 'Заполните основные параметры. Менеджер уточнит детали и подготовит расчёт.',
        subject: 'Расчёт партии TEXTIME',
        submit: 'Отправить заявку',
        fields: {
          model: 'Модель',
          quantity: 'Количество',
          sizes: 'Размеры',
          color: 'Цвет',
          material: 'Материал / плотность',
          materialName: 'Материал',
          branding: 'Брендирование',
          delivery: 'Страна доставки',
          deliveryName: 'Доставка',
          client: 'Имя и компания',
          contact: 'Телефон или email',
          comment: 'Комментарий',
        },
        placeholders: {
          sizes: 'XS–XXL',
          material: 'Например, French Terry 340 GSM',
        },
        brandingOptions: ['Не требуется', 'Вышивка', 'Печать', 'Бирки и упаковка', 'Нужна консультация'],
      },
    },
    works: {
      sectionLabel: 'Коллекция',
      title: 'Выберите стиль, который отражает вас',
      cards: [
        {
          title: 'Luxury Collection',
          text: 'Изысканные ткани и идеальная посадка для вечерних нарядов и свадебных образов.'
        },
        {
          title: 'Urban Decor',
          text: 'Современные силуэты для городской одежды и streetwear-проектов.'
        },
        {
          title: 'Soft Living',
          text: 'Уютные материалы для casual-коллекций, трикотажа и повседневных образов.'
        },
        {
          title: 'Silk & Shine',
          text: 'Лёгкие шелка для платьев, блузок и вечерних костюмов.'
        },
        {
          title: 'Eco Textiles',
          text: 'Экологичные ткани и натуральные оттенки для устойчивых коллекций.'
        },
        {
          title: 'Statement Prints',
          text: 'Яркие принты, превращающие одежду в запоминающийся арт-образ.'
        }
      ],
      button: 'Заказать образец'
    },
    footer: {
      title: 'Свяжитесь с TEXTIME',
      description: 'Мы помогаем создать одежду на заказ: от разработки модели до готового гардероба. От образцов до серийного производства.',
      email: 'bakhriddin.r@gmail.com',
      phones: ['+998 97 750 00 55', '+998 91 132 00 55'],
      address: 'г. Ташкент, Учтепинский район, улица Дилкаш-2',
      copyright: '© 2026 TEXTIME — Вдохновляем одежду.'
    }
  },
  en: {
    nav: {
      about: 'About',
      collection: 'Collection',
      contact: 'Contact',
      theme: 'Theme',
      language: 'Language',
      light: 'Light',
      dark: 'Dark'
    },
    hero: {
      eyebrow: 'TEXTIME — wholesale clothing production',
      title: 'Wholesale clothing production under your brand',
      description: 'We sew batches for brands, stores, and wholesale buyers — from sample to quality control and shipping.',
      benefits: 'Own production · Wholesale batches · Private Label · Quality control',
      quoteBtn: 'Calculate batch cost',
      primaryBtn: 'View Collection',
      ghostBtn: 'Request Sample'
    },
    about: {
      sectionLabel: 'About',
      title: 'TEXTIME — reliable clothing production for your brand',
      description: 'We sew clothing for wholesale buyers, stores, and local brands. We handle batches of different sizes, select fabrics for your budget, and monitor quality at every production stage.',
      items: [
        {
          title: 'Wholesale Production',
          text: 'We sew clothing batches for stores, brands, and entrepreneurs.'
        },
        {
          title: 'Models for Your Order',
          text: 'We can work from your samples or help choose suitable models from our base.'
        },
        {
          title: 'Materials for Your Budget',
          text: 'We select fabrics and accessories for economy and mid-range segments without unnecessary cost.'
        },
        {
          title: 'Quality Control',
          text: 'We check fit, seams, and the overall look of items before handing over the order.'
        },
        {
          title: 'Flexible Batches',
          text: 'We discuss volume, deadlines, and order contents around your needs.'
        },
        {
          title: 'Support at Every Step',
          text: 'We help choose models, calculate batches, and start sewing production.'
        }
      ]
    },
    b2b: {
      materials: {
        sectionLabel: 'Materials',
        title: 'We choose fabric for the product and budget',
        items: [
          { title: 'Cotton Jersey', text: 'Cotton knit for T-shirts and lightweight garments' },
          { title: 'French Terry', text: 'Loopback knit for sweatshirts and hoodies' },
          { title: 'Fleece', text: 'Warm fabric for hoodies and sportswear sets' },
          { title: 'Rib', text: 'Stretch knit for cuffs, necklines, and tops' },
          { title: 'Interlock', text: 'Dense smooth knit for basics and kidswear' },
        ],
      },
      process: {
        sectionLabel: 'Clear process',
        title: 'How we work',
        steps: ['Request', 'Estimate', 'Sample making', 'Approval', 'Batch production', 'Quality control and shipping'],
      },
      privateLabel: {
        sectionLabel: 'Private Label',
        title: 'Your brand, our production',
        description: 'We add logos, embroidery or print, custom labels, marking, and packaging.',
        button: 'Get an estimate',
      },
      faq: {
        sectionLabel: 'FAQ',
        title: 'Frequently asked questions',
        items: [
          { question: 'What is the minimum order?', answer: 'The minimum batch depends on the model and fabric. Send the product and quantity, and a manager will confirm the MOQ.' },
          { question: 'Can you make a test sample?', answer: 'Yes, the sample is made and approved before the main batch starts.' },
          { question: 'Can you work from a photo or tech pack?', answer: 'Yes. For an accurate estimate, it is better to attach a tech pack, sketch, or sample photo.' },
          { question: 'What branding options are available?', answer: 'Embroidery, print, custom labels, marking, and individual packaging.' },
          { question: 'How is production time calculated?', answer: 'Timing depends on the model, fabric, volume, and branding, and is confirmed after sample approval.' },
        ],
      },
      quote: {
        sectionLabel: 'Request',
        title: 'Calculate batch cost',
        description: 'Fill in the basic parameters. A manager will clarify details and prepare an estimate.',
        subject: 'TEXTIME batch estimate',
        submit: 'Send request',
        fields: {
          model: 'Model',
          quantity: 'Quantity',
          sizes: 'Sizes',
          color: 'Color',
          material: 'Material / GSM',
          materialName: 'Material',
          branding: 'Branding',
          delivery: 'Delivery country',
          deliveryName: 'Delivery',
          client: 'Name and company',
          contact: 'Phone or email',
          comment: 'Comment',
        },
        placeholders: {
          sizes: 'XS–XXL',
          material: 'For example, French Terry 340 GSM',
        },
        brandingOptions: ['Not required', 'Embroidery', 'Print', 'Labels and packaging', 'Need consultation'],
      },
    },
    works: {
      sectionLabel: 'Collection',
      title: 'Choose a look that reflects your style',
      cards: [
        {
          title: 'Luxury Collection',
          text: 'Elegant fabrics with flawless drape for eveningwear and bespoke gowns.'
        },
        {
          title: 'Urban Decor',
          text: 'Modern city-ready apparel and streetwear with bold personality.'
        },
        {
          title: 'Soft Living',
          text: 'Comfortable materials for casual wear, knitwear, and everyday outfits.'
        },
        {
          title: 'Silk & Shine',
          text: 'Lightweight silks for dresses, blouses, and special occasions.'
        },
        {
          title: 'Eco Textiles',
          text: 'Sustainable fibers and natural hues for eco-conscious collections.'
        },
        {
          title: 'Statement Prints',
          text: 'Eye-catching prints that make your garments artful.'
        }
      ],
      button: 'Request Sample'
    },
    footer: {
      title: 'Contact TEXTIME',
      description: 'We help create made-to-order fashion: from fabric selection to production. From samples to launch.',
      email: 'bakhriddin.r@gmail.com',
      phones: ['+998 97 750 00 55', '+998 91 132 00 55'],
      address: 'Tashkent, Uchtepa district, Dilkash-2 street',
      copyright: '© 2026 TEXTIME — Inspired by clothing.'
    }
  },
  uz: {
    nav: {
      about: 'Kompaniya',
      collection: 'Kolleksiya',
      contact: 'Aloqa',
      theme: 'Mavzu',
      language: 'Til',
      light: 'Yorug',
      dark: 'Qorong‘u'
    },
    hero: {
      eyebrow: 'TEXTIME — kiyimlarni ulgurji ishlab chiqarish',
      title: 'Brendingiz uchun ulgurji kiyim ishlab chiqarish',
      description: 'Brendlar, do‘konlar va ulgurji buyurtmachilar uchun partiyalar tikamiz — namunadan sifat nazorati va jo‘natishgacha.',
      benefits: 'O‘z ishlab chiqarishimiz · Ulgurji partiyalar · Private Label · Sifat nazorati',
      quoteBtn: 'Partiya narxini hisoblash',
      primaryBtn: 'Kolleksiyani ko‘rish',
      ghostBtn: 'Namuna so‘rash'
    },
    about: {
      sectionLabel: 'Kompaniya haqida',
      title: 'TEXTIME — brendingiz uchun ishonchli kiyim ishlab chiqarish',
      description: 'Biz ulgurji xaridorlar, do‘konlar va lokal brendlar uchun kiyim tikamiz. Turli hajmdagi partiyalarni qabul qilamiz, budjetga mos matolar tanlaymiz va ishlab chiqarishning har bosqichida sifatni nazorat qilamiz.',
      items: [
        {
          title: 'Ulgurji ishlab chiqarish',
          text: 'Do‘konlar, brendlar va tadbirkorlar uchun kiyim partiyalarini tikamiz.'
        },
        {
          title: 'Buyurtmangizga mos modellar',
          text: 'Sizning namunalaringiz bo‘yicha ishlaymiz yoki bazamizdan mos modellarni tanlashga yordam beramiz.'
        },
        {
          title: 'Budjetga mos materiallar',
          text: 'Ekonom va o‘rta segment uchun mato va furniturani ortiqcha xarajatsiz tanlaymiz.'
        },
        {
          title: 'Sifat nazorati',
          text: 'Buyurtmani topshirishdan oldin o‘tirishi, choklari va umumiy ko‘rinishini tekshiramiz.'
        },
        {
          title: 'Moslashuvchan partiyalar',
          text: 'Hajm, muddat va buyurtma tarkibini vazifangizga qarab kelishamiz.'
        },
        {
          title: 'Har bosqichda yordam',
          text: 'Model tanlash, partiyani hisoblash va tikuv ishlab chiqarishini boshlashda yordam beramiz.'
        }
      ]
    },
    b2b: {
      materials: {
        sectionLabel: 'Materiallar',
        title: 'Mahsulot va budjetga mos matoni tanlaymiz',
        items: [
          { title: 'Cotton Jersey', text: 'Futbolka va yengil mahsulotlar uchun paxtali trikotaj' },
          { title: 'French Terry', text: 'Svitshot va hudilar uchun petlyali trikotaj' },
          { title: 'Fleece', text: 'Hudi va sport kostyumlari uchun issiq material' },
          { title: 'Rib', text: 'Manjet, yoqa va toplar uchun elastik trikotaj' },
          { title: 'Interlock', text: 'Bazaviy va bolalar kiyimi uchun zich silliq mato' },
        ],
      },
      process: {
        sectionLabel: 'Shaffof jarayon',
        title: 'Qanday ishlaymiz',
        steps: ['Ariza', 'Hisob-kitob', 'Namuna tayyorlash', 'Kelishuv', 'Partiya ishlab chiqarish', 'Sifat nazorati va jo‘natish'],
      },
      privateLabel: {
        sectionLabel: 'Private Label',
        title: 'Sizning brendingiz — bizning ishlab chiqarish',
        description: 'Logotip, kashta yoki bosma qo‘shamiz, o‘z yorliqlaringiz, markirovka va qadoqlashni tayyorlaymiz.',
        button: 'Hisob-kitob olish',
      },
      faq: {
        sectionLabel: 'FAQ',
        title: 'Ko‘p so‘raladigan savollar',
        items: [
          { question: 'Minimal buyurtma qancha?', answer: 'Minimal partiya model va materialga bog‘liq. Mahsulot va miqdorni yuboring — menejer MOQni tasdiqlaydi.' },
          { question: 'Test namunasi tayyorlash mumkinmi?', answer: 'Ha, asosiy partiyadan oldin namuna tayyorlanadi va kelishiladi.' },
          { question: 'Foto yoki texnik paket bo‘yicha ishlaysizmi?', answer: 'Ha. Aniq hisob-kitob uchun texnik paket, eskiz yoki namuna fotosuratini yuborish yaxshi.' },
          { question: 'Qanday brending turlari bor?', answer: 'Kashta, bosma, o‘z yorliqlari, markirovka va individual qadoqlash.' },
          { question: 'Ishlab chiqarish muddati qanday aniqlanadi?', answer: 'Muddat model, mato, hajm va brendingga bog‘liq, namuna kelishilgandan keyin tasdiqlanadi.' },
        ],
      },
      quote: {
        sectionLabel: 'Ariza',
        title: 'Partiya narxini hisoblash',
        description: 'Asosiy parametrlarni to‘ldiring. Menejer tafsilotlarni aniqlab, hisob-kitob tayyorlaydi.',
        subject: 'TEXTIME partiya hisob-kitobi',
        submit: 'Ariza yuborish',
        fields: {
          model: 'Model',
          quantity: 'Miqdor',
          sizes: 'O‘lchamlar',
          color: 'Rang',
          material: 'Material / zichlik',
          materialName: 'Material',
          branding: 'Brending',
          delivery: 'Yetkazib berish mamlakati',
          deliveryName: 'Yetkazib berish',
          client: 'Ism va kompaniya',
          contact: 'Telefon yoki email',
          comment: 'Izoh',
        },
        placeholders: {
          sizes: 'XS–XXL',
          material: 'Masalan, French Terry 340 GSM',
        },
        brandingOptions: ['Kerak emas', 'Kashta', 'Bosma', 'Yorliq va qadoqlash', 'Maslahat kerak'],
      },
    },
    works: {
      sectionLabel: 'Kolleksiya',
      title: 'Kayfiyatni belgilaydigan uslubni tanlang',
      cards: [
        {
          title: 'Luxury Collection',
          text: 'Kecha liboslari va to‘y ko‘ylaklari uchun nafis matolar va mukammal o‘lcham.'
        },
        {
          title: 'Urban Decor',
          text: 'Shahar uslubidagi kiyimlar va ko‘cha modasi uchun zamonaviy variantlar.'
        },
        {
          title: 'Soft Living',
          text: 'Kundalik kiyimlar, trikotajlar va qulay liboslar uchun iliq materiallar.'
        },
        {
          title: 'Silk & Shine',
          text: 'Kiyimlar va maxsus tadbirlar uchun yengil ipaklar.'
        },
        {
          title: 'Eco Textiles',
          text: 'Barqaror kollektsiyalar uchun ekologik toza tolalar va tabiiy ranglar.'
        },
        {
          title: 'Statement Prints',
          text: 'Kiyimni san’at asariga aylantiruvchi yorqin nashrlar.'
        }
      ],
      button: 'Namuna so‘rash'
    },
    footer: {
      title: 'TEXTIME bilan bog‘laning',
      description: 'Biz buyurtma kiyim yaratishda yordam beramiz: modeldan tortib tayyor mahsulotgacha. Namunalardan ishlab chiqarishgacha.',
      email: 'bakhriddin.r@gmail.com',
      phones: ['+998 97 750 00 55', '+998 91 132 00 55'],
      address: 'Toshkent, Uch­tepa tumani, Dilkash-2 ko‘chasi',
      copyright: '© 2026 TEXTIME — To‘qimachilikdan ilhomlangan.'
    }
  },
  zh: {
    nav: {
      about: '关于',
      collection: '系列',
      contact: '联系',
      theme: '主题',
      language: '语言',
      light: '浅色',
      dark: '深色'
    },
    hero: {
      eyebrow: 'TEXTIME — 批量服装生产',
      title: '为您的品牌批量生产服装',
      description: '我们为品牌、商店和批发客户缝制批量服装，从样品到质量控制和发货全程支持。',
      benefits: '自有生产 · 批量订单 · Private Label · 质量控制',
      quoteBtn: '计算批量成本',
      primaryBtn: '查看系列',
      ghostBtn: '申请样品'
    },
    about: {
      sectionLabel: '关于我们',
      title: 'TEXTIME — 为您的品牌提供可靠服装生产',
      description: '我们为批发买家、商店和本地品牌缝制服装。承接不同规模的批量订单，根据预算选择面料，并在每个生产阶段控制质量。',
      items: [
        {
          title: '批量生产',
          text: '为商店、品牌和创业者生产批量服装。'
        },
        {
          title: '按订单选择款式',
          text: '可按您的样品生产，也可从我们的款式库中协助选择合适款式。'
        },
        {
          title: '按预算选择材料',
          text: '为经济型和中端市场选择面料与辅料，避免不必要的成本。'
        },
        {
          title: '质量控制',
          text: '交付前检查版型、缝线和产品整体外观。'
        },
        {
          title: '灵活批量',
          text: '根据您的需求讨论数量、交期和订单配置。'
        },
        {
          title: '全流程支持',
          text: '协助选择款式、计算批量并启动缝制生产。'
        }
      ]
    },
    b2b: {
      materials: {
        sectionLabel: '面料',
        title: '按产品和预算选择面料',
        items: [
          { title: 'Cotton Jersey', text: '适合 T 恤和轻薄服装的棉针织面料' },
          { title: 'French Terry', text: '适合卫衣和连帽衫的毛圈针织面料' },
          { title: 'Fleece', text: '适合连帽衫和运动套装的保暖面料' },
          { title: 'Rib', text: '适合袖口、领口和上衣的弹力针织面料' },
          { title: 'Interlock', text: '适合基础款和童装的厚实平滑针织面料' },
        ],
      },
      process: {
        sectionLabel: '清晰流程',
        title: '我们的工作方式',
        steps: ['提交需求', '核算报价', '制作样品', '确认样品', '批量生产', '质量控制与发货'],
      },
      privateLabel: {
        sectionLabel: 'Private Label',
        title: '您的品牌，我们生产',
        description: '可添加 logo、刺绣或印花，并提供定制吊牌、标识和包装。',
        button: '获取报价',
      },
      faq: {
        sectionLabel: 'FAQ',
        title: '常见问题',
        items: [
          { question: '最低起订量是多少？', answer: '最低批量取决于款式和面料。请发送产品和数量，经理会确认 MOQ。' },
          { question: '可以制作测试样品吗？', answer: '可以，样品会在主批量生产前制作并确认。' },
          { question: '可以按照片或技术包生产吗？', answer: '可以。为了准确核算，最好提供技术包、草图或样品照片。' },
          { question: '有哪些品牌定制方式？', answer: '刺绣、印花、定制吊牌、标识和独立包装。' },
          { question: '生产周期如何确定？', answer: '周期取决于款式、面料、数量和品牌定制，并在样品确认后确定。' },
        ],
      },
      quote: {
        sectionLabel: '需求',
        title: '计算批量成本',
        description: '填写基础参数，经理会确认细节并准备报价。',
        subject: 'TEXTIME 批量报价',
        submit: '发送需求',
        fields: {
          model: '款式',
          quantity: '数量',
          sizes: '尺码',
          color: '颜色',
          material: '面料 / 克重',
          materialName: '面料',
          branding: '品牌定制',
          delivery: '配送国家',
          deliveryName: '配送',
          client: '姓名和公司',
          contact: '电话或 email',
          comment: '备注',
        },
        placeholders: {
          sizes: 'XS–XXL',
          material: '例如 French Terry 340 GSM',
        },
        brandingOptions: ['不需要', '刺绣', '印花', '吊牌和包装', '需要咨询'],
      },
    },
    works: {
      sectionLabel: '系列',
      title: '选择表达你风格的服饰',
      cards: [
        {
          title: 'Luxury Collection',
          text: '为晚礼服和量身定制服装打造的高贵面料。'
        },
        {
          title: 'Urban Decor',
          text: '适合都市风格和街头服饰的现代服装。'
        },
        {
          title: 'Soft Living',
          text: '适合休闲装、针织装和日常穿搭的舒适材质。'
        },
        {
          title: 'Silk & Shine',
          text: '适合连衣裙、衬衫和特别场合的轻盈丝绸。'
        },
        {
          title: 'Eco Textiles',
          text: '为可持续系列提供环保面料和自然色调。'
        },
        {
          title: 'Statement Prints',
          text: '让服装成为艺术品的醒目印花。'
        }
      ],
      button: '申请样品'
    },
    footer: {
      title: '联系我们',
      description: '我们帮助您制作定制服装：从面料选择到生产。样品到量产，一站式支持。',
      email: 'bakhriddin.r@gmail.com',
      phones: ['+998 97 750 00 55', '+998 91 132 00 55'],
      address: '塔什干，乌切佩区，迪尔卡什-2街',
      copyright: '© 2026 TEXTIME — 服装灵感。'
    }
  },
  tr: {
    nav: {
      about: 'Hakkında',
      collection: 'Koleksiyon',
      contact: 'İletişim',
      theme: 'Tema',
      language: 'Dil',
      light: 'Açık',
      dark: 'Koyu'
    },
    hero: {
      eyebrow: 'TEXTIME — toptan kıyafet üretimi',
      title: 'Markanız için toptan kıyafet üretimi',
      description: 'Markalar, mağazalar ve toptan müşteriler için numuneden kalite kontrol ve gönderime kadar partiler dikiyoruz.',
      benefits: 'Kendi üretimimiz · Toptan partiler · Private Label · Kalite kontrol',
      quoteBtn: 'Parti maliyetini hesapla',
      primaryBtn: 'Koleksiyonu Gör',
      ghostBtn: 'Numune İste'
    },
    about: {
      sectionLabel: 'Hakkımızda',
      title: 'TEXTIME — markanız için güvenilir kıyafet üretimi',
      description: 'Toptan alıcılar, mağazalar ve yerel markalar için kıyafet dikiyoruz. Farklı hacimlerde partiler alıyor, bütçeye uygun kumaş seçiyor ve üretimin her aşamasında kaliteyi kontrol ediyoruz.',
      items: [
        {
          title: 'Toptan Üretim',
          text: 'Mağazalar, markalar ve girişimciler için kıyafet partileri dikiyoruz.'
        },
        {
          title: 'Siparişinize Uygun Modeller',
          text: 'Numunelerinizle çalışabilir veya mevcut model bazımızdan uygun seçenekleri seçmenize yardım edebiliriz.'
        },
        {
          title: 'Bütçeye Uygun Materyaller',
          text: 'Ekonomik ve orta segment için gereksiz maliyet oluşturmadan kumaş ve aksesuar seçiyoruz.'
        },
        {
          title: 'Kalite Kontrol',
          text: 'Siparişi teslim etmeden önce duruşu, dikişleri ve genel görünümü kontrol ediyoruz.'
        },
        {
          title: 'Esnek Partiler',
          text: 'Hacim, süre ve sipariş içeriğini ihtiyaçlarınıza göre konuşuyoruz.'
        },
        {
          title: 'Her Aşamada Destek',
          text: 'Model seçimi, parti hesabı ve dikim üretiminin başlamasında yardımcı oluyoruz.'
        }
      ]
    },
    b2b: {
      materials: {
        sectionLabel: 'Materyaller',
        title: 'Ürün ve bütçeye uygun kumaşı seçeriz',
        items: [
          { title: 'Cotton Jersey', text: 'Tişörtler ve hafif ürünler için pamuklu triko' },
          { title: 'French Terry', text: 'Sweatshirt ve hoodie için ilmekli triko' },
          { title: 'Fleece', text: 'Hoodie ve spor takımları için sıcak materyal' },
          { title: 'Rib', text: 'Manşet, yaka ve üstler için esnek triko' },
          { title: 'Interlock', text: 'Basic ve çocuk giyimi için yoğun, düz kumaş' },
        ],
      },
      process: {
        sectionLabel: 'Şeffaf süreç',
        title: 'Nasıl çalışıyoruz',
        steps: ['Talep', 'Hesaplama', 'Numune hazırlama', 'Onay', 'Parti üretimi', 'Kalite kontrol ve gönderim'],
      },
      privateLabel: {
        sectionLabel: 'Private Label',
        title: 'Sizin markanız, bizim üretimimiz',
        description: 'Logo, nakış veya baskı uygular; özel etiket, işaretleme ve paketleme ekleriz.',
        button: 'Teklif al',
      },
      faq: {
        sectionLabel: 'FAQ',
        title: 'Sık sorulan sorular',
        items: [
          { question: 'Minimum sipariş nedir?', answer: 'Minimum parti model ve materyale bağlıdır. Ürün ve adedi gönderin, yönetici MOQ bilgisini onaylar.' },
          { question: 'Test numunesi yapılabilir mi?', answer: 'Evet, numune ana parti başlamadan önce hazırlanır ve onaylanır.' },
          { question: 'Fotoğraf veya teknik paketle çalışıyor musunuz?', answer: 'Evet. Net hesaplama için teknik paket, eskiz veya numune fotoğrafı eklemek daha iyidir.' },
          { question: 'Hangi markalama türleri mevcut?', answer: 'Nakış, baskı, özel etiketler, işaretleme ve kişisel paketleme.' },
          { question: 'Üretim süresi nasıl belirlenir?', answer: 'Süre model, kumaş, hacim ve markalamaya bağlıdır; numune onayından sonra netleşir.' },
        ],
      },
      quote: {
        sectionLabel: 'Talep',
        title: 'Parti maliyetini hesapla',
        description: 'Temel parametreleri doldurun. Yönetici detayları netleştirip teklif hazırlar.',
        subject: 'TEXTIME parti teklifi',
        submit: 'Talep gönder',
        fields: {
          model: 'Model',
          quantity: 'Adet',
          sizes: 'Bedenler',
          color: 'Renk',
          material: 'Materyal / gramaj',
          materialName: 'Materyal',
          branding: 'Markalama',
          delivery: 'Teslimat ülkesi',
          deliveryName: 'Teslimat',
          client: 'İsim ve şirket',
          contact: 'Telefon veya email',
          comment: 'Yorum',
        },
        placeholders: {
          sizes: 'XS–XXL',
          material: 'Örneğin, French Terry 340 GSM',
        },
        brandingOptions: ['Gerekli değil', 'Nakış', 'Baskı', 'Etiket ve paketleme', 'Danışma gerekli'],
      },
    },
    works: {
      sectionLabel: 'Koleksiyon',
      title: 'Tarzınızı yansıtan kıyafeti seçin',
      cards: [
        {
          title: 'Luxury Collection',
          text: 'Gece elbiseleri ve özel dikim tasarımlar için zarif kumaşlar.'
        },
        {
          title: 'Urban Decor',
          text: 'Şehir stiline uygun modern kıyafetler ve streetwear projeleri.'
        },
        {
          title: 'Soft Living',
          text: 'Günlük giyim, triko ve konforlu kombinler için sıcak materyaller.'
        },
        {
          title: 'Silk & Shine',
          text: 'Elbise, bluz ve özel davetler için hafif ipekler.'
        },
        {
          title: 'Eco Textiles',
          text: 'Sürdürülebilir koleksiyonlar için çevre dostu kumaşlar ve doğal tonlar.'
        },
        {
          title: 'Statement Prints',
          text: 'Kıyafetleri sanatsal bir eser yapan çarpıcı baskılar.'
        }
      ],
      button: 'Numune İste'
    },
    footer: {
      title: 'TEXTIME ile iletişime geçin',
      description: 'Numuneden üretime kadar özel dikim moda konusunda size yardımcı oluyoruz.',
      email: 'bakhriddin.r@gmail.com',
      phones: ['+998 97 750 00 55', '+998 91 132 00 55'],
      address: 'Taşkent, Uchtepa bölgesi, Dilkaş-2 sokağı',
      copyright: '© 2026 TEXTIME — Tekstilden ilham aldı.'
    }
  }
}

export default translations;
