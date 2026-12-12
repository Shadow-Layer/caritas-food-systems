# Caritas Digital Food Systems Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the missing interfaces and production-readiness gaps while preserving the working vertical slices already present in the clean current repository.

**Architecture:** Reuse the Next.js App Router, NextAuth credentials provider, PostgreSQL/pg data layer and central listing/contact/trust policies already in the repository. Add server-rendered account/provider/staff/support/workspace screens, keep mutations behind server-side role checks and transactions, and centralize ward and freshness configuration.

**Tech Stack:** Next.js 15 App Router, React 18, TypeScript, NextAuth 4, PostgreSQL 16/pg, Playwright, Node test runner, Docker Compose.

**Spec:** `docs/implementation-governance/CDFSP-SRS-001-v0.2.md`, `docs/implementation-governance/CDFSP-RTM-001-v0.2.csv`, and `docs/implementation-governance/LOCAL-DELIVERY-DIRECTION.md`

## Global Constraints

- Rushinga and Mbire are the intended scope; synthetic fixtures are not an authoritative ward register.
- Synthetic fixtures only; no real personal data, SHA accounts, credentials, housing routes or external live integrations.
- PostgreSQL is the sole application datastore; MongoDB/Mongoose and legacy seed/outreach routes remain excluded.
- Public eligibility is centralized and enforced for every public projection, including failed schedulers.
- Public phone details require separate consent; withdrawal removes the number and corresponding action from public surfaces.
- The channel-only SD-11 fallback remains provisional, configurable and public-release-blocked until signed off.
- No payments, checkout, escrow, lending, managed delivery, automated trading or certification.

## Review Focus

- Expiry boundary: test exact expiry instant and failed housekeeping. Owned by `listingVisibility.ts` and e2e expiry cases.
- Withdrawal: test listing/channel withdrawal across detail, search, API, inbox and cache projections. Owned by contact and listing slices.
- Chat state: test replay, duplicate, expiry, decline, wrong participant and deactivated account transitions. Owned by the chat slice.
- Cross-role isolation: test buyer/provider/support/moderator/administrator access and private data surfaces. Owned by account and workspace slices.
- Unauthorised precision/metadata: test ward-only public projections and quarantined media delivery. Owned by discovery and upload slices.

---

### Task 1: Database-backed wards and validated register import

**Files:**
- Create: `scripts/import-wards.ts`, `db/migrations/005-ward-register.sql`
- Modify: `lib/domain/wards.ts`, `app/catalogue/page.tsx`, `scripts/seed.ts`
- Test: `tests/unit/ward.test.ts`, `tests/integration/db.test.ts`

- [ ] Add failing tests for duplicate stable ward IDs, duplicate district/label rows, unknown districts and synthetic fixture provenance.
- [ ] Add a versioned `ward_register_imports` table with import version, source, rights/provenance, status and row counts.
- [ ] Implement `import-wards.ts <json-file>` for validated JSON with stable `id`, `district`, `label`, `source`, `rights`, and `version`; reject duplicate IDs/labels and non-Rushinga/Mbire districts.
- [ ] Replace catalogue hard-coded ward options with `listWards()` results and update district changes to return only the selected district's wards.
- [ ] Run unit and integration tests; leave real data import blocked until authority and rights are supplied.
- [ ] Commit.

### Task 2: Account lifecycle UI and protected navigation

**Files:**
- Create: `app/auth/register/page.tsx`, `app/auth/register/register-form.tsx`, `app/auth/recovery/page.tsx`, `app/account/page.tsx`
- Modify: `app/api/auth/[...nextauth]/route.ts`, `lib/auth.ts`, `app/layout.tsx`
- Test: `tests/e2e/catalogue.spec.ts`

- [ ] Add failing browser assertions for registration, sign-in, recovery request, deactivation and role navigation.
- [ ] Implement synthetic-only registration and local mail capture with verification/recovery tokens stored in PostgreSQL and expiry/replay constraints.
- [ ] Implement account deactivation that revokes sessions, deactivates provider account and sets owned listings to `REMOVED` in one transaction.
- [ ] Add public/provider/staff/support/inbox navigation and sign-out/deactivation controls; hide restricted navigation by role.
- [ ] Run browser and unit tests; document production MFA and mail delivery as blocked until infrastructure decisions.
- [ ] Commit.

### Task 3: Provider workspace forms and contact controls

**Files:**
- Create: `app/provider/page.tsx`, `app/provider/listings/[id]/page.tsx`
- Modify: `app/api/provider/listings/route.ts`, `app/api/provider/listings/[id]/route.ts`, `app/api/provider/listings/[id]/contact/route.ts`, `app/catalogue/[id]/page.tsx`
- Test: `tests/e2e/catalogue.spec.ts`, `tests/unit/contact-policy.test.ts`

- [ ] Add failing browser assertions for a visible provider submission form, goods/service kind fields, validation feedback, status/rejection outcomes and reconfirm/withdraw actions.
- [ ] Implement provider dashboard server data projection limited to the current provider and forms that call existing provider APIs.
- [ ] Add separate phone/SMS/WhatsApp value and consent fields plus in-app chat controls; display validation and withdrawable actions.
- [ ] Add public listing external handoff controls and an explicit no-route state, while removing withdrawn channel values server-side and in public HTML/API projections.
- [ ] Run targeted browser, unit and integration tests.
- [ ] Commit.

