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
    ├── figma-mockups/        HTML-макеты всех экранов (для Figma)
    │   ├── assets/           styles.css, theme.js
    │   ├── index.html        Главная
    │   ├── all-pages.html    Галерея всех экранов
    │   └── *.html            Остальные 13 страниц
    ├── docs/                 TZ.md, metrics.md, ux-research.md
    ├── scripts/              bundle-size.mjs
    ├── .vscode/settings.json Скрывает node_modules, dist, .npmcache из проводника
    ├── docker-compose.yml
    └── README.md

## Структура стилей

CSS-модули объединены по папкам:
- components/ui/ui.module.css
- components/features/features.module.css
- components/layout/layout.module.css
- pages/pages.module.css
- src/index.css (глобальные переменные и ресет)

Каждый компонент — отдельный .jsx, а его классы лежат в общем модуле папки.
Тяжёлые папки (node_modules, dist, .npmcache, coverage) скрыты в VS Code через .vscode/settings.json,
поэтому в проводнике виден только исходный код.

## HTML-макеты для Figma

В figma-mockups/ — отдельный HTML-файл на каждый экран. Начните с index.html (главная)
или all-pages.html (галерея). Стили общие: figma-mockups/assets/styles.css.
