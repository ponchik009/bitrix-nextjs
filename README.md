# ⚠️ WARNING ⚠️ НЕЙРОСЛОП

# BitrixNext

Headless-блог: **Bitrix REST API** + **Next.js**. Монорепозиторий с единым Docker Compose в корне.

| Сервис | URL |
|--------|-----|
| **Frontend (Next.js)** | http://localhost:3000 |
| **Bitrix / REST API** | http://localhost/api/v1/… |
| **Установка Bitrix** | http://localhost/bitrixsetup.php |
| Adminer (опционально) | http://localhost:8080 — profile `admin` |

## Интерфейс

<p align="center">
  <img src="docs/screenshots/feed.png" alt="Лента статей" width="820" /><br />
  <sub>Лента</sub>
</p>

<p align="center">
  <img src="docs/screenshots/editor.png" alt="Редактор статьи" width="820" /><br />
  <sub>Редактор статьи (Editor.js)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/components_preview.png" alt="Кастомные блоки и предпросмотр" width="820" /><br />
  <sub>Кастомные блоки и предпросмотр при редактировании</sub>
</p>

<p align="center">
  <img src="docs/screenshots/groups.png" alt="Группы" width="820" /><br />
  <sub>Группы</sub>
</p>

## Структура репозитория

| Путь | Назначение |
|------|------------|
| `docker-compose.yml` | Запуск всего стека из корня |
| `bitrixdock/` | Docker-образы PHP, nginx, MySQL (форк BitrixDock) |
| `bitrixdock/www/local/` | Модуль `bitrixnext.api`, маршруты, настройки |
| `frontend/` | Next.js 16, UI, прокси `/api/v1` → Bitrix |
| `docs/API.md` | Справка по REST API |
| `docs/api/openapi.yaml` | OpenAPI 3 |
| `docs/screenshots/` | Скриншоты интерфейса для README |

## Требования

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) + Docker Compose v2
- Git
- **Windows:** рекомендуется WSL2; при ошибках монтирования `/etc/localtime` удалите эту строку из `docker-compose.yml` у сервисов `php`, `web_server`, `db`

## Первичная инициализация

### 1. Клонирование и окружение

```bash
git clone <url> bitrix-nextjs
cd bitrix-nextjs
cp .env.example .env
```

Отредактируйте `.env`:

- `BITRIXNEXT_JWT_SECRET` — случайная строка **не короче 32 символов** (обязательно)
- `MYSQL_PASSWORD` / `MYSQL_ROOT_PASSWORD` — надёжные пароли для локальной БД

### 2. Запуск контейнеров

```bash
docker compose up -d --build
```

Проверка:

```bash
docker compose ps
curl http://localhost/api/v1/status
curl http://localhost:3000/api/v1/status
```

### 3. Установка Bitrix (один раз)

Если ядро ещё не установлено:

1. Откройте http://localhost/bitrixsetup.php
2. Пройдите мастер установки (БД: хост `db`, пользователь/пароль из `.env`)
3. После установки удалите или ограничьте доступ к `bitrixsetup.php` (файл в `.gitignore`)

### 4. Модуль BitrixNext API

1. Админка Bitrix → **Marketplace → Установленные решения** (или «Установка модулей»)
2. Установите модуль **BitrixNext: API** (`bitrixnext.api`)
3. JWT подхватывается из переменной `BITRIXNEXT_JWT_SECRET` в контейнере PHP

### 5. Frontend

Откройте http://localhost:3000 — регистрация, вход, лента, статьи, группы.

## Повседневная разработка

```bash
# Логи фронта
docker compose logs -f frontend

# Перезапуск после изменений PHP
docker compose restart php

# Пересборка фронта
docker compose up -d --build frontend

# Только Bitrix (без Next.js)
docker compose up -d web_server php db memcached
```

### Локальный Next.js без Docker

```bash
cd frontend
cp .env.example .env.local
# BITRIX_API_URL=http://localhost/api/v1
npm install
npm run dev
```

Bitrix при этом должен быть доступен на порту 80 (`docker compose up -d web_server php db`).

### Production-сборка фронта

```bash
cd frontend
npm ci
npm run build
npm run start
```

В Docker для prod можно сменить `target: runner` в `docker-compose.yml` и команду на `node server.js` (см. `frontend/Dockerfile`).

## Авторизация

- Bitrix выдаёт JWT (`access` + `refresh`)
- Next.js **не отдаёт токены в JS**: прокси `frontend/src/app/api/v1/[...path]` сохраняет их в httpOnly cookies `bn_access` / `bn_refresh`
- Браузер обращается только к `/api/v1/*` на origin фронта (localhost:3000)

## Маршруты Next.js

| Путь | Описание |
|------|----------|
| `/` | Лента (фильтры: scope, group, category, tag) |
| `/login`, `/register` | Авторизация |
| `/articles/mine` | Мои статьи |
| `/articles/new`, `/articles/edit/[id]` | Редактор (Editor.js) |
| `/articles/[slug]` | Публичная статья |
| `/groups`, `/groups/[id]` | Группы и материалы группы |
| `/invites/accept` | Принятие приглашения |
| `/taxonomy` | Категории и теги |
| `/api/v1/*` | Прокси к Bitrix API |

## REST API

Полный список — [docs/API.md](docs/API.md), спецификация — [docs/api/openapi.yaml](docs/api/openapi.yaml).

Основные группы: `auth`, `articles`, `comments`, `likes`, `groups`, `invites`, `categories`, `tags`, `status`.

## Что не попадает в Git

- Ядро Bitrix (`bitrixdock/www/bitrix/`), загрузки (`upload/`)
- `.env` с секретами
- `node_modules/`, `.next/`, логи, кэши Bitrix

## Устранение неполадок

### Массовые 404 на фронте (`/login`, `/api/v1/*`)

Повреждён dev-кэш Next.js в Docker:

```bash
docker compose exec frontend rm -rf /app/.next
docker compose restart frontend
```

### Стили или JS «не обновляются» в Docker

```bash
docker compose exec frontend rm -rf /app/.next
docker compose restart frontend
```

Локально из каталога `frontend`: `npm run clean` или `npm run dev:fresh`.

### `TLS handshake timeout` при `docker compose build`

Docker не может скачать образы с registry-1.docker.io. Проверьте `docker pull nginx:1.28`, VPN/прокси, зеркало registry в Docker Desktop.

## Лицензия и upstream

- BitrixDock: [bitrixdock/bitrixdock](https://github.com/bitrixdock/bitrixdock)
- Bitrix CMS — отдельная лицензия 1C-Bitrix
