FROM node:22-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci && npx prisma generate

COPY server ./server
RUN npm prune --omit=dev && chown -R node:node /app

USER node
EXPOSE 4000

# Migrations are idempotent; the external Postgres instance is managed separately.
CMD ["sh", "-c", "npx prisma migrate deploy && node server/index.js"]
