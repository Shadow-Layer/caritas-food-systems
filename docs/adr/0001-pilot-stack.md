# ADR 0001 — Pilot application and data stack

**Status:** Proposed; subject to the Phase 1 spike and technical approval.

Evaluate a single Next.js/TypeScript application with PostgreSQL/PostGIS and optional Leaflet. The database should support ward geometry, publication and expiry checks, review uniqueness and auditable moderation. Compare the build and operating effort against a single-database MongoDB option if SHA reuse is permitted. Test the same list/map eligibility, contact revocation and uniqueness behavior with fictional records. Record the chosen stack, evidence and operating implications before scaffolding dependencies. Do not run two application databases or retain a second backend by default.
