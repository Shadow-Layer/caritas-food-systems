# Local Compose release-candidate verification follow-up

**Run date:** 2026-12-12  
**Repository:** `Shadow-Layer/caritas-food-systems`  
**Branch/base:** `main`, `e20855d1fdd945beb433680eb6785beef36e6165`  
**Revision qualification:** all current changes were uncommitted during these
checks. Results apply to that worktree based on the stated commit, not to the
bare commit and not to a GitHub Actions run. No commit was created or pushed.
**Data boundary:** disposable PostgreSQL projects and fictional fixtures only;
no real personal data or production credentials.

> **Historical evidence:** this report predates migration
> `010-real-listing-map.sql` and the Leaflet/CARTO implementation. Use
> `docs/evidence/2026-12-14-real-map-location.md` for current map/location
> verification counts and blockers.

This date/revision context applies to each requirement row in
[`CDFSP-RTM-001-v0.2.csv`](../implementation-governance/CDFSP-RTM-001-v0.2.csv).
Per-row status and evidence links remain in its `Execution status` and `Actual
evidence` columns; rows marked blocked or not applicable do not imply an
implementation path exists.

## Clean build and test commands

The original clean run used Compose project `caritas-release`, empty project
database/media volumes, host ports 55440/3005, PostgreSQL 16.11 Alpine, Node
20.20 Alpine and Next.js 15.5.29. Migrations ran before the app; the seed was
invoked explicitly and guarded as synthetic. After the review fixes, the image
was rebuilt and the suites below rerun against that project's existing seeded
volumes. The latest counts therefore verify the corrected worktree and rebuilt
app, but are not a second empty-volume checkout run.

```bash
TEST_DB_PORT=55440 TEST_APP_PORT=3005 \
  podman compose -p caritas-release -f docker-compose.test.yml up -d db
DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55440/caritas npm run db:migrate
DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55440/caritas \
  ALLOW_SYNTHETIC_SEED=true npm run db:seed
TEST_DB_PORT=55440 TEST_APP_PORT=3005 \
  podman compose -p caritas-release -f docker-compose.test.yml up -d --build app
curl --fail http://127.0.0.1:3005/api/ready
```

Results on that fresh project:

| Check | Command | Result |
|---|---|---|
| Lint | `npm run lint` | Passed; Next.js printed its existing `next lint` deprecation notice, no lint errors. |
| Type check | `npm run type-check` | Passed. |
| Unit | `npm test` | 53 passed, 0 failed, 0 skipped. |
| PostgreSQL integration | `DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55440/caritas npm run test:integration` | 5 passed, 0 failed, 0 skipped. |
| Browser journeys | `DATABASE_URL=postgresql://caritas:caritas-test-only@127.0.0.1:55440/caritas PLAYWRIGHT_BASE_URL=http://127.0.0.1:3005 npm run test:e2e -- --workers=1` | 21 passed, 0 failed, 0 skipped, Chromium at 360×800. |
| Dependency audit | `npm audit --audit-level=moderate` | 0 vulnerabilities reported. |
| Production image build | performed by Compose app build | Passed; standalone app image built and ran as UID 1000 (`node`). |
| Readiness | `curl --fail http://127.0.0.1:3005/api/ready` | HTTP 200, schema-aware readiness. |

The guest browser test filters synthetic goats by Rushinga / synthetic ward 1,
opens the goat detail, then filters services by Mbire / synthetic ward 1.
The service fixture is deliberately in Mbire; neither fixture implies verified
ward coverage.

## Review regression fixes

The follow-up review exposed and reproduced three defects before fixing them:
unsupported `APP_ENV` values (including `staging`) bypassed production
validation; staff media preview rejected legacy `.stripped` storage keys; and
the staff photo queue's newest-100 limit could hide older quarantined media.
`tests/unit/environment.test.ts` now covers unsupported values and preserves
the explicit synthetic `APP_ENV=ci` path. `lib/media-storage.ts` exports a
strict UUID-based storage-key validator that permits current `.jpg`/`.png`
and legacy `.stripped` keys without accepting paths; the staff preview route
uses it. The staff queue now includes every quarantined row plus the latest
100 non-quarantined rows. `tests/unit/media-storage.test.ts` covers key
validation, and `tests/e2e/media-ui.spec.ts` creates an older quarantined row
and 101 newer approved rows, then asserts the old row is visible through the
staff UI. Legacy key validation does not migrate files from any prior storage
directory; no historical media migration was performed.

