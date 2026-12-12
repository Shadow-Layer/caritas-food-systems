# Local Release Candidate Checklist

Evidence below is from the local synthetic-data run recorded in
`docs/evidence/2026-12-12-release-candidate.md`. It is not institutional
acceptance or public-release authority.

## Local technical verification

- [x] Unit tests: 42 passed, 0 skipped (`npm test`) in the latest local run.
- [x] PostgreSQL integration tests: 4 passed against a blank, disposable PostgreSQL 16 database (`npm run test:integration` after migration and guarded seed).
- [x] Browser journeys: 16 passed against the local Next.js app (`npm run test:e2e`, Chromium emulation at 360×800).
- [x] Lint and type-check (`npm run lint && npm run type-check`); lint emitted the existing `next lint` deprecation warning.
- [x] Production build (`npm run build`, Next.js 15.5.29).
- [x] Production-mode smoke: `/`, `/catalogue` and `/api/listings/goat-1` returned HTTP 200; configured security headers were present.
- [x] Local disposable-database backup/restore smoke; restored listing count was `2:2` (listings:published).
- [x] Dependency audit: `npm audit` reported 0 vulnerabilities at verification time.
- [x] Runtime-source search found no MongoDB/Mongoose, housing workflow/route or common-secret-pattern matches in the scanned paths. This was a targeted source search, not a dedicated scanner.
- [ ] Dedicated secret scan including Git history: not run.
- [ ] CI run on disposable PostgreSQL: not run.
- [ ] Real-device or measured constrained-network test: not run; viewport testing was browser emulation only.

## Open before public/live readiness

- [ ] Registration, recovery and production staff MFA; staff provisioning and account-recovery policy.
- [ ] Production rate limits, health/readiness endpoints, operational logging/retention controls, scheduling and incident/recovery operations.
- [x] Technical optional-media pipeline: private storage, metadata stripping, quarantine, staff approval and withdrawal routes are implemented.
- [ ] Photo UI and approved storage/retention/operational policy remain before public media release.
- [ ] Complete authoritative ward register for Rushinga and Mbire, verified provenance/rights, and evidence of coverage; the two local wards are fictional fixtures.
- [ ] Owner-approved SD-11 withdrawal/no-route/cache policy; the local channel-only behavior is provisional.
- [ ] Named institutional sponsor, receiving entity, accountable roles and acceptance authority.
- [ ] Qualified privacy/legal decision, lawful-processing basis, approved notice and retention rules.
- [ ] Staffed support, moderation, escalation and backup roster.
- [ ] Production hosting, HTTPS, monitoring, incident response, backup objectives and cost.
- [ ] G3 public-pilot authority and G4 continuation/stop decision.
- [ ] Third-party source/dependency/asset obligations reviewed before redistribution.
