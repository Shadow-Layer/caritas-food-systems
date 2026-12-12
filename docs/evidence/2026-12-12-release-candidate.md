# Local Candidate Verification Evidence — 12 December 2026

> **Historical snapshot.** Its test totals, commit identity and readiness
> statements describe an earlier worktree and are superseded by
> [`2026-12-12-compose-followup.md`](2026-12-12-compose-followup.md). Do not
> cite this file as the latest verification.

## Test identity

- Repository: `Shadow-Layer/caritas-food-systems`
- Branch: `main`
- Base `HEAD`: `3ac1cccee6c26439daf5a3b45049307a57030330`
- Test changes: uncommitted in the worktree at verification time; no commit is claimed for this run.
- Application source: SHA reference `0905a90180a792bda26b0ce2e358bdf20f451425`; the SHA reference repository was not modified.
- Runtime: Node `v20.20.0`, npm `10.8.2`, PostgreSQL `16-alpine`, Next.js `15.5.29`.
- Browser/device profile: Playwright Chromium emulation, `360×800`; not a real Android handset and not a measured low-bandwidth network profile.
- Data: disposable local PostgreSQL only; synthetic fixture accounts and records.
- Time: 12 December 2026 local verification run. Trial expiry intervals are checked from database timestamps; system clock is not controlled.

## Verification commands and results

| Requirement area | Command / action | Result | Evidence |
|---|---|---|---|
| Blank-database foundation | Created empty `caritas_blank_verify`; ran `DATABASE_URL=.../caritas_blank_verify npm run db:migrate`, then guarded `npm run db:seed` and `npm run test:integration` | 3 integration tests passed | `db/migrations/`; `scripts/migrate.ts`; `scripts/seed.ts`; `tests/integration/db.test.ts` |
| Unit and policy | `npm test` | 21 passed; 0 skipped | `tests/unit/` |
| Lint and types | `npm run lint && npm run type-check` | Passed; Next emits a deprecation warning for `next lint` | `package.json`; current source |
| Dependency audit | `npm audit` | 0 vulnerabilities reported | `package.json`, `package-lock.json`; result is time-sensitive |
| Production build | `DATABASE_URL=... NEXTAUTH_SECRET=<local-only> NEXTAUTH_URL=http://127.0.0.1:3000 npm run build` | Passed on Next.js 15.5.29 | build output in local terminal |
| Browser journeys | Reseeded disposable local DB; started compiled app with local-only secret; `npm run test:e2e` | 8 Playwright tests passed against production mode | `tests/e2e/catalogue.spec.ts`; Chromium emulation `360×800` |
| Production route smoke | `curl` homepage, catalogue, `/api/listings/goat-1`; inspect response headers | All three returned HTTP 200; configured security headers present | local terminal output |
| Backup/restore | `npm run db:backup-restore -- caritas-verify-20261212 caritas_restore_final` | Restored local DB; `2:2` listings:published count in that run | `scripts/backup-restore-smoke.sh`; local terminal output |
| Exclusion/secret source scan | `rg`/`git grep` over runtime source for MongoDB, Mongoose, housing routes/workflows and common secret formats | No matches in `app`, `lib`, `db`, `scripts`, `.github`, or package manifests | local terminal output; not a historical Git-secret scan or dedicated scanner |

The browser tests cover guest browse and private-field projection; goods and service submission, publication and material-edit withdrawal; expired request retry; acceptance replay, wrong-provider and nonparticipant/deactivated-account checks; deactivated-provider decline denial; private reports, editable reviews/provider reply and forum moderation; assisted-case authority withdrawal/closure. They exercise local synthetic data only. This evidence does not establish a staffed or institutional service.

After adding the deactivated-provider decline regression, the candidate was rebuilt and the unit (21), PostgreSQL integration (3) and production-browser (8) suites were rerun against the disposable local `caritas` database on `127.0.0.1:55432`. The new browser case was observed failing with HTTP 200 before the route authorization fix and passing with HTTP 403 after it; it also confirms the request remains pending until an active provider declines. Production route smoke again returned HTTP 200 for `/`, `/catalogue` and `/api/listings/goat-1`, with configured security headers present.

## Open evidence and readiness limits

- Only two clearly fictional ward fixtures exist. They do not establish complete Rushinga/Mbire coverage, authoritative IDs, data rights, or stock/service availability.
- No historical secret scan, dedicated secret scanner, published CI run or real-device/network performance test was executed.
- Registration, account recovery and production staff MFA are not implemented. Deactivation is checked on protected/public surfaces but there is no complete production account-deactivation workflow.
- Rate limiting, health/readiness endpoints, operational log/retention policy enforcement, and production HTTPS/hosting/monitoring remain incomplete.
- Upload handling, metadata removal, quarantine and review are not implemented; optional media remains blocked, not excluded.
- The final SD-11 contact-withdrawal fallback, abuse/appeal and staff chat-evidence policies remain open. Local channel-only behavior is provisional, not approved for live use.
- Third-party dependency, asset and contributor obligations remain to be reviewed before redistribution.
- Named Caritas sponsor/acceptance authority, qualified privacy/legal processing decision, staffing, operational hosting, pilot approval and MEL thresholds are not evidenced.
- No external systems, real user records, paid services or public deployment were used.

## Current implementation extension — 12 December 2026

- Task 5 chat/trust UI committed as `65e3b96`; the complete 16-test Playwright suite passed on a 360×800 Chromium viewport.
- Task 6 configurable freshness committed as `533225c`; goods default to 7 days and services to 30 days, with environment validation and read-time database expiry.
- Task 7 quarantined media committed as `d0081d1`; JPEG/PNG only, 5 MB maximum, Sharp metadata stripping, private storage and staff approval/withdrawal routes.
- Task 8 adds `/api/health`, `/api/ready`, Docker Compose application configuration and production environment validation.
- Latest local verification: 42 unit tests and 4 PostgreSQL integration tests passed; Playwright 16/16 passed.
- Remaining public-release decisions include staff MFA, production hosting/HTTPS, authoritative wards, rights/privacy, media retention, staffing, SD-11 and institutional approval.

Treat RTM `Passed` as local technical verification only, never as institutional gate approval. Items with the above gaps remain `Partial`, `Blocked`, or `Not run` as appropriate.
