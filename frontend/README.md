# Frontend (Next.js)

Проксирует запросы к Bitrix: браузер → `/api/v1/*` → `web_server` в Docker-сети.

## Docker (рекомендуется)

Из **корня репозитория**:

```bash
docker compose up -d --build frontend
```

Переменная `BITRIX_API_URL=http://web_server/api/v1` задаётся в `docker-compose.yml`.

## Локально (без Docker для Next)

```bash
cp .env.example .env.local
npm install
npm run dev
```

Bitrix должен быть на http://localhost (`BITRIX_API_URL=http://localhost/api/v1`).

## Скрипты

| Команда | Описание |
|---------|----------|
| `npm run dev` | Dev-сервер :3000 |
| `npm run build` | Production-сборка (standalone) |
| `npm run start` | Запуск после build |

## Маршруты приложения

`/`, `/login`, `/register`, `/articles/*`, `/groups/*`, `/invites/accept`, `/taxonomy`, `/api/v1/[...path]`.

Подробнее — [README](../README.md) в корне репозитория.