The rebuilt production image also rejected `APP_ENV=staging` at startup (exit
1, `APP_ENV must be production, development, or ci`); the synthetic test app
with explicit `APP_ENV=ci` remained healthy:

```bash
podman run --rm --entrypoint node \
  -e NODE_ENV=production -e APP_ENV=staging \
  -e DATABASE_URL=postgresql://127.0.0.1/caritas \
  caritas-release-app:latest scripts/validate-runtime-env.mjs
```

  ## Account and staff security follow-up

  The account-security slice now includes production registration/recovery routing,
  SMTP transport configuration, DB-backed authentication and sensitive-action
  rate limits, encrypted TOTP staff secrets, staff MFA enrollment, and
  administrator-only staff provisioning. The synthetic test profile preserves
  `@example.test` isolation and local mail capture; production rejects synthetic
  accounts, synthetic seeds and local mail.

  The registration page and API share a ward-class policy: synthetic mode lists
  synthetic wards, while production mode lists authoritative wards. Because no
  authoritative register is supplied, production provider registration safely
  has no synthetic ward options rather than leaking or mixing fixtures.

  Browser tests now prove staff MFA enrollment and administrator staff
  provisioning through visible UI controls. Staff mutations require a
  MFA-verified session outside synthetic mode. Production SMTP delivery itself
  was not attempted and remains an owner/hosting verification; no live sender or
  real account was used.

  ## Offline synthetic GIS follow-up

  The app now provides `/map`, implemented with an offline SVG and no third-party
  tile or map SDK dependency. It includes pan/zoom/reset controls, district and
  ward filters, and ward-level drill-down links to listings returned by the same
  `searchPublicListings` eligibility projection used by text discovery. The
  overlay is explicitly labelled synthetic and uses no official boundary,
  household, farm or precise coordinate data. Browser test
  `guest can use the offline synthetic map and drill down to an eligible listing`
  proves a Rushinga/ward/category map filter opens the goat listing.

  Real district geometry and authoritative ward overlays remain blocked until
  the owner supplies a verified register with source and publication rights.

Both new regressions were observed failing before the fixes and passed after.
The image build completed, but its first Compose restart command omitted the
existing test project's port overrides and exited when it collided with port
55436. No volume was deleted. Re-running Compose with `TEST_DB_PORT=55440` and
`TEST_APP_PORT=3005` started the rebuilt app; readiness and all suites then
passed. This was an existing seeded synthetic project, not a second clean
empty-volume checkout.

## Production-image smoke and Compose limitation

Production Compose syntax was checked with disposable placeholder settings;
the temporary `.env.production` file was removed. The production-built image
was then run with fail-closed production flags, dummy mail settings, the
synthetic test database and loopback-only port 3006. `/api/health`,
`/api/ready` and `/catalogue` each returned HTTP 200; the runtime UID was 1000.
No SMTP connection or message delivery was attempted. This demonstrates image
startup and schema readiness, not production account readiness.

The production Compose runtime itself could not be exercised in this
environment: `docker compose` failed because no Docker daemon/socket is
available. The local Podman Compose provider rejected the Docker `local` log
driver (`invalid log driver: invalid argument`) when creating its DB container.
Only the exact empty `caritas-prod-smoke` volume and network from that attempt
were removed. Thus Docker Engine production-stack startup remains unverified;
the clean synthetic Compose stack and production-built image did start.

## Container recreation and backup/restore

On the synthetic `caritas-final` project, the app and DB containers were
force-recreated without deleting named volumes. `/api/ready` stayed HTTP 200;
three synthetic media rows remained; approved media returned 200 and
quarantined media returned 404.

With the source app stopped to quiesce writes, PostgreSQL and the persistent
media volume were backed up to temporary local artifacts:

```bash
podman exec caritas-final-db-1 pg_dump -U caritas -d caritas -Fc \
  > /tmp/caritas-rc-evidence/final-db.dump
podman run --rm -v caritas-final_caritas_test_media:/data:ro \
  --entrypoint tar docker.io/library/alpine:3.22 -C /data -czf - . \
  > /tmp/caritas-rc-evidence/final-media.tar.gz
```

