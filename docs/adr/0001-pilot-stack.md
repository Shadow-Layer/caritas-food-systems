# ADR 0001 — Pilot application and data stack

> **Current local build precedence:** [Local delivery direction](../implementation-governance/LOCAL-DELIVERY-DIRECTION.md) supersedes any older geography, stack, gate or publishing assumptions below. Older planning and approval evidence is preserved.

> **Decision update — 11 December 2026 (user direction, not institutional approval):** The user selected PostgreSQL for SD-26, stated they own SHA (SD-27), and selected adapting SHA (SD-04). This supersedes earlier text treating the MongoDB comparison or SHA ownership as undecided; PostGIS, application framework, detailed adaptation, third-party rights and all institutional gate approvals remain open. No SHA legacy data, accounts or credentials are imported. See CDFSP-DA-001 section K. Historical plan tasks remain planned, not completed.


**Status:** Proposed; subject to the Phase 1 spike and technical approval.

Evaluate a single Next.js/TypeScript application with PostgreSQL/PostGIS and optional Leaflet. The database should support ward geometry, publication and expiry checks, review uniqueness and auditable moderation. Compare the build and operating effort against a single-database MongoDB option if SHA reuse is permitted. Test the same list/map eligibility, contact revocation and uniqueness behavior with fictional records. Record the chosen stack, evidence and operating implications before scaffolding dependencies. Do not run two application databases or retain a second backend by default.
