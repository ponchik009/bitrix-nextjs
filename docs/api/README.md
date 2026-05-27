# API: Postman и Swagger

Документация REST API модуля `bitrixnext.api` (версия v1).

| Файл | Назначение |
|------|------------|
| [`openapi.yaml`](./openapi.yaml) | OpenAPI 3 — источник правды для схем и путей |
| [`bitrixnext-api.postman_collection.json`](./bitrixnext-api.postman_collection.json) | Готовая коллекция Postman |
| [`../API.md`](../API.md) | Краткая таблица всех методов |

## Базовые URL

| Окружение | URL | Когда использовать |
|-----------|-----|-------------------|
| Bitrix (nginx) | `http://localhost/api/v1` | Postman, curl, server-side Next.js |
| Next.js proxy | `http://localhost:3000/api/v1` | Браузер (cookies вместо Bearer) |

Маршруты определены в `bitrixdock/www/local/routes/api.php`.

## Сводка эндпоинтов (27)

| Группа | Методы |
|--------|--------|
| **System** | `GET /status` |
| **Auth** | `POST /auth/login`, `/register`, `/refresh`, `/logout`; `GET /auth/me` |
| **Articles** | `GET /articles` (лента + фильтры), `/mine`, `/by-slug/{slug}`, `/{id}`, `/{id}/versions`, `/{id}/versions/{version}`; `POST /articles`, `/{id}`, `/{id}/remove`, `/{id}/move-to-group`, `/{id}/comments`, `/{id}/likes` |
| **Comments** | `POST /comments/{commentId}/likes` |
| **Groups** | `GET /groups`, `/{groupId}`, `/{groupId}/articles`; `POST /groups`, `/{groupId}/invites` |
| **Invites** | `POST /invites/accept` |
| **Taxonomy** | `GET/POST /categories`, `GET/POST /tags` |

### Фильтры ленты `GET /articles`

| Query | Описание |
|-------|----------|
| `scope` | `all` \| `public` \| `group` (гость → всегда `public`) |
| `group_id` | ID группы |
| `category` / `category_id` | ID категории |
| `tag` / `tag_id` | ID тега |
| `page` | Страница (по умолчанию 1) |
| `limit` | Размер страницы 1–50 (по умолчанию 20) |

## Postman

Файл: [`bitrixnext-api.postman_collection.json`](./bitrixnext-api.postman_collection.json)

1. Postman → **Import** → выбрать JSON.
2. В коллекции открыть **Variables** → задать `baseUrl` (`http://localhost`).
3. Выполнить **Auth → POST Register** или **POST Login** — скрипты в Tests сохранят `accessToken` и `refreshToken`.
4. Остальные запросы используют Bearer из переменной коллекции.

Рекомендуемый порядок: Status → Auth → Taxonomy → Groups → Articles (Feed) → Comments → Likes → Invites.

> **Next.js:** в браузере токены не нужны — сессия в httpOnly cookies. Postman ходит напрямую в Bitrix с Bearer.

## OpenAPI (Swagger)

Файл: [`openapi.yaml`](./openapi.yaml)

Готовых генераторов Swagger **из Bitrix Engine Controllers** нет: маршруты в `local/routes/api.php`, ответы — массивы PHP. Поэтому OpenAPI поддерживается вручную рядом с кодом.

### Как смотреть документацию

| Способ | Команда / действие |
|--------|-------------------|
| Swagger UI (Docker) | из корня репозитория: `docker run --rm -p 8081:8080 -e SWAGGER_JSON=/openapi/openapi.yaml -v "%cd%/docs/api:/openapi" swaggerapi/swagger-ui` → http://localhost:8081 |
| VS Code | расширение OpenAPI (Swagger) Editor — preview `openapi.yaml` |
| Postman | Import → OpenAPI 3.0 → `openapi.yaml` |
| Redoc | `npx @redocly/cli preview-docs docs/api/openapi.yaml` |

### Как поддерживать актуальность

1. При добавлении маршрута в `local/routes/api.php` — дописать `paths` в `openapi.yaml`, строку в `docs/API.md` и запрос в Postman.
2. Схемы тел сверять с `*Service::create/update` и контроллерами.
3. Схема краткой статьи — `ArticlePresenter::brief()`.

### Публикация на стенде (опционально)

Статический Swagger UI — только для dev/stage, не отдавать в prod без ограничения доступа.

Генерация из PHP-атрибутов (swagger-php) возможна, но потребует рефакторинга контроллеров; для текущего размера API проще держать один YAML.