### Task 4: Usable staff, support, report and forum workspaces

**Files:**
- Create: `app/support/page.tsx`, `app/support/assisted-enquiries/[id]/page.tsx`
- Modify: `app/staff/page.tsx`, `app/forum/page.tsx`, `app/api/staff/**`, `app/api/reports/route.ts`, `app/api/forum/posts/route.ts`
- Test: `tests/e2e/catalogue.spec.ts`, `tests/unit/trust-policy.test.ts`

- [ ] Add failing browser assertions for staff approve/reject/reconfirm/withdraw, report triage, forum moderation and support authority/case actions.
- [ ] Convert staff listing and report queues to actionable forms with reasons and server-side role checks on every mutation.
- [ ] Implement support case UI that records and withdraws authority and closes with outcome; deny buyer/moderator roles.
- [ ] Add signed-in forum create/post and signed-in private report/review surfaces while retaining public broad reading.
- [ ] Run e2e and policy tests; document unresolved abuse/appeal/chat-evidence policy as blocked.
- [ ] Commit.

### Task 5: Complete chat and trust UI

**Files:**
- Create: `app/inbox/requests/[id]/page.tsx`, `app/inbox/conversations/[id]/page.tsx`, `app/providers/[id]/reviews/page.tsx`
- Modify: `app/inbox/page.tsx`, `app/catalogue/[id]/page.tsx`, existing chat APIs
- Test: `tests/e2e/catalogue.spec.ts`, `tests/unit/chat-policy.test.ts`

- [ ] Add failing browser assertions for request submission, accept/decline, participant conversation, message send and nonparticipant denial.
- [ ] Implement inbox request accept/decline forms and participant-only conversation view with empty/error/loading states.
- [ ] Implement review create/edit/reply and private-report UI only from signed-in routes.
- [ ] Run concurrent/duplicate/replay browser and policy tests and preserve the enquiry-only disclosure.
- [ ] Commit.

### Task 6: Configurable freshness and read-time expiry

**Files:**
- Modify: `lib/policy/listingVisibility.ts`, `lib/domain/listings.ts`, `app/api/staff/listings/[id]/route.ts`, `db/migrations/*.sql`
- Test: `tests/unit/discovery-policy.test.ts`, `tests/integration/db.test.ts`, `tests/e2e/catalogue.spec.ts`

- [ ] Add failing controlled-clock tests for exact 7/30-day boundaries and public list/detail/count/search parity after failed housekeeping.
- [ ] Add environment-backed defaults `GOODS_FRESHNESS_DAYS=7` and `SERVICE_FRESHNESS_DAYS=30` with startup validation.
- [ ] Centralize expiry eligibility and apply it to catalogue, detail, APIs and staff-relevant counts.
- [ ] Run controlled-clock tests and document scheduler failure evidence.
- [ ] Commit.

### Task 7: Quarantined photo pipeline

**Files:**
- Create: `app/api/provider/listings/[id]/photos/route.ts`, `app/api/staff/media/[id]/route.ts`, `lib/media.ts`
- Modify: `db/migrations/006-media.sql`
- Test: `tests/unit/media-policy.test.ts`, `tests/e2e/catalogue.spec.ts`

- [ ] Add failing tests for MIME/extension mismatch, size, metadata stripping, quarantine, staff approval and withdrawn delivery.
- [ ] Implement private temporary storage, allowlisted image types, byte limits, metadata-stripped processing and quarantine records.
- [ ] Gate public delivery through staff approval and deny direct/anonymous access to unreviewed or withdrawn images.
- [ ] Run media tests and browser journey; mark public photo release blocked until storage and retention are approved.
- [ ] Commit.

### Task 8: Production engineering and release verification

**Files:**
- Create/modify: `app/api/health/route.ts`, `app/api/ready/route.ts`, `next.config.mjs`, `docker-compose.yml`, `.env.example`, `middleware.ts`
- Modify: `README.md`, `docs/LOCAL-RUNBOOK.md`, `docs/RELEASE-CHECKLIST.md`, `docs/MANUAL-JOURNEY-SCRIPT.md`, `docs/evidence/2026-12-12-release-candidate.md`, RTM
- Test: existing Playwright/unit/integration suites and new ops tests

- [ ] Add failing startup, readiness and security-header tests for missing required environment variables and database readiness.
- [ ] Implement environment validation, secure NextAuth cookie/HTTPS guidance, security headers, CSRF/rate-limit hooks and health/readiness endpoints.
- [ ] Add structured redacted logging, scheduler configuration, migration/rollback and retention documentation.
- [ ] Run clean install, migrate/seed, lint/type/unit/integration/e2e/build/production smoke/backup-restore/dependency/secret checks supported by the environment.
- [ ] Update RTM row-by-row with pass/partial/blocked/not-run status and evidence paths.
- [ ] Commit.
