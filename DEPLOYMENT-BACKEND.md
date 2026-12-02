# Backend-only Docker deployment

This setup runs **only the API**. It does not include Postgres, nginx, a frontend, or Cloudflare Tunnel.

Files:

- `docker-compose.backend.yml`
- `docker/backend/Dockerfile`
- `.env.backend.example`

## 1. Configure

```bash
cp .env.backend.example .env.backend
```

Edit `.env.backend`:

- `DATABASE_URL` — external Postgres. For a database on the Docker host:
  `postgresql://user:pass@host.docker.internal:5432/db`
- `JWT_SECRET` — `openssl rand -hex 32`
- `APP_URL` — Cloudflare frontend URL
- `API_PUBLIC_URL` — public API URL used by Cloudflare Tunnel
- `CORS_ORIGINS` — exact frontend origin
- `COOKIE_SECURE=true`
- `SMTP_*`, `CLOUDINARY_*`, `ESEWA_*`
- `API_BIND=127.0.0.1` keeps port 4000 off the public interface
- `API_PORT=4000` is the host port

`.env.backend` is gitignored.

## 2. Build and start

```bash
docker compose -f docker-compose.backend.yml --env-file .env.backend up -d --build
```

Migrations run automatically before the API starts.

Check:

```bash
docker compose -f docker-compose.backend.yml --env-file .env.backend ps
curl http://127.0.0.1:4000/api/health
```

Logs:

```bash
docker compose -f docker-compose.backend.yml --env-file .env.backend logs -f api
```

Stop:

```bash
docker compose -f docker-compose.backend.yml --env-file .env.backend down
```

## 3. Create the superuser

```bash
docker compose -f docker-compose.backend.yml --env-file .env.backend run --rm api npm run db:seed
```

Uses `SUPER_*` from `.env.backend`. No demo accounts are created.

## 4. Cloudflare Tunnel (manual)

Run `cloudflared` yourself on the host, not in this Compose file:

```bash
cloudflared tunnel run --protocol http2 --token <TOKEN>
```

Public hostname in Cloudflare:

```text
api.monusiddhique.com.np → http://localhost:4000
```

Because `API_BIND=127.0.0.1`, the API is reachable from the host tunnel but not directly from the internet.

## 5. Postgres

This Compose stack never publishes port 5432. Keep Postgres private and back it up separately.

If Postgres is remote, change `DATABASE_URL` to its private/public hostname and remove the `extra_hosts` dependency if it is not needed.
