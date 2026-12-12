# SDD ledger — plan: /home/tea/Documents/apps/caritas-food-systems/docs/superpowers/plans/2026-12-12-caritas-vertical-slices.md

## Identity
- BASE: 485eb43c74c7d2d9eb0c7138516566f2cad9d61c
- Branch: main
- Workspace: `.superpowers/sdd/2026-12-12-caritas-vertical-slices`
- Preference: keep implementation changes on the current local branch.

## Pre-flight conflict scan

| Pair / Task | Shared file or interface | Finding and ruling |
|---|---|---|
| Task 1 | Ward data used by Task 2 and catalogue | No conflict: import must preserve stable IDs and seed synthetic provenance. |
| Task 2 | NextAuth user/deactivation used by Tasks 3-5 | No conflict: deactivation must be server-enforced by existing JWT callback and listings set REMOVED transactionally. |
| Task 3 | Provider listing/contact APIs used by Task 5 catalogue UI | No conflict: keep existing API contracts and remove withdrawn channels at projection time. |
| Task 4 | Staff/report/forum routes used by Task 5 trust UI | No conflict: every mutation requires existing server role checks. |
| Task 5 | Chat and trust APIs used by Task 3 public controls | No conflict: participant state remains governed by existing chat policies. |
| Task 6 | Listing visibility used by Tasks 1, 3, 5 | No conflict: centralize read-time expiry; no scheduler may restore public visibility. |
| Task 7 | Listing media is a separate private surface | No conflict: public delivery remains gated by staff approval; no exact location metadata. |
| Task 8 | Evidence and runbooks summarize Tasks 1-7 | No conflict: update only actual verified outcomes; unresolved decisions remain blocked. |
| Task 1 own text | Import, duplicate, seed, tests | Consistent. |
| Task 2 own text | Registration, recovery, deactivation, nav | Consistent. |
| Task 3 own text | Provider forms, contact consent, public controls | Consistent. |
| Task 4 own text | Staff/support/report/forum UI | Consistent. |
| Task 5 own text | Chat/conversations/review/report UI | Consistent. |
| Task 6 own text | Config, expiry, public projections | Consistent. |
| Task 7 own text | Quarantine, stripping, approval, withdrawal | Consistent. |
| Task 8 own text | Health, security, docs, verification | Consistent. |

Task 1: fix round 1/5 (open: importer may accept an unauthorised non-synthetic register)

Task 1: complete (commits 09149e0..e7244b3, fix round 1 addressed)

Task 2: fix round 1/5 (open: account deactivation CSRF/origin protection and malformed JSON 400 handling)

Task 2: fix round 2/5 (open: registration route malformed/non-object JSON handling)

Task 2: complete (commits cd03651..8f6a349, fix rounds 1-2 addressed)

Task 3: fix round 1/5 (open: normalize WhatsApp local numbers; add reconfirm/withdraw/status browser assertions)

Task 3: fix round 2/5 (open: immediate withdrawn-state UI update and normalized no-route handling)

Task 3: complete (commits 709be85..eb60c4e, fix rounds 1-2 addressed)

Task 4: fix round 1/5 (open: validate assisted-enquiry/report listing/provider target IDs before database writes)

Task 4: fix round 2/5 (open: require assisted-enquiry provider and provider user accounts active)

Task 4: complete (commits 12202e7..d0bcbba, fix rounds 1-2 addressed)

Task 5: complete (commit 65e3b96)
- Full Playwright UI suite passes 16/16 on the mobile viewport.
- Chat enquiry, accept/decline, replay, expiration, participant messaging and nonparticipant denial are implemented and browser-verified.
- Review create/edit/reply, private report, and forum moderation remain separate surfaces and pass browser verification.

Task 6: complete (commit 533225c)
- Goods and services use environment-configurable freshness defaults of 7 and 30 days.
- Read-time listing eligibility remains the public-source rule even if housekeeping fails.
- Unit and integration suites pass after centralising interval configuration.

Task 7: complete (commit d0081d1)
- Private JPEG/PNG quarantine, 5 MB validation, Sharp metadata stripping and staff approve/withdraw routes are implemented.
- Public media delivery requires approved status and an eligible published, unexpired listing.

Task 8: complete (commit 0b0655a)
- Health/readiness, environment validation, Dockerfile and Docker Compose app configuration are implemented.
- Production build, dependency audit, backup/restore smoke and 16/16 production Playwright journeys pass.
- README, runbook, manual journey, release checklist, evidence and RTM are updated; institutional and operational approvals remain blocked.
