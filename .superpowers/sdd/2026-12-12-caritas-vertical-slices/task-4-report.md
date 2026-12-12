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
