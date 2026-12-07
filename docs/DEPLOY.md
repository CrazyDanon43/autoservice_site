# Деплой

Если Vercel недоступен, используй VPS: см. [DEPLOY_VPS.md](DEPLOY_VPS.md).

Схема: фронтенд — Vercel, бэкенд — Render, база — Render PostgreSQL (или Neon), Telegram-бот работает внутри бэкенда.

## 0. Сначала отзови токен бота

Токен TELEGRAM_BOT_TOKEN попал в .env.example и в историю git. В Telegram у @BotFather выполни /revoke, получи новый токен и вставь его в .env и в Render. Старый токен больше не используй.

## 1. Репозиторий на GitHub

git init
git add .
git commit -m "initial"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main

## 2. Бэкенд на Render

1. New → Blueprint → выбери репозиторий.
2. Render прочитает render.yaml и создаст сервис autoservice-api и базу autoservice-db.
3. Задай секреты:
   - TELEGRAM_BOT_TOKEN — новый токен из BotFather.
   - CLIENT_ORIGIN — URL Vercel; можно несколько через запятую: https://app.vercel.app,http://localhost:8080.
   - FRONTEND_URL — URL Vercel.
4. Дождись деплоя и проверь: https://<service>.onrender.com/api/health → {"status":"ok"}.

## 3. Фронтенд на Vercel

1. New Project → Import Git Repository → выбери репозиторий.
2. Root Directory: frontend.
3. Framework Preset: Vite.
4. Environment Variable: VITE_API_URL = https://<service>.onrender.com/api
5. Deploy.

### Netlify вместо Vercel

1. New site → Import from Git → выбери репозиторий.
2. Netlify прочитает netlify.toml в корне (base = frontend, publish = dist).
3. Environment Variable: VITE_API_URL = https://<service>.onrender.com/api.
4. Deploy.
5. После деплоя обнови в Render CLIENT_ORIGIN и FRONTEND_URL на https://<app>.netlify.app и перезапусти сервис.

Если не хочешь подключать Git, можно собрать локально и перетащить папку dist на app.netlify.com/drop:

cd frontend
VITE_API_URL=https://<service>.onrender.com/api npm run build

## 4. Свяжи домены

В Render обнови CLIENT_ORIGIN и FRONTEND_URL на фактический URL Vercel и перезапусти сервис. Иначе браузер получит CORS-ошибку.

## 5. Проверка

- Открой сайт, залогинься: client@autoservice.ru / password123.
- Проверь запись, кабинет, канбан мастера, админку.
- В Telegram отправь боту /start, привяжи код из профиля, проверь уведомление.

## 6. CI/CD

В GitHub → Settings → Secrets and variables → Actions добавь:

- VERCEL_ORG_ID, VERCEL_PROJECT_ID, VERCEL_TOKEN
- VITE_API_URL
- RENDER_DEPLOY_HOOK_URL

После пуша в main workflow .github/workflows/ci-cd.yml прогонит линтеры, тесты, сборку и задеплоит фронт и бэк.

## 7. Ограничения бесплатных тарифов

- Render Free засыпает после простоя: первый запрос может идти 30–60 секунд, бот в это время не отвечает. Для защиты держи вкладку открытой или перейди на платный план.
- Render Free PostgreSQL живёт 30 дней. Для долгого хранения возьми Neon или Supabase и замени DATABASE_URL на их строку подключения.
- Если база требует SSL, добавь ?sslmode=require к DATABASE_URL.

## 8. Локальный запуск

cp .env.example .env
docker compose up --build

Сайт: http://localhost:8080, API: http://localhost:3001/api/health.
