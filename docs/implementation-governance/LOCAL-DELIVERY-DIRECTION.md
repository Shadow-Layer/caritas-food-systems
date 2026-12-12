# Current local delivery direction — 11 December 2026

Source: [user directions and project record](https://hyperagent.com/thread/cmwn95i1k06s707ad16vvh994). For local implementation, this note and the linked v0.2 SRS/RTM supersede conflicting scope, stack, gate and publishing assumptions in earlier working plans, tracker entries and ADRs. They do not grant institutional authority.

- **SD-01/governance:** The user develops independently first. G0 authority for a potential Caritas acquisition or handover is resolved at handover; no binding purchase or institutional approval is recorded. G2 institutional procurement/investment is separate from implementing locally. G3 public-pilot readiness is post-development. Real-world discovery, live-data processing and release still require their own applicable approvals. Recorded tasks and test/gate results remain unchanged unless actual evidence supports updates.
- **SD-03/13/geography:** All wards in Rushinga and Mbire are the intended pilot geography. Validate the complete ward inventory and its provenance before public deployment. Intended geography is not evidence of stock or service coverage. Goats remain in scope, with up to two additional selected crop/food categories and relevant services to be confirmed. Ward list/search works independently of the optional map and Digital Hubs.
- **SD-04/26/27/engineering:** Start from a separate reference clone of [SHA at `0905a90`](https://github.com/Shadow-Layer/SHA/commit/0905a90180a792bda26b0ce2e358bdf20f451425), then retain, adapt or remove source components in the Caritas project. Keep the SHA framework as the starting point and use fresh PostgreSQL, not the SHA datastore. PostGIS and production deployment are separate decisions. The user stated SHA ownership; document applicable third-party rights/obligations. Import no legacy accounts, records or credentials. The user will push the product to GitHub later; no integration write is needed for the local build.
- **SD-11/open:** Removing withdrawn public contact details is required. Whether to leave the listing public or remove it, if only contact consent is withdrawn, is still to be decided. The channel-only recommendation may be implemented as a provisional local policy for synthetic journey tests; it is not approval for live deployment.

## Current implementation files

- [SRS v0.2](CDFSP-SRS-001-v0.2.md) — requirements and seven named journey IDs.
- [RTM v0.2](CDFSP-RTM-001-v0.2.csv) — 29 requirements linked to SD-01–SD-34. Verification is planned, not run.
- [Agent implementation prompt](AGENT-IMPLEMENTATION-PROMPT.md) — agent instructions from pinned SHA clone to reproducible application, evidence and handover.

Supporting plan and tracker are working historical records below this precedence note. The bundle is a foundation and handoff, not the completed marketplace.
