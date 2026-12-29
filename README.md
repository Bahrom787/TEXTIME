# TEXTIME

B2B-сайт производителя одежды: каталог моделей, мультиязычный интерфейс, светлая и тёмная темы, материалы, Private Label, FAQ и форма расчёта оптовой партии.

## Быстрый старт

```bash
npm install
npm run dev
```

Для локальной разработки проект работает через Vite. Для продакшн-сборки:

```bash
npm run build
```

Для деплоя на GitHub Pages:

```bash
npm run deploy
```

## Переменные окружения

Скопируйте `.env.example` в `.env` и заполните значения:

```bash
cp .env.example .env
```

Поддерживаемые переменные:

- `VITE_AI_API_URL` — endpoint для AI-помощника, например `/api/chat` или отдельный Vercel endpoint.
- `VITE_BASE_PATH` — базовый путь для сборки и деплоя, например `/TEXTIME/` для GitHub Pages.
- `AI_CHAT_ENABLED` — включает ИИ в чате. По умолчанию выключен, чат отвечает готовыми текстами. Как включить: [docs/AI_ENDPOINT.md](docs/AI_ENDPOINT.md).
- `KV_REST_API_URL`, `KV_REST_API_TOKEN` — общее хранилище лимитов (Upstash Redis), на Vercel обязательно.
- `AI_GATEWAY_API_KEY` — ключ AI Gateway, нужен только вне Vercel и хранится на сервере.
- `AI_MODEL` — выбранная модель AI Gateway.

> GitHub Pages не поддерживает серверные функции. Для продакшн-версии с AI используйте отдельный Vercel deployment или внешний API endpoint.

## Локальная разработка

- Установка зависимостей: `npm install`
- Запуск dev-сервера: `npm run dev -- --host 0.0.0.0`
- Проверка качества кода: `npm run lint`
- Проверка типов: `npm run typecheck`
- Запуск тестов: `npm run test:run`

## Важные требования

- Node.js 22.12+ (нужно Vitest 5 и jsdom 31 для тестов)
- npm 10+
- Для серверной части AI используйте Vercel/другой backend, так как статический хостинг не умеет выполнять серверные функции.

## CI/CD

В проекте предусмотрен GitHub Actions workflow для автоматической установки зависимостей, запуска линтера и сборки проекта при push/PR.

## Структура

- `src/` — фронтенд-логика и компоненты
- `api/` — серверные функции для AI/поддержки
- `public/` — статические ассеты
- `.github/workflows/` — CI/CD

## Дизайн и графика

Визуальный слой собран так, чтобы один выразительный элемент (живой «шёлк» в первом экране) не мешал чтению и скорости.

- `src/assets/css/design-system.css` — токены (радиусы, стекло, анимации), подписи без капса, стеклянные панели, скелетоны картинок, фокус, правила для `prefers-reduced-motion`. Подключается последним.
- `src/lib/graphics/` — уровень графики устройства (`getGraphicsTier`, `useGraphicsTier`):
  - `full` — компьютер с WebGL: живой шейдер, жидкое стекло, жидкий логотип;
  - `lite` — телефоны, планшеты, слабые устройства (≤4 ГБ памяти или ≤4 ядра): CSS-шёлк с медленным дрейфом, без WebGL;
  - `off` — нет WebGL, включено уменьшение движения или экономия трафика: статичный фон.
  Уровень вычисляется после первой отрисовки, поэтому графика не задерживает загрузку.
- `src/components/Visual/HeroShader.jsx` — анимированный градиент [ShaderGradient](https://github.com/ruucm/shadergradient) (`@shadergradient/react`, MIT). Загружается отдельным чанком только на уровне `full`; вне экрана canvas размонтируется и освобождает GPU.
- `src/components/Visual/LiquidGlassLayer.jsx` + `src/lib/liquidGlass/` — жидкое стекло, адаптированное из [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) (MIT, лицензия в папке). Преломляет живой шейдер под бейджем, второй кнопкой и лентой преимуществ; работает только пока первый экран виден, 30 кадров/с. Без WebGL остаётся CSS-стекло (`.glass-surface`).
- `src/components/Visual/LiquidLogo.jsx` + `src/lib/liquidLogo/` — жидкий металл на логотипе, адаптированный из [liquid-logo](https://github.com/collidingScopes/liquid-logo) (MIT, лицензия в папке). В шапке играет при загрузке и при наведении, в подвале — пока виден. Настоящий текст логотипа остаётся в DOM для поиска и экранных чтецов.
- Иконки — [Lucide](https://lucide.dev) (`lucide-react`, ISC).

Чтобы добавить жидкое стекло элементу внутри первого экрана, дайте ему классы и атрибут: `className="glass-surface" data-liquid-glass`.

Мультиагентная разработка с Ruflo описана в [docs/ruflo.md](docs/ruflo.md).
