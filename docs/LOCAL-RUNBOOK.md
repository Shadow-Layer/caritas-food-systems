# Local Clean-Run and Test Runbook

The local candidate uses only fictional fixtures and local PostgreSQL. It must not be started against production data.

## Start with Podman/PostgreSQL

```bash
podman run -d --name caritas-postgres \
  -e POSTGRES_DB=caritas \
  -e POSTGRES_USER=caritas \
  -e POSTGRES_PASSWORD=caritas \
  -p 127.0.0.1:5432:5432 \
  docker.io/library/postgres:16-alpine

npm ci
npm run db:migrate
DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:5432/caritas \
  ALLOW_SYNTHETIC_SEED=true npm run db:seed
cp .env.example .env
npm run dev
```

Open `http://127.0.0.1:3000`.

Docker Compose is also provided:

```bash
docker compose up -d postgres
npm run db:migrate
npm run db:seed
npm run dev
```

## Fictional fixture accounts

| Role | Email | Password |
|---|---|---|
| Buyer | `buyer@example.test` | `fixture-only-password` |
| Provider | `provider@example.test` | `fixture-only-password` |
| Staff moderator | `staff@example.test` | `fixture-only-password` |
| Assisted support | `support@example.test` | `fixture-only-password` |

These accounts exist only in the synthetic local seed. Do not use them in a public deployment.

## Verification

```bash
npm test
npm run test:integration
npm run type-check
npm run lint
npx playwright install chromium
NEXTAUTH_SECRET=local-runtime-only \
NEXTAUTH_URL=http://127.0.0.1:3000 \
DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:5432/caritas \
  npm run test:e2e
npm run build
NEXTAUTH_SECRET=local-runtime-only DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:5432/caritas npm run start
```
