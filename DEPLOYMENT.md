# FOMO Docker deployment

Two isolated containers:

- `web` — React build served by nginx
- `api` — Node/Express + Prisma

Postgres is **not** part of the Compose stack. Use your existing server/Postgres instance.

## 1. Configure

```bash
cp .env.docker.example .env.docker
```

Edit `.env.docker`:

- `DATABASE_URL` — point at your Postgres. If Postgres runs on the Docker host:
  `postgresql://user:pass@host.docker.internal:5432/db`
- `JWT_SECRET` — `openssl rand -hex 32`
- `PUBLIC_API_URL` — browser-facing API URL, e.g. `https://api.example.com`
- `APP_URL` — frontend URL, e.g. `https://example.com`
- `API_PUBLIC_URL` — API URL used in verification emails
- `CORS_ORIGINS` — comma-separated frontend origins
- `SMTP_*`, `CLOUDINARY_*`, `ESEWA_*`
- For HTTPS: `COOKIE_SECURE=true` and `TRUST_PROXY=1`

`.env.docker` is gitignored.

## 2. Build and start

```bash
npm run docker:up
```

Services:

- Frontend: http://localhost:8080
- API: http://localhost:4000
- Health: http://localhost:4000/api/health

Migrations run automatically when the API container starts.

Logs:

```bash
npm run docker:logs
```

Stop:

```bash
npm run docker:down
```

## 3. Create the first superuser

```bash
docker compose --env-file .env.docker run --rm api npm run db:seed
```

This uses `SUPER_*` from `.env.docker`. It does not create demo accounts.

## 4. Frontend API URL

The frontend container writes `/config.js` at startup from `PUBLIC_API_URL`. Changing the API URL only needs a web container restart:

```bash
docker compose --env-file .env.docker up -d --force-recreate web
```

`VITE_API_URL` is optional and only used as a build-time fallback.

## 5. Production notes

- Put nginx/Caddy/Traefik in front of ports `8080` and `4000` with TLS.
- Restrict the API port to the private network or reverse proxy; only the frontend and API public hostnames should be exposed.
- `CORS_ORIGINS` must include the exact frontend origin.
- Back up the external Postgres database separately.
- For the Cloudflare-hosted frontend, set `VITE_API_URL` at build time or serve `config.js` with `window.__FOMO_API_URL__`.
