# Структура проекта

    📁/.
    ├── backend/              Express API (Node.js)
    │   ├── src/
    │   │   ├── bot/          Telegram-бот (grammY)
    │   │   ├── controllers/  Обработчики запросов
    │   │   ├── db/           Подключение, миграции, сид
    │   │   ├── middleware/   JWT и роли
    │   │   ├── routes/       Маршруты API
    │   │   └── services/     Бизнес-логика (слоты, комментарии, Telegram)
    │   └── tests/            Vitest-тесты
    ├── frontend/             React + Vite
    │   └── src/
    │       ├── api/          Запросы к API
    │       ├── components/   ui / layout / features
    │       ├── context/      Авторизация и тема
    │       ├── hooks/        useFetch
    │       ├── pages/        Страницы (по одной на маршрут)
    │       └── utils/
    ├── html/                 Статические HTML-макеты страниц (для дизайна/Figma)
    │   ├── assets/           Общий styles.css и theme.js
    │   └── *.html            По одному файлу на страницу
    ├── docs/                 TZ.md, metrics.md, ux-research.md
    ├── scripts/              bundle-size.mjs
    ├── .vscode/settings.json Скрывает node_modules, dist, .npmcache из проводника
    ├── docker-compose.yml
    └── README.md

## Почему «много файлов»

Каждый компонент лежит отдельно: `Component.jsx` + `Component.module.css`. Это стандарт для CSS Modules.
Тяжёлые папки (`node_modules`, `dist`, `.npmcache`, `coverage`) скрыты в VS Code через `.vscode/settings.json`,
поэтому в проводнике виден только исходный код.

## HTML-макеты

В папке `html/` — статические версии всех страниц. Откройте `html/index.html` в браузере,
чтобы посмотреть главную, или `html/all-pages.html` — список всех макетов.
