# Caritas Digital Food Systems Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a tested local release candidate for the Rushinga/Mbire agricultural marketplace from the pinned SHA baseline.

**Architecture:** Keep the Next.js App Router/TypeScript shell and adapt generic navigation/auth patterns; replace MongoDB/Mongoose with PostgreSQL repositories and SQL migrations, centralize listing visibility in a server policy, and implement guarded API routes plus text-first pages.

**Tech Stack:** Next.js 14, React 18, TypeScript, NextAuth credentials, PostgreSQL/pg, Tailwind, Node test runner, optional Docker Compose.

**Spec:** `docs/implementation-governance/CDFSP-SRS-001-v0.2.md` and `CDFSP-RTM-001-v0.2.csv`

## Global Constraints

- Rushinga and Mbire are the intended scope; ward coverage must remain unverified until provenance is supplied.
- Synthetic fixtures only; no real personal data, SHA accounts, credentials, housing routes or external live integrations.
- PostgreSQL is the sole application datastore; MongoDB/Mongoose and legacy seed/outreach routes are excluded.
- Public eligibility is centralized and enforced for every public projection, including failed schedulers.
- Public phone details require separate consent; channel withdrawal removes public fields and links.
- No payments, checkout, escrow, lending, managed delivery, automated trading or certification.

## Review Focus

- Expiry boundary: test exact expiry instant and scheduler failure.
- Withdrawal: test channel and whole-listing withdrawal across detail/list/count/cache projections.
- Contact chat: test nonparticipant, replayed acceptance, decline and expired request paths.
- Cross-tenant roles: test buyer/provider/moderator isolation and review uniqueness.
- Public geography: test that only ward-level or approved public service points are exposed.

---

### Task 1: Foundation and PostgreSQL migration

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `app/**`, `lib/**`, `db/migrations/001-foundation.sql`, `docker-compose.yml`, `.env.example`
- Test: `tests/unit/public-policy.test.ts`, `tests/integration/db.test.ts`

- [ ] Write failing unit/integration tests for public eligibility, review uniqueness and expiry.
- [ ] Implement PostgreSQL pool, migrations, seed script and environment validation.
- [ ] Run migrations and seeds from an empty database.
- [ ] Run unit and integration verification.
- [ ] Commit the foundation slice.

### Task 2: Discovery and publication

**Files:**
- Create: public catalogue pages, listing/provider APIs, staff moderation APIs, synthetic ward/fixture seed, map-not-required UI.
- Test: `tests/unit/ward.test.ts`, `tests/e2e/discovery.spec.ts`, `tests/integration/public-policy.test.ts`

- [ ] Write failing discovery and policy tests.
- [ ] Implement wards, goods/services, submission/review/reconfirm/withdraw/expiry.
- [ ] Implement accessible text-first search and detail pages.
- [ ] Run unit, integration and browser tests.
- [ ] Commit the discovery slice.

### Task 3: Contact and trust

**Files:**
- Create: chat request/accept/message APIs and UI, assisted enquiry, external handoff, reviews, reports, forum.
- Test: `tests/e2e/contact-trust.spec.ts`, `tests/integration/contact-auth.test.ts`

- [ ] Write failing role and chat-state tests.
- [ ] Implement consented channels and provisional channel-only SD-11 policy.
- [ ] Implement participant chat, assisted enquiries, reviews, reports and forum.
- [ ] Run unit, integration and browser tests.
- [ ] Commit the contact slice.

### Task 4: Release candidate verification

**Files:**
- Create: CI workflow, Playwright config, manual journey script, RTM evidence, source manifest, runbooks, compose recipe.

- [ ] Add CI-equivalent scripts and documented clean setup.
- [ ] Run lint, typecheck, unit/integration/e2e, production build and production smoke.
- [ ] Execute backup/restore smoke and inspect no prohibited routes/secrets/data.
- [ ] Update RTM statuses with actual evidence or explicit Blocked/Not run.
- [ ] Commit and leave release candidate unchanged.
