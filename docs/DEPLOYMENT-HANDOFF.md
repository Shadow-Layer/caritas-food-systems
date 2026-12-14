# Single-server deployment handoff

**Scope:** owner-operated Linux staging package only. This is not a public
launch approval. Do not expose the app directly or load real personal data.

## Topology

```text
Owner-managed HTTPS reverse proxy (not included)
  -> host loopback 127.0.0.1:3000
      -> Next.js standalone app (Node 20.20.0 Alpine, non-root)
          -> private Compose bridge -> PostgreSQL 16.11 Alpine
          -> persistent media volume (private/quarantined delivery)

One-shot migration container -> private PostgreSQL
```

Compose project services are `app`, `db`, and `migrate`. The app waits for a
healthy database and successful migrations. PostgreSQL has no published host
port. Production Compose has no synthetic seed, synthetic auth, local mail,
separate scheduler, or object-store service. Named volumes persist DB and
media through container recreation. Container logs are bounded to 10 MiB and
five files. Images are version-pinned; operators should record their resolved
digests for each release. This is a technical single-server package, not a
production account service: live SMTP delivery and owner staff-policy acceptance
remain unverified. SMTP transport, staff TOTP MFA, provisioning and database-backed
rate limits are implemented locally.

## Deploy and operate

1. Provide Docker Engine or Podman Compose on the owner-controlled Linux host.
2. Copy `.env.production.example` to `.env.production`. Set restrictive file
   permissions and inject unique DB, session and SMTP credentials from an
   owner-controlled secret manager. Set the canonical external HTTPS
   `NEXTAUTH_URL` and approved SMTP sender. Keep the environment file out of
   source control and support bundles.
3. Validate and apply, from the repository root:

   ```sh
   docker compose --env-file .env.production -f docker-compose.production.yml config --quiet
   docker compose --env-file .env.production -f docker-compose.production.yml build app
   docker compose --env-file .env.production -f docker-compose.production.yml up -d db
   docker compose --env-file .env.production -f docker-compose.production.yml up migrate
   docker compose --env-file .env.production -f docker-compose.production.yml up -d app
   docker compose --env-file .env.production -f docker-compose.production.yml ps
   curl --fail http://127.0.0.1:3000/api/ready
   ```

`/api/health` is liveness; `/api/ready` requires database access and the
runtime schema. A failed migration exits nonzero and the app dependency does
not start. PostgreSQL data is in `caritas_db`; private media is in
`caritas_media`, each prefixed by the Compose project name. Media is mounted
under `/var/lib/caritas/media`. There are no other application-managed
runtime services.

## Owner's HTTPS checklist

- Keep application port 3000 bound to loopback. Do not open it in a host or
  cloud firewall.
- Configure the owner-managed proxy on the same host to connect to
  `http://127.0.0.1:3000`, terminate HTTPS, redirect HTTP to HTTPS and set
  `Host` and `X-Forwarded-Proto: https` itself. Do not trust client-supplied
  forwarding headers.
- Set `NEXTAUTH_URL` to the canonical public HTTPS origin before starting the
  app. The proxy/DNS/certificate configuration is outside this repository.
- Verify redirects, canonical account-verification/recovery links, and
  `Secure`, `HttpOnly`, and appropriate `SameSite` authentication cookies
  using the actual proxy/TLS route. Verify the app cannot be reached from
  outside the host except through the proxy.
- Do not enable live registration or recovery until the owner-approved SMTP
  relay/sender is configured and verified. Staff TOTP and provisioning are
  implemented but require live owner policy verification.

## Owner map-key configuration

Set `NEXT_PUBLIC_MAP_TILE_URL`, `NEXT_PUBLIC_MAP_API_KEY`,
`NEXT_PUBLIC_MAP_ATTRIBUTION`, and the test-tile flags in `.env.production`.
The default tile template is CARTO Voyager:

```text
https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key={key}
```

Do not commit the key. It is browser-visible and should be restricted/quota
managed by the provider. Restart the app container after changing map
settings; runtime `/api/map-config` reads the container environment, so an
image rebuild is not required for a key-only change.

Live tiles require internet access and provider terms. Visible linked
attribution is for © OpenStreetMap contributors and © CARTO. Missing key,
invalid URL, quota or tile outage shows a fallback while `/catalogue`
continues. Test-tile variables must remain false in production.

## Backup, restore and recovery

For consistency, stop app writes, dump the DB, and archive media while the
app stays stopped. Replace the sample volume prefix with the actual Compose
project name:

```sh
docker compose --env-file .env.production -f docker-compose.production.yml stop app
mkdir -p backups
docker compose --env-file .env.production -f docker-compose.production.yml exec -T db \
  sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > backups/caritas.dump
docker run --rm --user 1000:1000 \
  -v caritas-food-systems_caritas_media:/data:ro alpine:3.22 \
  tar -C /data -czf - . > backups/caritas-media.tar.gz
docker compose --env-file .env.production -f docker-compose.production.yml start app
```

Test restore into a separate project and fresh volumes, never over the source:

```sh
docker compose -p caritas-restore --env-file .env.production \
  -f docker-compose.production.yml up -d db
until docker compose -p caritas-restore --env-file .env.production \
  -f docker-compose.production.yml exec -T db \
  sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'; do sleep 2; done
cat backups/caritas.dump | docker compose -p caritas-restore \
  --env-file .env.production -f docker-compose.production.yml exec -T db \
  sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner'
APP_HOST_PORT=3002 docker compose -p caritas-restore --env-file .env.production \
  -f docker-compose.production.yml up -d app
docker compose -p caritas-restore --env-file .env.production \
  -f docker-compose.production.yml exec -T app \
  sh -c 'tar -C /var/lib/caritas/media -xzf -' < backups/caritas-media.tar.gz
curl --fail http://127.0.0.1:3002/api/ready
```

After restore, verify readiness; anonymous discovery of an eligible listing;
a protected account flow; and that approved media is deliverable while
quarantined media remains private. Do not accept row counts alone. Keep the
restore project away from the public proxy until checks pass. Preserve the
dump, media archive, image digest and restore evidence under the approved
retention/access policy.

Migrations are ordered SQL files, applied by the one-shot service before app
startup. Inspect migration compatibility before upgrading. No automatic
down-migration is provided: rollback means restoring a consistent DB+media
backup into fresh volumes and starting the previous compatible image. Monitor
service health, migration exits, SMTP delivery, backup success and disk use
for logs, database and media. Set an owner-approved retention policy before
handling live accounts or media.

Rotate DB credentials as a coordinated DB-role and app-config change;
rotating `NEXTAUTH_SECRET` can invalidate sessions. Rotate SMTP credentials
and re-test account delivery. Protect backups and secret injection with
operator-managed access control and encryption.

## Release status and owner dependencies

The Compose files and image are technical package work, not an external
deployment. Local clean-image journeys, container recreation and DB+media
restore were exercised on synthetic data; exact-commit CI remains pending.
This package may be considered for an isolated, owner-controlled technical
staging exercise only, with account registration disabled. It is not ready for
live-user staging until production mail delivery, staff MFA/provisioning and
rate limits are implemented. Owner HTTPS verification, privacy/retention
authority, authoritative ward data and rights, an interactive GIS map, SD-11,
staffing, and Caritas acceptance/public release authority remain separate
gates.
