# Local Clean-Run and Test Runbook

The local candidate uses only fictional fixtures and local PostgreSQL. It must not be started against production data.

## Start with the isolated Compose test stack

```bash
npm ci
podman compose -f docker-compose.test.yml up -d db
until pg_isready -h 127.0.0.1 -p 55436 -U caritas -d caritas; do sleep 2; done
DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55436/caritas npm run db:migrate
DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55436/caritas \
  ALLOW_SYNTHETIC_SEED=true npm run db:seed
podman compose -f docker-compose.test.yml up -d --build app
```

Open `http://127.0.0.1:3001`. This stack uses a separate database on loopback
port 55436 and synthetic-auth/local-mail settings that cannot be used by the
production Compose file.

Run checks against the test database and UI:

```bash
npm run lint
npm run type-check
npm test
DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55436/caritas npm run test:integration
DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55436/caritas \
  PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001 npm run test:e2e -- --workers=1
```

`migrate` is a one-shot service dependency and runs automatically in this
stack. Seed only through the explicit local command above. Stop without
deleting synthetic volumes using
`podman compose -f docker-compose.test.yml down`. Use `down --volumes` only
after confirming this is the disposable test project.

## Fictional fixture accounts

| Role | Email | Password |
|---|---|---|
| Buyer | `buyer@example.test` | `fixture-only-password` |
| Provider | `provider@example.test` | `fixture-only-password` |
| Staff moderator | `staff@example.test` | `fixture-only-password` |
| Assisted support | `support@example.test` | `fixture-only-password` |

These accounts exist only in the synthetic local seed. Do not use them in a public deployment.

## Local account lifecycle

Set `ENABLE_SYNTHETIC_AUTH=true` only in the isolated local test environment to
enable registration, verification and password recovery for `@example.test`
accounts. Verification and recovery links are recorded in PostgreSQL's
`local_mail` table; there is no outbound mail delivery. Tokens expire and can
be consumed only once. Provider registration is limited to wards marked
synthetic by the imported fixture.

Production account email delivery uses the configured SMTP adapter and remains
blocked until an owner-provided relay/sender is verified. Synthetic local mail
capture is test-only. Production staff TOTP MFA, secure staff provisioning and
DB-backed authentication/sensitive-action rate limits are implemented locally;
live staff policy and authenticator verification remain owner tasks.
Do not enable synthetic account registration or use local mail capture for real
accounts.
Account deactivation invalidates the application session, deactivates the provider
profile and removes its listings from public view in one database transaction.

The commands above use a separate loopback-only database and pass its URL to
integration and browser tests. Do not substitute a production database. For
reproducible results, use a fresh Compose project name and unused
`TEST_DB_PORT`/`TEST_APP_PORT` values, then migrate and explicitly seed that
project before starting the browser suite.

## Health and readiness

- `/api/health` reports process liveness and is not a database check.
- `/api/ready` verifies environment configuration and database access; it returns HTTP 503 when not ready and sets `Cache-Control: no-store`.
- Production startup configuration requires HTTPS, an operator-provided secret
  of at least 40 characters, `MAIL_ADAPTER=smtp`, and complete SMTP settings.
  This validates configuration only; live SMTP delivery is not tested here.
  The account lifecycle remains blocked until the owner sender is verified.
  Synthetic auth
  and seed flags must be explicitly false.

## Freshness and media

- Goods default to 7 configurable trial days via `GOODS_FRESHNESS_DAYS`; services default to 30 via `SERVICE_FRESHNESS_DAYS`.
- Invalid freshness values fail startup policy validation.
- Listing photos are private/quarantined by default, limited to JPEG/PNG up to 5 MB, metadata-stripped, and public delivery requires staff approval plus public listing eligibility.

## Leaflet, CARTO and live basemap keys

- `/map` uses Leaflet and React Leaflet. The default CARTO Voyager tile template
  is `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png`.
- Set `NEXT_PUBLIC_MAP_API_KEY` in `.env.production` or the container runtime
  environment. Set `NEXT_PUBLIC_MAP_TILE_URL` to override the provider URL.
  Restart the app container after changing map settings; a key change does not
  require rebuilding the application image because `/api/map-config` reads
  runtime environment values.
