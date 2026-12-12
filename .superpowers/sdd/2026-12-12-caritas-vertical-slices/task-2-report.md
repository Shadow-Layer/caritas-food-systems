# Task 2 report: Account lifecycle UI and protected navigation

## Status

Complete. Account lifecycle implementation is in commit `cd03651967075434e483c479593e60c0504214d6`.

## Delivered

- Added local-only `@example.test` registration, email verification, password recovery, hashed expiring single-use tokens, and PostgreSQL local mail capture. The registration guard requires the explicit synthetic-auth flag and loopback database/application URLs; provider accounts can select only synthetic wards.
- Added account deactivation as one transaction: invalidate all sessions, deactivate the provider profile, mark owned listings `REMOVED`, record listing events, and consume outstanding auth tokens. Password recovery also revokes existing sessions.
- Added role-aware navigation and server-side role checks for account, provider, staff, support, and inbox destinations, plus sign-out and deactivation controls.
- Documented that production MFA and outbound mail delivery remain blocked pending infrastructure and policy decisions.
- Removed accidentally tracked `.next-task2` build output and added it to `.gitignore` in the follow-up cleanup commit.

## Verification

- `npm test`: 31 passed.
- `npm run test:integration`: 4 passed against an isolated synthetic PostgreSQL database.
- Full Playwright suite: 11 passed against local synthetic fixtures.
- `npm run type-check` and `npm run lint`: passed.

## Concerns / blocked

Production MFA and production mail delivery remain intentionally unimplemented. Provider and support destinations remain role-protected placeholders for their later workspace tasks. No production service or data was used.

## Security hardening follow-up

### Changes

- The account deactivation endpoint now requires an `Origin` matching either the request app origin or the configured `NEXTAUTH_URL` origin. Missing or mismatched origins receive `403` JSON; same-origin browser deactivation remains covered.
- Recovery request and password-reset endpoints now return `400` JSON for malformed JSON and non-object JSON bodies instead of allowing parser errors to become `500` responses.
- Added browser regressions for cross-origin deactivation and malformed recovery request/reset bodies.

### Test commands and output

- Red-phase regression run:
  `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001 DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:55433/caritas npx playwright test --workers=1 --grep 'recovery APIs reject malformed JSON|provider deactivation removes'`
  Output before fixes: `2 failed`; malformed recovery received `200` (expected `400`), and cross-origin deactivation received `200` (expected `403`).
- Focused regression run with fixes:
  Same command as above. Output: `2 passed (17.9s)`.
- Full browser suite:
  `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001 DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:55433/caritas npx playwright test --workers=1`
  Output: `12 passed (2.4m)`.
- Unit tests: `npm test` → `# tests 31`, `# pass 31`, `# fail 0`.
- TypeScript: `npm run type-check` → exit code `0`.
- Lint: `npm run lint` → `✔ No ESLint warnings or errors` (Next.js reports the existing `next lint` deprecation notice).

## Registration JSON parser follow-up

### Fix

The registration route now catches JSON parsing failures and requires a non-null, non-array object before reading account fields. Malformed or non-object bodies return `400` JSON. The Playwright regression covers malformed `{` and non-object `null` registration bodies, along with malformed recovery and recovery-reset bodies.

### Test command and output

- Red phase:
  `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3001 DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:55433/caritas npx playwright test --workers=1 --grep 'account lifecycle APIs reject'`
  Output: `1 failed`; `/api/auth/register` returned `500` instead of expected `400`.
- Green phase, same command:
  Output: `1 passed (3.4s)`.
- `npm test`: `# tests 31`, `# pass 31`, `# fail 0`.
- `npm run type-check`: exit code `0`.
- `npm run lint`: `✔ No ESLint warnings or errors` (with the existing Next.js `next lint` deprecation notice).
