# ADR 0002 — SHA source reuse and housing retirement

> **Current local build precedence:** [Local delivery direction](../implementation-governance/LOCAL-DELIVERY-DIRECTION.md) supersedes any older geography, stack, gate or publishing assumptions below. Older planning and approval evidence is preserved.

> **Decision update — 11 December 2026 (user direction, not institutional approval):** The user selected PostgreSQL for SD-26, stated they own SHA (SD-27), and selected adapting SHA (SD-04). This supersedes earlier text treating the MongoDB comparison or SHA ownership as undecided; PostGIS, application framework, detailed adaptation, third-party rights and all institutional gate approvals remain open. No SHA legacy data, accounts or credentials are imported. See CDFSP-DA-001 section K. Historical plan tasks remain planned, not completed.


**Status:** Owner reuse direction confirmed for local implementation. The user states that they own SHA. Applicable third-party dependencies, assets and contributor obligations still require review before redistribution or public release.

The inspected reference is [SHA `main` at `0905a90`](https://github.com/Shadow-Layer/SHA/commit/0905a90180a792bda26b0ce2e358bdf20f451425). The owner’s statement that they own SHA unblocks the local implementation reuse decision. Before public redistribution, identify and account for applicable third-party dependencies, assets or external contributor obligations. If a component cannot be safely reused, replace it from requirements. The destination is one agricultural discovery marketplace; there is no accommodation mode. Do not reuse housing accounts, contacts, reviews, production environment files, credentials, storage or databases.
