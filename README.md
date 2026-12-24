# AnonFeedback

Anonymous project feedback: upload a project, get honest reviews under a mask.

```
Browser ──▶ Next.js (frontend, :3000) ──/api/*──▶ Express (backend, :4000) ──Knex──▶ PostgreSQL
```

- **Frontend:** Next.js 14 (App Router) in the repo root. It never talks to the database: every
  `/api/*` request is forwarded to the Express backend by a rewrite in `next.config.mjs`.
- **Backend:** Express + Knex in [backend/](backend). Migrations and seeds build the whole database.
- **Database:** PostgreSQL. Uploaded files go to local disk (`backend/uploads`) in development.

## First-time setup

1. Have PostgreSQL running.
2. Create the env files:
   - `backend/.env`: copy `backend/.env.example` and put your Postgres password in `DATABASE_URL`.
   - `.env` (root): copy `.env.example` (only holds `BACKEND_URL`, the default works locally).
3. Install, then create the database, run migrations and seeds:

```bash
npm run install:all     # frontend + backend dependencies
npm run db:setup        # create database + knex migrate:latest + seeds
npm run dev:all         # frontend on :3000 and backend on :4000
```

Open http://localhost:3000. To use `/admin`, sign up in the app, then:

```bash
npm run make-admin -- you@example.com
```

## Demo data

`npm run db:setup` also fills a **local** database with demo members, projects in every category (with
images, PDFs and videos), reviews, chat messages and a few reports. Log in as `demo@demo.test` (member),
`admin@demo.test` (admin) or `moderator@demo.test`; the shared password is `DEMO_PASSWORD` in
`backend/seeds/demo/data.js`.

`npm run seed:demo-reset` restores the demo data (your own accounts are left alone). The seed skips
non-local and production databases; set `SEED_DEMO=false` to skip it locally too.

## Email (verification codes and password reset)

Signing up needs a 6 digit code sent by email, and so does a forgotten password (a link). Until SMTP is set
up, both are **printed in the backend console**. To really send them, fill `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` in `backend/.env` (for Gmail: `smtp.gmail.com`, port 465 and an
app password), then restart the backend.

## Database commands (run from the repo root, or inside `backend/` without the prefix)

| Command | What it does |
|---|---|
| `npm run db:setup` | create the database if missing, run all migrations, run seeds |
| `npm run migrate` | apply new migrations only |
| `npm --prefix backend run migrate:rollback` | undo the last batch |
| `npm --prefix backend run migrate:make -- add_something` | create a new migration file |
| `npm --prefix backend run seed` | re-run seeds (idempotent) |
| `npm --prefix backend run db:reset` | **dev only**: drop and rebuild the database from scratch |

Anyone who clones the repo gets the identical database with `npm run db:setup`.

## Structure

```
app/                             pages: address, title and which feature to show, nothing else
features/<name>/                 one folder per part of the site (project, dashboard, messages, auth…)
components/                      shared pieces: ui/ (buttons, fields, dialogs), layout/, person/, project/, chat/
services/                        every call to the backend, by subject (built on lib/api.ts)
hooks/, lib/, types/             shared hooks, helpers and constants, and the API's types
mocks/                           sample data and a stand-in backend (NEXT_PUBLIC_MOCK_API=1)
backend/
  migrations/                      Knex migrations (tables, enums, triggers)
  seeds/                           default chat rooms + local demo data (demo/, assets/)
  src/
    server.js, app.js              Express bootstrap and middleware
    routes/                        auth, me, projects, feedback, rooms, reports, admin, public
    middleware/                    session auth, CSRF origin check, upload, errors
    services/                      auth (argon2, sessions), storage (local disk)
    utils/                         validation, serializers, rate limit, handles
  scripts/                         db-create, db-reset, make-admin
  API.md                           endpoint reference
```

## Moving to production

- Set `DATABASE_URL` for the production Postgres and run `npm run db:setup` against it.
- Set `FRONTEND_ORIGIN` (backend) and `BACKEND_URL` (frontend) to the real URLs; use HTTPS so the
  session cookie is `Secure`.
- Replace `backend/src/services/storage.js` (local disk) with S3 / R2; it has three functions.
- Remove `DEMO_BILLING` and the `/me/plan` route; set `subscription_status` from a payment webhook.
- Swap the in-memory rate limiter (`utils/rateLimit.js`) for Redis; set the SMTP_* variables.