The database was restored with `pg_restore --no-owner` into the newly created
`caritas-final-restore` PostgreSQL volume; the media archive was extracted into
that project's fresh media volume. The restored app produced:

| Restored check | Result |
|---|---|
| `/api/ready` | HTTP 200 |
| `/catalogue` | HTTP 200 |
| `/api/listings/goat-1` | HTTP 200 |
| Approved synthetic media | HTTP 200 |
| Quarantined synthetic media | HTTP 404 |
| Withdrawn synthetic media | HTTP 404 |
| Protected buyer/provider inbox UI journey | 1 Playwright test passed (`tests/e2e/chat-ui.spec.ts`) |

The backup files contain only synthetic test data; they are local, uncommitted
artifacts, not release media or a production backup. No restore was performed
over the source project.

## Journey results

| Journey | Local result | Evidence / limit |
|---|---|---|
| J01 guest discovery | Passed for synthetic catalogue | Browser test covers district/ward/category filtering, goat detail, and a service; no map and no authoritative coverage claim. |
| J02 account/provider/staff listing | Passed for synthetic UI flow | Registration/recovery UI and provider submit/edit, staff review/correction, guest visibility, reconfirmation and withdrawal are in `tests/e2e/catalogue.spec.ts`. Production email and staff MFA remain blocked. |
| J03 enquiry/chat | Core UI passed; policy edges partial | `tests/e2e/chat-ui.spec.ts` exercises request, provider acceptance, participant messages and decline. Expiry/replay and some denial cases also use API or direct synthetic fixture setup. |
| J04 assisted enquiry | Passed for synthetic UI flow | Support authority creation, withdrawal and case closure now use visible controls in `tests/e2e/catalogue.spec.ts`; no real support availability is claimed. |
| J05 reviews/reports/forum | Passed for synthetic UI flow | Review create/edit, provider reply, private report submission/triage, forum post and staff moderation use visible controls in `tests/e2e/catalogue.spec.ts`. |
| J06 media | Passed for synthetic UI flow | `tests/e2e/media-ui.spec.ts` covers provider upload, staff quarantine preview, approval, withdrawal and public delivery restrictions, including reachability of an older quarantine row after 101 newer media rows. |
| J07 withdrawal/expiry | Partial | UI reconfirmation/withdrawal and integration expiry visibility pass. Expiry uses synthetic fixture manipulation, not a controlled-clock browser journey; no scheduler-failure execution exists. |
| J08 governance handover | Blocked | No appointed institutional acceptance authority or required approvals are evidenced. |

The test edits in this follow-up replace direct API setup with the support form
for assisted-case creation and with user-facing forms for review creation and
forum posting. The previously API-created review/forum post assertions now
exercise the same UI-recorded rows through provider/staff controls.

## CI, security and external checks

- The historical Actions run `49015162001` is not a pass. Its browser job did
  not set `ENABLE_SYNTHETIC_AUTH=true`, causing registration tests to receive
  503; a separate moderation assertion depended on transient text. The
  workflow now supplies isolated synthetic auth/local mail and serializes
  Playwright. No push or remote dispatch was authorized, so exact-commit CI is
  **pending**.
- `npm audit --audit-level=moderate` passed; a dedicated secret scanner
  (including Git history) was unavailable/not run.
- No real low-end Android device or measured constrained-network profile was
  used; the 360×800 browser viewport is emulation only.
- No HTTPS proxy/TLS certificate test was run. DNS, certificate issuance,
  public exposure and live HTTPS verification remain owner tasks.
- Production SMTP delivery and live sender verification remain unverified;
  the SMTP transport and staff MFA/provisioning/rate-limit implementation
  exist, but live email/TOTP/hosting behavior has not been accepted.

## Release assessment

The local single-server Compose test package, application image, account/security
implementation and main synthetic
UI journeys, and a separate-volume DB+media restore have passed. This remains
an **incomplete local release candidate**, not production-ready and not
permission to launch. Public launch still requires at least: production mail
implementation and verification; staff MFA, provisioning and rate limits;
the requested interactive GIS map and lawful boundary data; owner decision on
SD-11; authoritative ward data and rights; privacy/retention authority;
staffing/safeguarding; owner HTTPS verification; exact-commit CI; dedicated
secret scanning; and Caritas acceptance/public-pilot authority.
