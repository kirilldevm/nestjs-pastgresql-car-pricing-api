# NestJS Car Pricing API

## Overview

A NestJS REST API for used car price reporting and estimation. Users can sign up, sign in/out, create vehicle reports (make, model, year, mileage, location, price), and fetch price estimates based on existing reports. Admins can approve reports.

---

## Tech Stack

| Category        | Technologies                                      |
| --------------- | ------------------------------------------------- |
| **Framework**   | NestJS 11, Express                               |
| **Language**    | TypeScript 5.7                                   |
| **Database**    | PostgreSQL, TypeORM 0.3                           |
| **Auth/Session**| Cookie-based sessions (`cookie-session`), bcrypt  |
| **Validation** | class-validator, ValidationPipe (whitelist)       |
| **Serialization** | class-transformer (expose/exclude)            |
| **Configuration** | @nestjs/config, Joi for env validation         |
| **Testing**     | Jest, Supertest                                  |

---

## Middleware

### `CurrentUserMiddleware`

- Applied to all routes (`*`)
- Reads `userId` from `req.session`, fetches user from DB, sets `req.currentUser`
- Enables downstream guards/controllers to access the authenticated user

---

## Guards

### `AuthGuard`

- Verifies that `req.session?.userId` exists
- Protects routes that require a logged-in user
- Used on: `/auth/whoami`, `/auth/signout`, `/auth/:id`, `/reports` POST, etc.

### `AdminGuard`

- Checks `req.currentUser` is present and `currentUser.admin === true`
- Must be used after routes that populate `currentUser` (AuthGuard or middleware)
- Used with AuthGuard on admin-only endpoints (e.g., approve report)

---

## Interceptors

### `SerializeInterceptor` / `@Serialize(dto)`

- Uses class-transformer `plainToInstance` with `excludeExtraneousValues: true`
- Strips non-exposed fields from responses; only `@Expose()` properties are serialized
- Prevents sensitive data (e.g. password) from leaking in responses

### `CurrentUserInterceptor`

- Registered globally in UsersModule via `APP_INTERCEPTOR`
- Loads current user from session and sets `req.currentUser`
- Provides controller-level current-user population (alternative to middleware)

---

## Custom Decorators

### `@CurrentUser()`

- Parameter decorator that returns `req.currentUser`
- Used to inject the authenticated user into controller handler arguments

---

## Request Flow

1. **cookie-session** (global) — session middleware
2. **ValidationPipe** (global) — validates and transforms body/query params
3. **CurrentUserMiddleware** — populates `req.currentUser` on all routes
4. **Guards** — AuthGuard, AdminGuard
5. **Interceptors** — SerializeInterceptor, CurrentUserInterceptor (global)
6. **Controller handler**

---

## Entities & Relations

| Entity  | Key Fields                                             | Relations     |
| ------- | ------------------------------------------------------ | ------------- |
| **User**| id, email, password, name, admin, timestamps           | one-to-many → Report |
| **Report** | id, make, model, year, mileage, price, lat/long, approved | many-to-one → User |

---

## API Endpoints

| Method | Route            | Auth | Description                   |
| ------ | ---------------- | ---- | ----------------------------- |
| GET    | `/auth`          | ✓    | List users (optional ?email=) |
| GET    | `/auth/whoami`   | ✓    | Current user                  |
| GET    | `/auth/:id`      | ✓    | Get user by ID                |
| POST   | `/auth/signup`   | —    | Register                      |
| POST   | `/auth/signin`   | —    | Log in                        |
| POST   | `/auth/signout`  | ✓    | Log out                       |
| PATCH  | `/auth/:id`      | ✓    | Update user                   |
| DELETE | `/auth/:id`      | ✓    | Remove user                   |
| GET    | `/reports`       | —    | Get price estimate (query)    |
| POST   | `/reports`       | ✓    | Create report                 |
| PATCH  | `/reports/:id`   | ✓ Admin | Approve report             |

---

## Configuration

- **database.config.ts** — PostgreSQL config from env (host, port, username, password, database, synchronize)
- **config.types.ts** — Joi schema for validating required env variables

Create a `.env` file (see `.env.example`) with:

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=car_pricing_api
DB_SYNCHRONIZE=false
```

---

## Setup

```bash
npm install
# Configure .env
npm run start:dev
```

---

## Scripts

| Command          | Description              |
| ---------------- | ------------------------ |
| `npm run start`  | Start app                |
| `npm run start:dev` | Start with watch      |
| `npm run build`  | Build for production     |
| `npm run lint`   | Run ESLint               |
| `npm run test`   | Run unit tests           |
| `npm run test:e2e` | Run E2E tests          |
