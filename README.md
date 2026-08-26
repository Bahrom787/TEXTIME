# TEXTIME

B2B-сайт производителя одежды: каталог моделей, мультиязычный интерфейс, светлая и тёмная темы, материалы, Private Label, FAQ и форма расчёта оптовой партии.

## Запуск

```bash
npm install
npm run dev
```

Production-сборка: `npm run build`. Публикация в GitHub Pages: `npm run deploy`.

ИИ-помощник использует серверную функцию `/api/chat` и OpenAI через Vercel AI Gateway. Для локальной проверки запустите проект через `vercel dev`; на Vercel авторизация Gateway выполняется автоматически через OIDC. Обычный `vite` запускает интерфейс без серверной функции.

## Основа

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
