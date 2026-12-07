# Деплой на VPS (Timeweb, Beget, Reg.ru, VDSina)

Почему VPS: один сервер, весь стек в Docker, фронт и API на одном домене, CORS не нужен, Telegram-бот работает внутри backend.

Минимальные параметры: Ubuntu 22.04/24.04, 2 GB RAM, 20 GB SSD, открытые порты 22, 80, 443.

## 1. Подключение и Docker

ssh root@<IP>
apt update && apt upgrade -y
curl -fsSL https://get.docker.com | sh
systemctl enable --now docker
docker --version

## 2. Код проекта

apt install -y git
git clone <repo-url> /opt/autoservice
cd /opt/autoservice
cp .env.example .env
nano .env

Заполни:
- POSTGRES_PASSWORD — свой пароль;
- JWT_SECRET — длинная случайная строка;
- TELEGRAM_BOT_TOKEN — новый токен из BotFather;
- CLIENT_ORIGIN=http://<IP>:8080;
- FRONTEND_URL=http://<IP>:8080.

## 3. Запуск

docker compose up -d --build
docker compose ps
curl http://localhost:3001/api/health

Открой http://<IP>:8080. Логин: client@autoservice.ru / password123.

## 4. Домен и HTTPS

Купи домен, направь A-запись на IP сервера. Затем поставь Caddy:

docker run -d --name caddy --restart unless-stopped \
  --network host \
  -v /opt/autoservice/Caddyfile:/etc/caddy/Caddyfile \
  -v caddy_data:/data \
  caddy:2

Caddyfile (замени домен):

yourdomain.ru {
  reverse_proxy localhost:8080
}

После этого обнови в .env:
CLIENT_ORIGIN=https://yourdomain.ru
FRONTEND_URL=https://yourdomain.ru

и перезапусти backend:
docker compose up -d backend

Caddy сам получит сертификат Let’s Encrypt.

## 5. Обновление

cd /opt/autoservice
git pull
docker compose up -d --build

## 6. Логи и бэкап

docker compose logs -f backend
docker compose logs -f frontend
docker compose exec postgres pg_dump -U postgres autoservice > backup.sql

## 7. Telegram

Бот запускается вместе с backend. В Telegram отправь /start, привяжи код из профиля. Если сервер перезагрузился, контейнеры поднимутся сами (restart: unless-stopped).

## 8. Если нужен бесплатный вариант

GitHub Pages (фронт) + Render (бэк) + Neon (Postgres) — см. docs/DEPLOY.md. Но зарубежные сервисы могут быть недоступны или медленными из РФ.
