# Ruflo: мультиагентная разработка

[Ruflo](https://github.com/ruvnet/ruflo) (MIT) — инструмент разработки для Claude Code. В клиентскую часть сайта он **не входит** и в `package.json` не добавлен.

## Почему он не установлен в репозитории

Все способы установки из README Ruflo меняют окружение разработчика:

- `npx ruflo@latest init` записывает в проект `.claude/`, `.claude-flow/`, `CLAUDE.md`, хуки и настройки Claude Code;
- подключение как MCP-сервера меняет конфигурацию Claude Code на компьютере;
- глобальная установка через npm или скрипт установки меняет систему.

Поэтому решение о подключении остаётся за владельцем проекта. Ниже — команды ровно в том виде, в каком они даны в README Ruflo (проверено по репозиторию на момент работы, пакет `ruflo` 3.88.0). Перед запуском прочитайте, что они меняют.

## Подключение на своём компьютере

Вариант 1, плагин Claude Code (нужен Claude Code 2.1.287 или новее):

```
/plugin marketplace add ruvnet/ruflo
/plugin install ruflo-core@ruflo
```

Вариант 2, MCP-сервер:

```bash
claude mcp add claude-flow -- npx ruflo@latest mcp start
```

Вариант 3, инициализация в проекте (создаёт файлы в репозитории, их стоит проверить перед коммитом):

```bash
npx ruflo@latest init
```

## Роли агентов для TEXTIME

| Роль | Зона ответственности в этом проекте |
| --- | --- |
| Architect | структура `src/components`, `src/lib/graphics`, ленивые чанки |
| Frontend | компоненты React, `Visual/*` |
| UI/UX | `design-system.css`, темы, адаптив 320–2560 px |
| Backend | `api/chat.js` (серверная функция AI-помощника) |
| Database | в проекте нет базы данных, роль не нужна |
| Performance | размер чанков, WebGL, `prefers-reduced-motion`, FPS |
| Security | зависимости, лицензии, отсутствие внешних запросов из шейдера |
| QA | `npm run test:run`, проверка страниц и форм |
| Code Review | дифф перед слиянием в `main` |
| Documentation | README и этот файл |

## Ограничения доступа

Не давайте агентам доступ к `.env`, ключу `AI_GATEWAY_API_KEY`, данным клиентов из формы заявки и к системным файлам. Агентам достаточно исходников, `npm run lint`, `npm run typecheck`, `npm run test:run` и `npm run build`.

## Как это было сделано в текущей доработке

Ruflo в этой работе не запускался: среда разработки не позволяла подключить плагины и MCP-серверы, а установочный скрипт не проверен. Роли Security, Code Review, Performance и QA выполнили отдельные агенты-ревьюеры Claude Code с доступом только на чтение к репозиторию; их замечания исправлены в коммите «Fix review findings».
