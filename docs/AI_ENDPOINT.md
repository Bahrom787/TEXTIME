# Серверный ИИ-эндпоинт `/api/chat`

Помощник на сайте сейчас отвечает **без ИИ**: он подбирает готовый ответ из текстов сайта (`src/components/AiAssistant/AiChatPanel.jsx`). Эндпоинт `/api/chat` в интерфейсе не вызывается. Он работает только на Vercel и только если задан `AI_GATEWAY_API_KEY`. Если ИИ не нужен, не задавайте ключ: тогда эндпоинт отвечает 503 и ничего не стоит.

## Защита в коде

| Защита | Как устроена | Настройка |
| --- | --- | --- |
| Происхождение запроса | POST принимается только с `Origin` этого сайта или из `AI_ALLOWED_ORIGINS`; без `Origin` — 403 | `AI_ALLOWED_ORIGINS` |
| Частота запросов | Не больше N запросов в минуту с одного адреса, иначе 429 с `Retry-After` | `AI_RATE_LIMIT_PER_MINUTE` (по умолчанию 8) |
| Дневной лимит | Не больше N запросов в сутки (UTC) на один экземпляр функции | `AI_DAILY_REQUEST_LIMIT` (по умолчанию 300) |
| Длина ответа | Не больше N токенов в ответе модели, одна повторная попытка | `AI_MAX_OUTPUT_TOKENS` (по умолчанию 600) |
| Размер запроса | Тело до 64 КБ, до 12 сообщений по 2000 символов | — |
| Тема ответов | Модель отвечает только о TEXTIME и не выдумывает цены, сроки, сертификаты | `api/chat.js` |
| Ключ | Только в переменных окружения сервера; в ответы и логи не попадает, ошибки провайдера логируются только типом и кодом | `AI_GATEWAY_API_KEY` |

**Ограничение.** Счётчики хранятся в памяти экземпляра функции. Vercel может запустить несколько экземпляров, и вместе они пропустят больше. Поэтому перед тем как задать ключ в production, включите два общих лимита ниже.

## Обязательно перед включением ключа (делает владелец)

1. **Бюджет AI Gateway.** В панели Vercel (AI Gateway → Budgets) или командой:

   ```bash
   vercel ai-gateway budgets set project <имя-проекта> --limit 5 --refresh-period monthly
   ```

   Когда расходы достигают лимита, AI Gateway отклоняет следующие запросы с кодом 402 до сброса бюджета ([документация Vercel](https://vercel.com/docs/ai-gateway/budgets)); эндпоинт отвечает «AI unavailable». Запрос, который перешёл лимит, может успеть завершиться.
2. **Правило Vercel Firewall.** Сначала в режиме журнала, чтобы убедиться, что правило не задевает обычных посетителей:

   ```bash
   vercel firewall rules add "Rate limit AI chat" \
     --condition '{"type":"path","op":"eq","value":"/api/chat"}' \
     --condition '{"type":"method","op":"eq","value":"POST"}' \
     --action rate_limit --rate-limit-window 60 --rate-limit-requests 20 \
     --rate-limit-keys ip --rate-limit-action log --yes
   vercel firewall diff
   vercel firewall publish
   ```

   Через несколько дней проверьте журнал правила в Firewall → Traffic и переключите действие на `rate_limit` (ответ 429):

   ```bash
   vercel firewall rules update "Rate limit AI chat" --action rate_limit \
     --rate-limit-window 60 --rate-limit-requests 20 --rate-limit-keys ip --rate-limit-action rate_limit --yes
   vercel firewall publish
   ```

   Счётчики Firewall считаются по регионам, но общие для всех экземпляров функции.

## Как проверено

Автоматически (`tests/api/chat.test.js`): отказ без разрешённого `Origin`, 429 и `Retry-After` после лимита, отдельные счётчики для разных адресов, отказ на слишком большое тело без `Content-Length`, отсутствие ключа в ответе, сброс минутного окна и дневного лимита.

Не проверено: вызов настоящей модели через AI Gateway и правило Firewall на реальном деплое — для этого нужен ваш проект Vercel.
