# E-Commerce Mini-App

A product catalog built with Next.js, NestJS, and PostgreSQL.

## Running locally (Docker)

```bash
git clone https://github.com/minthuskubbs/ecommerce-mini-app.git
cd ecommerce-mini-app
docker-compose up --build
```

| Service  | URL                       |
| -------- | ------------------------- |
| Frontend | http://localhost:3000     |
| Backend  | http://localhost:4000/api |

Demo credentials are seeded on first boot:
- **Email:** `demo@example.com`
- **Password:** `Password123!`

---

## Running locally (without Docker)

**Requirements:** Node 20+, PostgreSQL 14+

**Backend**
```bash
cd backend
cp .env.example .env   # update DATABASE_URL with your credentials
npm install
npm run start:dev
```

**Frontend**
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

---

## Architecture

### Authentication

**JWT in an `httpOnly` cookie** — the token never touches JavaScript, so it can't be stolen via XSS. The cookie has a 7-day TTL which covers the persistent session requirement (survives browser restart). The 30-minute inactivity timeout is a separate concern handled on the frontend: a timer resets on any user activity and calls `POST /auth/logout` when it fires.

**Brute-force protection** is handled by `@nestjs/throttler` — 5 failed attempts per IP locks the login endpoint for 15 minutes. The login path also runs `bcrypt` even when the email doesn't exist, so response time doesn't reveal which emails are registered.

### Infinite Scroll

Uses the native `IntersectionObserver` API with a `rootMargin` of `200px` so the next page starts loading before the user reaches the bottom. The observer is created once on mount and reads the latest `onLoadMore` callback through a ref — this avoids the common mistake of recreating the observer on every render.

When the user changes page size, a `key` prop change remounts the scroll container, which resets everything and triggers a fresh page-1 fetch cleanly.

### Pagination

Offset-based with `page` and `limit` query params. The backend enforces `limit` between 5 and 50 via class-validator — the frontend dropdown shows valid options but the API validates independently.

### Database

TypeORM with `synchronize: true` in development. The app seeds 200 products and a demo user on first boot via `OnApplicationBootstrap` — no manual migration or seed step needed.

### CI

GitHub Actions runs on every push to `main` and on PRs. Backend and frontend jobs run in parallel: install → build (backend), install → lint → build (frontend).
