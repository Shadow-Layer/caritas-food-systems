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
# Enable local-only synthetic account registration and mail capture for UI testing.
sed -i 's/^ENABLE_SYNTHETIC_AUTH=false$/ENABLE_SYNTHETIC_AUTH=true/' .env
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

## Local account lifecycle

Set `ENABLE_SYNTHETIC_AUTH=true` only in a local development environment to enable
registration, verification and password recovery for `@example.test` accounts.
Verification and recovery links are recorded in PostgreSQL's `local_mail` table;
there is no outbound mail delivery. Tokens expire and can be consumed only once.
Provider registration is limited to wards marked synthetic by the imported fixture.

Production MFA and production mail delivery remain blocked pending security,
privacy, delivery-provider, retention and operational decisions. Do not enable
synthetic account registration or use this local mail capture for real accounts.
Account deactivation invalidates the application session, deactivates the provider
profile and removes its listings from public view in one database transaction.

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

## Health and readiness

- `/api/health` reports process liveness and is not a database check.
- `/api/ready` verifies environment configuration and database access; it returns HTTP 503 when not ready and sets `Cache-Control: no-store`.
- Production must use HTTPS, a secret of at least 32 characters and a valid `NEXTAUTH_URL`. Synthetic auth and synthetic seed guards must remain disabled outside local development.

## Freshness and media

- Goods default to 7 configurable trial days via `GOODS_FRESHNESS_DAYS`; services default to 30 via `SERVICE_FRESHNESS_DAYS`.
- Invalid freshness values fail startup policy validation.
- Listing photos are private/quarantined by default, limited to JPEG/PNG up to 5 MB, metadata-stripped, and public delivery requires staff approval plus public listing eligibility.
