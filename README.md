# FOMO — full-stack app

React (Vite) + Node/Express + PostgreSQL (Prisma). The UI is your `formwright.html` demo, unchanged;
what's new is a real backend: server-side login, data in Postgres, plan limits enforced on the server,
and public form pages at `/<organization>/<form>`.

## Email verification

New admin accounts are created unverified. Registration sends a 24-hour verification link through SMTP and login is blocked until the email is verified. Configure these in `.env`:

```
APP_URL=https://your-domain.com
SMTP_HOST=...
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM="FOMO <no-reply@your-domain.com>"
```

Without SMTP configuration, local development prints the verification URL and the register screen offers a dev-only verification link.

## URLs

React Router drives the app with real browser URLs:

| URL | Page |
|---|---|
| `/` | Public landing page |
| `/login`, `/register` | Admin auth |
| `/app` | Admin overview |
| `/app/forms`, `/app/responses`, `/app/plan` | Admin workspace |
| `/app/settings` | Organization banner and workspace details |
| `/app/forms/:id/builder` | Form builder |
| `/preview/:id` | Signed-in form preview |
| `/:organization/:form` | Published public form |
| `/admin`, `/admin/admins`, `/admin/audit`, `/admin/log` | Superuser control room |

## Run it (development)

```bash
cp .env.example .env          # then edit DATABASE_URL (use a NEW database name) and JWT_SECRET
npm install
npx prisma migrate dev --name init   # creates the database + tables
npm run db:seed                      # the demo accounts / forms / responses
npm run dev                          # web on :3000, API on :4000
```

Open http://localhost:3000 and sign in with one of the demo logins (shown on the login screen):

| Role | Email | Password |
|---|---|---|
| Superuser | super@fomo.app | super123 |
| Admin (Pro) | avery@studio.co | demo123 |
| Admin (Starter) | noah@coastal.io | demo123 |
| Admin (Scale) | mira@loop.agency | demo123 |
| Admin (suspended) | leo@bright.co | demo123 |

Public form links look like `http://localhost:3000/f/fw8a2` (add `?src=qr` to record the response as a QR scan —
the QR code in the Share dialog already does this).

## Run it (production, single process)

```bash
npm run build
npx prisma migrate deploy
npm run db:seed:minimal            # creates only the superuser from SUPER_* in .env
NODE_ENV=production JWT_SECRET=$(openssl rand -hex 32) npm start
```

Express serves the built app and the API on `PORT` (default 4000). Behind nginx/HTTPS set
`COOKIE_SECURE=true` and `TRUST_PROXY=1`. The server refuses to start in production without a real `JWT_SECRET`.

## Layout

```
server/        Express API (auth, bootstrap, sync, public form + submit, validation, rate limits)
prisma/        schema.prisma + seed.js (the demo dataset)
src/legacy/    the demo UI (app.js + formwright.css) — wired to the API
src/App.jsx    React shell that mounts the UI
scripts/       how src/legacy was generated from formwright.html (not needed at runtime)
```

## How it works

* `GET /api/bootstrap` returns only what the signed-in user may see (admins: own forms + responses; superuser: everything).
* The UI edits data locally exactly like the demo and calls `save()`; a short debounce later it sends only the
  *changes* to `POST /api/sync`. The server re-checks ownership, plan limits (forms per plan), field/answer
  validation and ignores anything the role isn't allowed to change (e.g. superusers can only flip on-air switches).
* Respondents use `POST /api/public/forms/:id/responses` (no login): checks published/paused, owner suspended,
  monthly plan cap, and re-validates every answer against the form definition.
* Passwords are bcrypt-hashed; the session is an httpOnly cookie (JWT, 7 days).

## Plan limits

Defined in two places that must match: `server/config.js` (enforced) and `PLANS` in `src/legacy/app.js` (display).
