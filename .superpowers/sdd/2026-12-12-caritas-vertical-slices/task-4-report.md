# Task 4 — Usable staff, support, report and forum workspaces

## Status

Implemented on top of base `eb60c4e72f65726ed453825c74e92380977e0a73`. Synthetic-only workflows and private report separation are preserved. Commit recorded after verification.

## Delivered

- **Staff listings:** the protected staff workspace now shows submitted, correction-requested, and published synthetic listings. Staff can approve, request correction, reconfirm, or withdraw using a required reason. The API checks the moderator/administrator role, validates reasons and allowed state transitions, and writes each decision to `listing_events`.
- **Private report triage:** authorized moderators and administrators can review open private reports and triage, escalate, or close them with a required reason. Mutations are guarded against closed/missing reports and recorded in `report_events`; report content is not returned by the public forum API.
- **Forum:** signed-in users can publish posts from `/forum`; anonymous users retain broad reading and get a sign-in prompt to post. Moderators and administrators can hide, remove, or republish posts with a required reason. These decisions are persisted in the new `forum_events` audit table.
- **Report and review surfaces:** signed-in visitors can submit private reports and provider reviews from a public listing detail page. Report text remains restricted to authorized staff triage; public forum reads remain separate.
- **Support:** support and administrators can record withdrawable authority, browse permitted cases, withdraw authority, or close a case with both a decision reason and outcome. Staff can access only cases they opened; administrators can access all. Buyers and moderators are denied by server-side role checks. Case detail pages show the recorded authority and decision history.
- **Audit schema:** added migration `db/migrations/007-workspace-audit.sql` for forum moderation and assisted-enquiry authority/action events. Existing report and listing event tables are used for their respective decisions.
- **Tests:** added role-policy coverage and browser assertions for workspace forms and actions, report/review submission, forum posting/moderation, support role denials, authority withdrawal, and case closure. Test data cleanup includes newly audited forum and assisted-enquiry events.

## Policy and data boundaries

These are local synthetic workflows, not authorization for a live service. Reports remain private; forum posts are intentionally public only when published. No chat evidence or transcripts are collected or displayed. Abuse response, appeals, and staff access to chat evidence remain **blocked and unresolved**; the support UI explicitly warns operators. No real user data, external systems, or production integrations were introduced.

## Verification

- `npm run verify` — passed: lint, TypeScript, and 35 unit tests. `next lint` emitted its existing Next.js deprecation notice.
- `npm run build` — passed on Next.js 15.5.29.
- `npm run test:e2e -- --list` — passed; 15 Playwright tests discovered.
- Targeted Playwright execution was attempted but could not reach `127.0.0.1:3000` (`ERR_CONNECTION_REFUSED`). `pg_isready` also reported the local PostgreSQL service unavailable. Therefore the updated browser journeys, migration application, and DB-backed integration tests were not run in this environment.
- `git diff --check` — passed.

## Remaining concerns

1. Apply migration 007 and run the E2E/integration suites against a disposable loopback PostgreSQL database and a running app; database-backed behavior is not verified here.
2. Keep abuse/appeal handling, staff chat-evidence access, production authorization, rate limiting, and operational retention policy blocked pending explicit policy decisions.
3. This implementation preserves the repository’s synthetic fixture model and should not be treated as operational approval.

## Commit

`feat: add staff and support workspaces` (implementation and this report committed together).

## Fix-loop round 1 — target validation

The review issue came from forwarding `listingId`, `providerId`, and report `listingId` into inserts without validating target syntax or checking referenced rows. PostgreSQL FK failures therefore surfaced as 500s. Assisted enquiries also accepted existing but unpublished, withdrawn, expired, or inactive-provider listings.

- Added `parseOptionalTargetId` to reject blank/non-string IDs with 400 while preserving omitted/null optional targets.
- Assisted-enquiry creation now checks the public-eligibility conditions (published, not withdrawn, unexpired, active provider/account, and required listing relations) within its insert transaction. Missing or ineligible targets receive the same generic 404; row locks avoid a target disappearing between validation and insert.
- Private-report creation validates optional provider/listing IDs, checks both targets under key-share locks, and returns a generic 404 for either missing target before inserting. No target fields or record details are returned in error responses.
- Added unit cases for optional ID parsing and route/browser assertions for blank, non-string, nonexistent, and ineligible targets, plus identical generic errors for missing report targets.

Verification for this fix loop:

- `npm run verify` — passed; 37 unit tests, lint, and TypeScript.
- `npm run build` — passed.
- `npm run test:e2e -- --list` — passed; 15 tests discovered.
- Targeted E2E execution attempted; could not complete because PostgreSQL connections to `::1:5432` and `127.0.0.1:5432` were refused. `pg_isready` also found ports 5432 and 55432 unavailable, so route/browser assertions and DB integration remain unverified here.

## Fix-loop round 2 — provider account presence

The assisted-enquiry eligibility query already required an active provider row and `u.deactivated_at IS NULL`, but its `LEFT JOIN users` made a provider with `user_id = NULL` appear eligible because the missing user row also has a null deactivation value. The query now uses an inner join for both provider and user rows while retaining active-state, published, non-withdrawn, unexpired, and contact/ward eligibility checks. Missing, deactivated, and otherwise ineligible targets still share the same generic 404 response.

- Added focused route assertions using synthetic published listings whose providers have either no linked user or a deactivated user; both must return 404. The fixtures are removed after the test. Existing valid and generic-ineligible target assertions remain.
- `npm run verify` — passed (37 unit tests, lint, TypeScript).
- `npm run build` — passed.
- `npm run test:e2e -- --list` — passed; all 15 tests, including the updated route assertions, load.
- Database-backed route assertions could not run because local PostgreSQL ports 5432 and 55432 are unavailable. The route test is present but needs execution in the disposable DB environment.
