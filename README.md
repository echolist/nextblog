# NextBlog MVP

WordPress-like blog MVP built with Next.js, PostgreSQL, Prisma, and Tailwind CSS. UI labels include English/Indonesian wording where applicable.

## Prerequisites / Prasyarat

- Node.js 20+ and npm
- Docker Desktop, started and using the Linux container engine
- Git (optional)

> **Known limitation:** Docker Desktop must be started before PostgreSQL or database commands can work. This repository does not provide an external database fallback.

## Secure local environment / Konfigurasi aman

1. Create a local environment file; never commit it:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`.

2. Set these values in `.env` without publishing them:

   - `DATABASE_URL`: the local PostgreSQL connection string for the Compose database.
   - `ADMIN_EMAIL`: your administrator email.
   - `ADMIN_PASSWORD`: a strong, unique password used only locally by the seed.
   - `AUTH_SECRET`: a long random signing secret. Generate one with `openssl rand -base64 32` or another trusted password/secret generator.

   The seed refuses to run when `ADMIN_PASSWORD` is missing. Do not put passwords, tokens, or generated secrets in this README, source control, screenshots, or issue reports. Keep `.env` private and use a different secret/password outside local development.

## Start PostgreSQL / Jalankan PostgreSQL

From the repository root (`D:/nextBlog`):

```bash
docker compose up -d db
```

The Compose service is `db`, using PostgreSQL 16 and port `5432`, with data stored in the `nextblog-data` volume. Stop it with:

```bash
docker compose down
```

To remove the local database volume as well (destructive):

```bash
docker compose down -v
```

## Database setup / Setup database

After Docker Desktop is running and PostgreSQL is ready:

```bash
npm install
npm run db:migrate
npm run db:seed
```

- `npm run db:migrate` runs `prisma migrate dev` using the checked-in MVP migration.
- `npm run db:seed` runs `tsx prisma/seed.ts`; it creates default settings, the configured admin account, a General category, and sample menu items.
- The seed does not reveal or document the administrator password; supply `ADMIN_PASSWORD` privately in `.env`.

## Development, production, and tests

```bash
npm run dev       # Next.js development server
npm run build     # Prisma Client generation + production build
npm run start     # serve the production build (run build first)
npm test          # Node test runner
```

The application is available at `http://localhost:3000` during development. The production server uses the same port unless configured otherwise by Next.js.

## Roles / Peran admin

Roles are ordered `ADMIN` > `EDITOR` > `AUTHOR`:

- **ADMIN**: full dashboard access, including settings and menu management; can manage posts, pages, and categories.
- **EDITOR**: can manage posts, pages, and categories; cannot manage site settings or navigation menu.
- **AUTHOR**: can create and manage their own posts; cannot manage pages, categories, settings, or navigation menu.

## Routes and features / Rute dan fitur

### Public

- `/` — home headline/settings, published-post listing, search, and pagination.
- `/<post-slug>` — published post detail.
- `/page/<page-slug>` — page detail.
- `/login` — dashboard login.

### Dashboard

- `/dashboard` — WordPress-style posts list: search (title/slug), status/category/author filters, and pagination (10/20/50 per page) kept in URL query params; row actions Edit/View/Delete. Pure filter logic in `lib/post-filters.ts`, covered by `test/dashboard-posts-list.test.mjs`.
- `/dashboard/posts/new` and `/dashboard/posts/<id>` — create/edit/delete posts with draft, published, and scheduled statuses, excerpts, images, categories, and author ownership.
- `/dashboard/pages/new` and `/dashboard/pages/<id>` — create/edit/delete pages with draft, published, and scheduled statuses.
- `/dashboard/categories` — category CRUD (ADMIN/EDITOR).
- `/dashboard/menu` — navigation menu management and ordering (ADMIN).
- `/dashboard/settings` — site/theme/home settings (ADMIN).

### API

Authentication: `/api/auth/login`, `/api/auth/logout`

Content and administration: `/api/posts`, `/api/posts/<id>`, `/api/posts/search`, `/api/pages`, `/api/pages/<id>`, `/api/categories`, `/api/categories/<id>`, `/api/menu`, `/api/menu/<id>`, `/api/settings`.

All privileged API operations require the authenticated role described above.

## Verified repository commands

Verified against `package.json`, `docker-compose.yml`, Prisma schema/migration, and the actual route tree. `npm test` passes all 93 tests. `npx tsc --noEmit` exits 0. `npm run build` completes successfully. Database migration and seed were **not** run here because Docker Desktop was unavailable; run them locally after starting Docker Desktop and configuring `.env`.
