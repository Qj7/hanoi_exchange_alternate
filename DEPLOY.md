# Supabase + Vercel: пошаговая настройка

Один домен на Vercel: фронт Mini App, `/api/*`, админка `/admin`. **Не** включай `NEXT_OUTPUT=export` на Vercel.

---

## 1. Supabase

1. Зайди на [supabase.com](https://supabase.com) → **New project** → дождись готовности БД.
2. Открой **SQL Editor** → **New query**.
3. По очереду выполни содержимое файлов из репозитория (вставь целиком, **Run**):
   - `supabase/migrations/00001_init.sql`
   - `supabase/migrations/00002_exchange_orders.sql`
4. Открой **Project Settings → API Keys** и выпиши:
   - **Project URL** (например `https://xxxxx.supabase.co`)
   - **Publishable key** (`sb_publishable_…`) — для клиента (браузер)
   - **Secret key** (`sb_secret_…`) — **только сервер**, не в фронт и не в git

### 1b. Миграции через CLI на macOS (без `npx`)

Установи CLI один раз:

```bash
brew install supabase/tap/supabase
```

В корне репозитория (глобальная команда `supabase`, не `npx`):

```bash
supabase init --yes          # один раз, если ещё нет supabase/config.toml
supabase login               # один раз, привязка аккаунта
supabase link --project-ref <REF>   # REF из хоста проекта: https://<REF>.supabase.co
npm run db:supabase:push     # то же самое: supabase db push — применить supabase/migrations/*.sql к облаку
```

Проверить связь: **Dashboard → SQL Editor** или `supabase migration list` после push.

---

## 2. Vercel

1. [vercel.com](https://vercel.com) → **Add New… → Project** → импорт репозитория `hanoi_exchange`.
2. **Framework Preset:** Next.js. **Build Command:** `npm run build` (по умолчанию). **Output:** не трогай (не static export).
3. После первого деплоя скопируй продакшен-URL, например:  
   `https://hanoi-exchange-xxx.vercel.app`  
   (или свой домен после подключения в Vercel **Settings → Domains**).

---

## 3. Переменные окружения на Vercel

**Project → Settings → Environment Variables.** Для **Production** (и при желании **Preview**) добавь:

| Переменная | Значение |
|------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL из Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY` | Secret key (`sb_secret_…`) |
| `TELEGRAM_BOT_TOKEN` | токен бота из [@BotFather](https://t.me/BotFather) — **тот же бот**, у которого открываешь Mini App |
| `TELEGRAM_MODERATOR_CHAT_ID` | _(опционально)_ chat_id пользователя или группы для оповещений о новых заявках. Без него оповещения просто не шлются |
| `NEXT_PUBLIC_MINI_APP_URL` | продакшен-URL Vercel **без** хвостового слэша, например `https://hanoi-exchange-xxx.vercel.app` |
| `ADMIN_USERNAME` | логин админки |
| `ADMIN_PASSWORD` | пароль админки |
| `ADMIN_SESSION_SECRET` | случайная строка **не короче 16 символов** |

После изменения переменных: **Redeploy** последнего деплоя (Deployments → … → Redeploy).

---

## 4. Telegram (BotFather)

1. У бота в BotFather: **Bot Settings** (или команды настройки Mini App) → укажи **URL Mini App** = тот же URL, что и `NEXT_PUBLIC_MINI_APP_URL`, обычно с `/` в конце как в подсказке Telegram:  
   `https://<твой-проект>.vercel.app/`
2. Убедись, что открываешь Mini App **именно этого бота** — иначе `initData` не совпадёт с `TELEGRAM_BOT_TOKEN`.

### 4b. Оповещения модератору о новых заявках (опционально)

После создания заявки сервер шлёт сообщение в Telegram на `TELEGRAM_MODERATOR_CHAT_ID`.

- **Личка модератору:** `chat_id` = числовой user id. Модератор **должен сначала нажать `/start`** боту, иначе Telegram вернёт `403` и сообщение не дойдёт. Узнать свой id можно через [@userinfobot](https://t.me/userinfobot).
- **Группа:** добавь бота в группу. `chat_id` группы обычно **отрицательный** (супергруппы начинаются с `-100…`). Узнать id: переслать сообщение из группы в [@userinfobot](https://t.me/userinfobot) или временно глянуть `https://api.telegram.org/bot<TOKEN>/getUpdates`.
- Используется **тот же** `TELEGRAM_BOT_TOKEN`; дополнительных токенов не нужно.

---

## 5. Проверка после деплоя

Подставь свой домен вместо `https://YOUR.vercel.app`:

- `https://YOUR.vercel.app/api/health` → должен отвечать успешно.
- `https://YOUR.vercel.app/api/supabase/health` → успех, если Supabase и ключи верны.
- `https://YOUR.vercel.app/admin/login` → форма входа; после входа список заявок.

В Telegram: создай заявку → на сайте в `/admin` должна появиться строка (данные в таблице `exchange_orders` в Supabase, **Table Editor** можно глянуть).

---

## 6. Локальная разработка с тем же Supabase

Скопируй те же ключи в `.env.local` в корне проекта (файл в `.gitignore`). Для заявок из Telegram на `localhost` обычно нужен **туннель** (ngrok / cloudflared) и временная смена URL Mini App в BotFather на HTTPS туннеля — иначе Mini App не шлёт валидный `initData` на твой локальный хост.

---

## Краткий чеклист ошибок

| Симптом | Что проверить |
|---------|----------------|
| `/api/supabase/health` 503 | `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`, publishable; миграции в SQL Editor или `db:supabase:push` |
| Заявка не сохраняется | `TELEGRAM_BOT_TOKEN` = бот Mini App; заявка только из Telegram, не из обычного браузера |
| Админка: «неверный логин» при верном пароле | Переменные должны быть в **Production** (не только Preview). После добавления — **Redeploy**. Имена ровно: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (≥16). Без лишних кавычек в значении. |
| Cookie админки не держится | HTTPS на Vercel ок; на `localhost` — ок с `secure` в dev |
