# REST API v1 (`/api/v1/`)

Базовый URL: `http://localhost/api/v1` (Bitrix) или `http://localhost:3000/api/v1` (Next.js-прокси для браузера).

Формат ответа: JSON. Ошибки: `{ "ok": false, "error": "CODE" }`.

**Тестирование и спецификация:**

- Postman: [`docs/api/bitrixnext-api.postman_collection.json`](api/bitrixnext-api.postman_collection.json)
- OpenAPI 3 / Swagger: [`docs/api/openapi.yaml`](api/openapi.yaml) — см. [`docs/api/README.md`](api/README.md)

## Авторизация (JWT)

| Метод | Путь | Auth | Описание |
|-------|------|------|----------|
| POST | `/auth/login` | — | Вход: `{ "login", "password" }` → токены |
| POST | `/auth/register` | — | Регистрация: `{ "login", "email", "password", "name?" }` |
| POST | `/auth/refresh` | — | `{ "refresh_token" }` → новая пара токенов |
| POST | `/auth/logout` | — | `{ "refresh_token" }` — отзыв refresh |
| GET | `/auth/me` | JWT | Текущий пользователь |

**Заголовок для защищённых методов:**

```http
Authorization: Bearer <access_token>
```

- **access** — короткий (по умолчанию 15 мин)
- **refresh** — длинный (7 дней), хранится в БД (хэш), ротация при `/auth/refresh`

Публичное чтение: JWT опционален (`JwtOptional`) — без токена гость, с токеном учитываются права автора/группы.

## Сводка: все методы

| ✓ | Метод | Путь | JWT | Статус |
|---|--------|------|-----|--------|
| ✓ | GET | `/status` | — | Реализован |
| ✓ | POST | `/auth/login` | — | Реализован |
| ✓ | POST | `/auth/register` | — | Реализован |
| ✓ | POST | `/auth/refresh` | — | Реализован |
| ✓ | POST | `/auth/logout` | — | Реализован |
| ✓ | GET | `/auth/me` | обяз. | Реализован |
| ✓ | GET | `/articles` | опц. | Лента: query `scope`, `group_id`, `category`, `tag`, `page`, `limit` |
| ✓ | GET | `/articles/mine` | обяз. | Мои статьи (все статусы) |
| ✓ | GET | `/articles/by-slug/{slug}` | опц. | Статья по slug |
| ✓ | GET | `/articles/{id}` | опц. | Статья по id |
| ✓ | POST | `/articles` | обяз. | Создать |
| ✓ | POST | `/articles/{id}` | обяз. | Обновить |
| ✓ | POST | `/articles/{id}/remove` | обяз. | Мягкое удаление |
| ✓ | GET | `/articles/{id}/versions` | опц. | Список версий |
| ✓ | GET | `/articles/{id}/versions/{version}` | опц. | Версия |
| ✓ | POST | `/articles/{id}/move-to-group` | обяз. | `{ "group_id" }` |
| ✓ | GET | `/articles/{id}/comments` | опц. | Комментарии |
| ✓ | POST | `/articles/{id}/comments` | обяз. | Добавить комментарий |
| ✓ | POST | `/articles/{id}/likes` | обяз. | `{ "liked": true/false }` |
| ✓ | POST | `/comments/{commentId}/likes` | обяз. | Лайк комментария |
| ✓ | GET | `/groups` | обяз. | Мои группы |
| ✓ | GET | `/groups/{groupId}` | обяз. | Группа (если участник) |
| ✓ | GET | `/groups/{groupId}/articles` | обяз. | Статьи группы |
| ✓ | POST | `/groups` | обяз. | Создать группу |
| ✓ | POST | `/groups/{groupId}/invites` | обяз. | Инвайт `{ "role": "reader|editor|admin" }` |
| ✓ | POST | `/invites/accept` | обяз. | `{ "token" }` |
| ✓ | GET | `/categories` | — | Категории |
| ✓ | POST | `/categories` | обяз. | Создать категорию |
| ✓ | GET | `/tags` | — | Теги |
| ✓ | POST | `/tags` | обяз. | Создать тег |

### Запланировано (ещё не в API)

| Метод | Путь | Зачем |
|-------|------|--------|
| PATCH | `/comments/{id}` | Редактирование комментария |
| DELETE | `/comments/{id}` | Удаление |

## Коды ошибок (выборка)

| Код | HTTP |
|-----|------|
| `AUTH_REQUIRED` | 401 |
| `INVALID_CREDENTIALS` | 401 |
| `TOKEN_EXPIRED` / `INVALID_TOKEN` | 401 |
| `FORBIDDEN` / `NOT_GROUP_EDITOR` | 403 |
| `ARTICLE_NOT_FOUND` | 404 |

## Примеры

```bash
# Регистрация
curl -X POST http://localhost/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"login":"user1","email":"u@example.com","password":"Secret123!"}'

# Создание статьи
curl -X POST http://localhost/api/v1/articles \
  -H "Authorization: Bearer ACCESS" \
  -H "Content-Type: application/json" \
  -d '{"title":"Hello","slug":"hello","status":"draft","content":{"type":"doc","content":[]}}'
```