- The basemap key is browser-visible and is not a server secret. Restrict and
  quota it according to the provider's supported controls.
- Missing keys, invalid URLs, tile errors or quota failures show "Map
  unavailable" while `/catalogue`, `/api/listings` and text discovery continue
  to work.
- Live tiles require internet access and external provider terms. OSM/CARTO
  attribution is linked and visible. Live CARTO access, key restrictions and
  live quota behavior are not verified until the owner supplies and tests a key.
- Deterministic test tiles require `NEXT_PUBLIC_MAP_ENABLE_TEST_TILES=true` and
  `NEXT_PUBLIC_MAP_TEST_TILE_URL=/test-tiles/{z}/{x}/{y}.png`. The test route
  is rejected in `APP_ENV=production`.

Provider-pin locations are private selected coordinates. Real listings keep
public markers disabled until a precision/public-consent policy is approved.
Synthetic seed listings may demonstrate clearly labelled public markers only.

## Single-server production Compose handoff

The production stack is `docker-compose.production.yml`, separate from
`docker-compose.test.yml`. It contains the standalone Next.js app, PostgreSQL
16.11 Alpine, and a one-shot PostgreSQL migration service. Node 20.20 Alpine is
the app base. There is no separate worker, scheduler, object-store, or mail
container in the package. SMTP delivery uses an application transport and
requires an owner-approved outbound relay and sender configuration. Production
registration/recovery remain blocked until live delivery is verified.

The app publishes only `127.0.0.1:3000`; PostgreSQL has no host-published
port. Both services use a private bridge network. Persistent named volumes
store database files and media (`caritas_db`, `caritas_media` after Compose
project prefixing). Media remains private/quarantined; the mount is writable
by the non-root app user. Container logs are bounded to 10 MiB × five files.

Copy `.env.production.example` to `.env.production`, then inject unique
operator-managed secrets and values. Compose fails closed on missing
interpolated DB, canonical HTTPS URL, or application secret. Production
overrides environment variables to enforce `APP_ENV=production`,
`ENABLE_SYNTHETIC_AUTH=false`, `ALLOW_SYNTHETIC_SEED=false`, and
`MAIL_ADAPTER=smtp`. Never use test credentials or local mail in this stack.
The configuration flag does not enable sending: the production mail adapter
is missing, so do not accept live account registrations or claim that recovery
works in production.

```bash
docker compose --env-file .env.production -f docker-compose.production.yml config --quiet
docker compose --env-file .env.production -f docker-compose.production.yml build app
docker compose --env-file .env.production -f docker-compose.production.yml up -d db
docker compose --env-file .env.production -f docker-compose.production.yml up migrate
docker compose --env-file .env.production -f docker-compose.production.yml up -d app
docker compose --env-file .env.production -f docker-compose.production.yml ps
curl --fail http://127.0.0.1:3000/api/ready
```

The DB health check gates migration; app startup waits for DB health and
successful migration. A migration failure exits nonzero and leaves the app
unstarted. The app health check uses `/api/ready`, which checks DB and required
schema rather than merely the process.

An owner-managed reverse proxy on the same host connects to
`http://127.0.0.1:3000`; set `NEXTAUTH_URL` to the canonical public HTTPS origin.
The proxy terminates TLS and must overwrite trusted `Host` and
`X-Forwarded-Proto: https` values rather than forwarding client-supplied
values. Verify HTTPS redirects, secure auth cookies, and canonical HTTPS
verification/recovery links before accepting users. This project does not
configure DNS, obtain certificates, or expose the service publicly.

For backup, stop app writes, produce a PostgreSQL custom-format dump, and
archive the media volume while stopped. Restore both into a separate Compose
project with fresh volumes; do not overwrite the source. Follow the
copy/pasteable commands, database migration order, rollback assumptions,
monitoring, disk, SMTP and secret-rotation guidance in
[`DEPLOYMENT-HANDOFF.md`](DEPLOYMENT-HANDOFF.md). Validate the restored
application with public discovery, a protected user route and approved versus
quarantined media; row counts alone are insufficient.

No hosting, live SMTP delivery verification, live staff MFA acceptance,
live CARTO key/tile verification, public marker precision/consent authority,
privacy or retention authority, authoritative ward
coverage, SD-11 decision, or public pilot permission is established by this
container package.
