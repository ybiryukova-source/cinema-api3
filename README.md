# Cinema API

REST API для керування фільмами, кінозалами, сеансами та бронюваннями.

**Технології:** NestJS, TypeScript, MongoDB, Mongoose, Docker.

## Встановлення та запуск

1. Встановити залежності:

```bash
npm install
```

2. Створити файл `.env` у корені проєкту:

```env
PORT=3000
MONGODB_URI=mongodb://cinema_user:cinema_password@localhost:27017/cinema?authSource=admin
```

3. Запустити MongoDB:

```bash
docker compose up -d
```

4. Запустити API:

```bash
npm run start:dev
```

API доступне за адресою: `http://localhost:3000`

## Тестові дані

Для заповнення бази даних тестовими записами:

```bash
npm run seed
```

## Swagger

Документація API: `http://localhost:3000/docs`

## Структура бази даних

База даних містить три колекції:

- `films` — фільми.
- `halls` — кінозали.
- `showings` — сеанси, місця та вбудовані бронювання.

Бронювання зберігаються всередині документів `showings`, а не в окремій колекції.

Ціни зберігаються в копійках.