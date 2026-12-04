# DanonService — онлайн-запись в автосервис

Веб-сервис записи на обслуживание в автосервис с ролевой системой (клиент, мастер, менеджер, администратор) и двусторонней интеграцией с Telegram-ботом.

## Возможности

- Онлайн-запись: услуга, дата и свободный слот, без пересечения занятых слотов.
- Канбан-доска мастера: заказы перетаскиваются мышью между колонками статусов.
- Комментарии к записям от мастера, менеджера и администратора.
- Менеджер корректирует итоговую цену на основе комментариев мастера.
- Согласование доп. работ: мастер помечает комментарий как «требует согласования», клиент подтверждает в Telegram или на сайте.
- Администратор управляет услугами (название, описание, цена, длительность) и сотрудниками.
- Telegram: привязка аккаунта, уведомления, команды /my, /book, /cancel.
- Светлая и тёмная темы интерфейса.

## Стек

- **Frontend:** React 18 + Vite, react-router-dom, CSS Modules (без UI-библиотек).
- **Backend:** Node.js + Express, REST API, JWT.
- **БД:** PostgreSQL.
- **Telegram-бот:** grammY (внутри backend).
- **Инфраструктура:** Docker Compose, GitHub Actions.

## Структура

    frontend/   — React-приложение (src/pages, src/components, src/hooks, src/api, src/context)
    backend/    — Express API (src/routes, src/controllers, src/services, src/middleware, src/db, src/bot)
    docs/       — TZ.md, metrics.md, ux-research.md
    scripts/    — bundle-size.mjs

## HTML-макеты для Figma

В корне проекта лежит папка figma-mockups/ — отдельные HTML-файлы на каждый экран (14 страниц + галерея).
Откройте figma-mockups/index.html (главная) или figma-mockups/all-pages.html (список всех экранов).
Общие стили — figma-mockups/assets/styles.css, тема — assets/theme.js.

## Запуск через Docker

    cp .env.example .env
    # заполните TELEGRAM_BOT_TOKEN (необязательно — без токена бот просто не стартует)
    docker compose up --build

После запуска:

- Фронтенд: http://localhost:8080
- API: http://localhost:3001/api/health

База данных создаётся и заполняется тестовыми данными автоматически при первом старте.

## Тестовые аккаунты

| Роль | Email | Пароль |
| --- | --- | --- |
| Администратор | admin@autoservice.ru | password123 |
| Менеджер | manager@autoservice.ru | password123 |
| Мастер | master@autoservice.ru | password123 |
| Мастер | master2@autoservice.ru | password123 |
| Клиент | client@autoservice.ru | password123 |
| Клиент | client2@autoservice.ru | password123 |

## Запуск локально (без Docker)

Требуется PostgreSQL с базой autoservice.

    # Backend
    cd backend
    cp .env.example .env
    npm install
    npm start

    # Frontend (в другом терминале)
    cd frontend
    npm install
    npm run dev

Frontend на http://localhost:5173 проксирует /api на http://localhost:3000.

## Переменные окружения

См. .env.example (корень) и backend/.env.example.

| Переменная | Описание |
| --- | --- |
| POSTGRES_USER / POSTGRES_PASSWORD / POSTGRES_DB | Учётные данные PostgreSQL |
| JWT_SECRET | Секрет для подписи JWT |
| JWT_EXPIRES_IN | Время жизни токена (например, 7d) |
| TELEGRAM_BOT_TOKEN | Токен бота от @BotFather |
| CLIENT_ORIGIN | Разрешённый источник для CORS |
| FRONTEND_URL | Адрес фронтенда (для ссылок) |

## API

| Метод | Путь | Доступ | Описание |
| --- | --- | --- | --- |
| POST | /api/auth/register | — | Регистрация клиента |
| POST | /api/auth/login | — | Вход |
| GET | /api/services | — | Список активных услуг (фильтр ?category=) |
| GET | /api/services/categories | — | Категории услуг |
| GET | /api/services/:id | — | Услуга по id |
| GET | /api/services/admin/all | admin | Все услуги (включая скрытые) |
| POST | /api/services | admin | Создать услугу |
| PUT | /api/services/:id | admin | Обновить услугу |
| PATCH | /api/services/:id/toggle | admin | Скрыть/показать услугу |
| GET | /api/slots?serviceId=&date= | — | Свободные слоты |
| POST | /api/appointments | client/admin | Создать запись |
| GET | /api/appointments/mine | client | Мои записи |
| GET | /api/appointments/master | master/admin | Записи мастера |
| GET | /api/appointments | admin/manager | Все записи (пагинация ?page=&limit=&status=) |
| GET | /api/appointments/:id | role | Детали записи |
| GET | /api/appointments/:id/comments | role | Комментарии к записи |
| POST | /api/appointments/:id/comments | master/manager/admin | Добавить комментарий |
| PATCH | /api/appointments/:id/price | manager/admin | Установить итоговую цену |
| POST | /api/appointments/:id/cancel | client/admin | Отменить запись |
| PATCH | /api/appointments/:id/status | master/admin | Сменить статус |
| PATCH | /api/appointments/:id/assign | admin | Назначить мастера |
| GET | /api/users/staff | admin | Список сотрудников |
| POST | /api/users/staff | admin | Создать сотрудника |
| PATCH | /api/users/staff/:id | admin | Обновить сотрудника |
| PATCH | /api/users/staff/:id/toggle | admin | Заблокировать/разблокировать |
| POST | /api/telegram/link-code | role | Сгенерировать код привязки |
| GET | /api/telegram/status | role | Проверить привязку Telegram |

## Тесты и линтер

    cd backend && npm test && npm run lint
    cd frontend && npm test && npm run lint

## CI/CD

При пуше в main запускаются линтер, тесты (Vitest) и сборка, затем деплой фронтенда на Vercel и бэкенда на Render (см. .github/workflows/ci-cd.yml).

### Секреты GitHub (GitHub Secrets)

- VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID — деплой фронтенда на Vercel.
- VITE_API_URL — адрес backend API для сборки фронтенда.
- RENDER_DEPLOY_HOOK_URL — deploy hook бэкенда на Render.

## Соответствие требованиям

| Требование | Где реализовано |
| --- | --- |
| ТЗ: цели, аудитория, User Stories, Figma | docs/TZ.md |
| React + Vite, переиспользуемые компоненты | frontend/src (pages, components, hooks, utils) |
| react-router-dom: 6+ страниц, динамические пути, 404 | frontend/src/App.jsx |
| loading / error / empty | hooks/useFetch.js, components/ui (Spinner, ErrorState, EmptyState) |
| Метрики: бандл, FCP/LCP, ре-рендеры + график | docs/metrics.md, docs/metrics-chart.svg |
| Fullstack REST API | backend/src/routes, backend/src/controllers |
| PostgreSQL | backend/src/db |
| Docker | Dockerfile, docker-compose.yml |
| CI/CD (линт, тесты, деплой) | .github/workflows/ci-cd.yml |
| UX-исследование (SUS, сценарии, формы) | docs/ux-research.md |

## Что нужно заполнить перед запуском

- TELEGRAM_BOT_TOKEN — токен бота от @BotFather (без него сайт работает, бот отключён).
- JWT_SECRET — замените значение по умолчанию в продакшене.
- Секреты Vercel и Render для деплоя.
- FIGMA_URL в docs/TZ.md.
