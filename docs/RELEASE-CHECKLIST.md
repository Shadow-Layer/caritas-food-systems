# Local Release Candidate Checklist

Evidence below is from the local synthetic-data run recorded in
`docs/evidence/2026-12-12-compose-followup.md`. The tests ran from an
uncommitted worktree based on `e20855d1fdd945beb433680eb6785beef36e6165`;
they are not exact-commit GitHub CI evidence, institutional acceptance, or
public-release authority.

## Local technical verification

- [x] Clean synthetic Compose startup with empty project volumes, migrations, explicit fictional seed, production-built app image and schema-aware readiness.
- [x] Unit tests: 69 passed, 0 skipped (`npm test`).
- [x] PostgreSQL integration tests: 6 passed against the disposable PostgreSQL 16 `caritas-release` project; the latest run reused its already-seeded volume (`npm run test:integration`).
- [x] Browser journeys: 24 passed against the rebuilt app, including visible UI registration/recovery, staff MFA/provisioning, listing submission/moderation, chat, assisted cases, reviews/reports/forum, photo quarantine, provider pin selection, staff private-location review, test-tile map fallback and older-quarantine reachability (`npm run test:e2e -- --workers=1`, Chromium at 360×800).
- [x] Lint and type-check (`npm run lint`; `npm run type-check`). Lint reports the existing `next lint` deprecation notice, with no lint errors.
- [x] Production image build succeeded with Next.js 15.5.29; runtime image runs as non-root `node`.
- [x] Fresh stack liveness/readiness smoke; `/api/ready`, `/catalogue` and public listing detail returned HTTP 200.
- [x] Recreated app and PostgreSQL containers without deleting volumes; readiness remained HTTP 200 and 3 synthetic media records, approved-media delivery and quarantine denial persisted.
- [x] Backed up PostgreSQL and media, restored into a separate Compose project with fresh volumes; readiness/catalogue/listing returned HTTP 200, approved media returned 200, quarantined and withdrawn media returned 404, and a protected buyer/provider UI chat journey passed.
- [x] Production-built image started with fail-closed production settings and disposable placeholders on loopback; health, readiness and catalogue returned HTTP 200, runtime UID was 1000. No SMTP delivery was attempted.
- [x] Dependency audit: `npm audit --audit-level=moderate` reported 0 vulnerabilities.
- [x] Disposable backup/restore smoke: PostgreSQL listing counts restored `2:2`; restored `listing_locations` table count was `0:0` after synthetic browser rows were cleaned.
- [x] Production Compose syntax validated using disposable placeholders; no real credentials were used.
- [x] Review regressions reproduced then fixed: the production image rejects unsupported `APP_ENV`; staff preview accepts safe legacy `.stripped` keys; every quarantined media row remains reachable in the staff queue. Latest suite counts apply to a rebuilt app on the existing seeded test volumes, not a second empty-volume checkout run.
- [ ] Production Compose runtime on Docker Engine: not run because no Docker daemon/socket is available. Podman Compose rejected Docker's `local` logging driver; only the exact empty smoke volume/network were removed. The production image itself was smoke-tested separately.
- [ ] Dedicated secret scan including Git history: not run.
- [ ] Exact-commit GitHub Actions run: pending; no push or remote dispatch was authorized.
- [ ] Real-device or measured constrained-network test: not run; 360×800 Chromium is emulation only.
- [ ] Public HTTPS/TLS proxy test: not run; DNS, certificates and public exposure remain owner-controlled.
- [ ] Live CARTO key/tile verification: test tiles and unavailable-key states pass locally; the owner must configure key restrictions/quota and verify live external tile access.

## Open before public/live readiness

- [ ] Production account SMTP delivery and live sender verification: SMTP transport is implemented and production configuration is fail-closed; no live relay or email delivery was verified.
- [ ] Production staff MFA acceptance: TOTP enrollment, encrypted secrets, staff provisioning and MFA-gated privileged mutations are implemented and browser-tested; live staff provisioning and authenticator policy remain to verify in the owner environment.
- [ ] Operational logging/retention controls, scheduler/monitoring and incident/recovery operations.
- [x] Optional-media UI and technical pipeline: private storage, metadata stripping, quarantine, staff approval and withdrawal are browser-tested; approved storage/retention/operational policy remains open.
- [ ] Authoritative application GIS and public marker precision remain blocked. Leaflet/CARTO integration, optional wards, independent districts and private confirmed pins are implemented and browser-tested. Real district boundaries, verified ward register rights and a safe public marker policy require approval.
- [ ] Complete authoritative ward register for Rushinga and Mbire, verified provenance/rights, and evidence of coverage; the two local wards are fictional fixtures.
- [ ] Owner-approved SD-11 withdrawal/no-route/cache policy; the local channel-only behavior is provisional.
- [ ] Named institutional sponsor, receiving entity, accountable roles and acceptance authority.
- [ ] Qualified privacy/legal decision, lawful-processing basis, approved notice and retention rules.
- [ ] Staffed support, moderation, escalation and backup roster.
- [ ] Production hosting, HTTPS, monitoring, incident response, backup objectives and cost.
- [ ] G3 public-pilot authority and G4 continuation/stop decision.
- [ ] Third-party source/dependency/asset obligations reviewed before redistribution.

The Compose package is a locally verified single-server staging artifact only.
It is not a production-ready user-account service until production mail,
MFA/provisioning and rate limits are implemented and verified. It is not
permission to load live data or launch a public pilot.
