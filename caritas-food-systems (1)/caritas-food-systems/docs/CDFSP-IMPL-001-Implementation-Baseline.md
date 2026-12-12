# Caritas Digital Food Systems Platform

> **Current local build precedence:** [Local delivery direction](implementation-governance/LOCAL-DELIVERY-DIRECTION.md) supersedes any older geography, stack, gate or publishing assumptions below. Older planning and approval evidence is preserved.

> **Decision update — 11 December 2026 (user direction, not institutional approval):** The user selected PostgreSQL for SD-26, stated they own SHA (SD-27), and selected adapting SHA (SD-04). This supersedes earlier text treating the MongoDB comparison or SHA ownership as undecided; PostGIS, application framework, detailed adaptation, third-party rights and all institutional gate approvals remain open. No SHA legacy data, accounts or credentials are imported. See CDFSP-DA-001 section K. Historical plan tasks remain planned, not completed.

## Implementation baseline — Rushinga District, Zimbabwe

| Control | Entry |
|---|---|
| Document ID | CDFSP-IMPL-001 (proposed) |
| Version and date | v0.1 · 10 December 2026 |
| Status | Working draft for technical and institutional review; not build, procurement or launch approval |
| Prepared for | Proposed Caritas project sponsor, delivery team and district counterparts |
| Related controls | CDFSP-CH-001 Charter; CDFSP-PB-001 Brief; CDFSP-FR-001 Feasibility Report; CDFSP-DA-001 Decision and Action Schedule |
| Source baseline | [SHA `main`, commit `0905a90180a792bda26b0ce2e358bdf20f451425`](https://github.com/Shadow-Layer/SHA/commit/0905a90180a792bda26b0ce2e358bdf20f451425), inspected statically; no live system or test results assumed |

## 1. Project definition

Build **one independently accessible website** where people in Rushinga can find agricultural goods and services, see what is available in an area, contact a consenting provider, and learn from moderated reviews and community discussions. Farmers, cooperatives and service providers can submit and update their offers; authorised staff keep public information current and handle reports. Caritas Digital Hubs may provide assisted access, registration and training, but the website does not rely on Hub software, accounts or a site server.

**Product direction:** repurpose suitable SHA components, if rights allow, into a single general-purpose marketplace for goods and services with Rushinga agriculture as the first deployment. Generality means a reusable provider and listing model, not a launch across unrelated sectors. Student accommodation is retired, not kept as a vertical, feature flag or second public product. One public catalogue, one account system and one moderation workspace; goods, services and community discussions have distinct record types and rules within that system.

**Primary pilot task:** a buyer finds a current goat offer by ward, checks how many goats the seller reports and when they last confirmed it, sees an indicative asking price if supplied, finds a nearby livestock service, and uses a permitted contact route. The platform helps people discover and enquire. It does not settle or fulfil the resulting transaction.

**Accountability not yet confirmed:** Caritas designates the owning entity, sponsor and operations owner. The sponsor records gate decisions; the technical lead proposes and verifies the implementation; stewards and moderators operate the publication queue; district data custodians confirm permissions for their data. Hub or district participation is not assumed.

## 2. System scope

| Pilot area | Included behavior | Boundary |
|---|---|---|
| Public discovery | Browse without login; search by keyword, category and ward; list/detail views and optional map using the same publication rules; provider profiles and vetted market/service points | No exact private farm or household pins. If maps fail, list and ward filters still work. Missing coverage is unknown, not zero. |
| Goods and services | Goats and up to two locally selected crop or food categories, subject to discovery; selected agricultural services such as veterinary or input providers, subject to verification | Goods have reported quantity/unit, confirmation date, expiry and optional ask with unit/currency. Services have service area, availability or hours and a review date, not stock counts. No automatic claims of district coverage. |
| Provider accounts and contact | One account can browse and, if authorised, manage a provider profile. Approved contributors can draft, submit, correct, reconfirm or withdraw records. Use consented direct contact or staffed assisted enquiry | Public contact permission is separate from storing private details. Withdrawal removes the contact through all public surfaces. Existing SHA accounts and contacts are not imported by default. |
| Editorial review and data accuracy | Staff review provider records and listings, verify relevant claims, return corrections, publish or remove; record actor, time and reason. Store selected dated market observations separately | Publish only approved and currently eligible records; do not turn provider reviews into a verification badge. Seller asks, monitored quotes and observed sale prices are labelled separately. |
| Trust and community | Public provider reviews; private issue reports; moderated threads, replies and optional votes linked to a provider, listing or ward | No verified-purchase label. One active review per author/provider, no self-review; provider reply and moderator visibility controls. Reports are not public posts; a forum offer is not inventory. |
| Operations | Separate staging and pilot environments, source/permission register, aggregate monitoring, support, retention and recovery procedures | No production or personal data in fixtures. Optional offline field collection must submit into a private review queue and never publish directly. No live-offline stock promise. |

**Later, subject to evidence and approval:** more categories and wards; structured buyer requests; licensed recurring feeds; nutrition-sensitive, climate and learning layers; richer aggregates. These additions belong to the same website, not separate products. Never infer consumption or nutrition outcomes from offers or production. **Excluded:** accommodation, rentals, tenancy applications, checkout, escrow, payment processing, lending, managed delivery, automated trading, and certification.

## 3. Technology architecture

**Proposed pilot baseline (not an approved stack):** one modular Next.js/TypeScript application with React and server-side route handlers, PostgreSQL/PostGIS as its sole application database, optional Leaflet mapping, and a documented scheduler for reminders and housekeeping. Public browsing is server-rendered or progressively enhanced and does not require maps or media. One deployable application; internal modules make code responsibilities clear without creating new products or microservices.

| Decision | Proposed approach and reason | Check before committing |
|---|---|---|
| SHA reuse | Keep suitable browsing/map components, provider enrolment, feedback UI, forum patterns and moderation screens. Rebuild housing search/schema, role gates, review eligibility and public projections. | Confirm permission from the relevant rights holders before copying implementation; the reviewed snapshot shows no licence file. Verify maintenance status of dependencies. If rights are unavailable, build a clean implementation from product requirements. |
| Stack and one source of truth | Reuse Next.js/React patterns rather than introducing Django as a second backend. Prefer PostGIS over transplanting Mongoose models because ward geometry, relational constraints and review/audit consistency are first-class requirements. Keep the pilot database fresh. | This revises the earlier feasibility recommendation of Django/DRF, not the institutional approvals. Compare reuse effort with retaining MongoDB in a short, time-boxed technical spike; record the decision and pick **one** database. The spike tests ward/list parity, review uniqueness, migrations and operational effort, not just whether a demo boots. |
| Core records | User, provider and membership; category; ward and geometry version; listing with goods or service details; private contact and publication consent; market observation; review; report; thread/comment; moderation event. | Validate only fields each listing type needs. Use database-enforced review uniqueness and event history. Paid offers, settlements and orders are not domain entities. |
| Publication and expiry | Central server policy shared by search, detail, map, counts and public API. Public return values explicitly select published fields. At request time, require approved, published, current records; time-limited offers must have a valid confirmation and future expiry. Scheduler is for alerts and housekeeping, not correctness. | Test at the expiry instant and with the scheduler stopped. Public reads and caches must not serve old contacts, withdrawals or expired listings after the policy changes. Keep staff evidence, exact private locations, report content and contact data out of public responses and telemetry. |
| Trust and permissions | Public browsing; sign-in for contributions. Separate permissions for provider ownership, assisted intake, moderation and administration. Staff review checks are distinct from reviews of provider experience. Use moderator MFA, least privilege, auditable actions, rate limits and safe public display names. | Test cross-role boundaries, private reports, review visibility and removal, consent revoke, duplicate submissions and forum links. Moderate abuse, including personal information posted in free text. |
| Geography, media and deployment | Use versioned, permission-cleared ward geometry and a compliant tile source. Serve public service areas or generalised locations. Store approved photos separately from restricted evidence if media is needed; do not inherit SHA credentials or hosting. Isolate dev, staging and pilot; run checks in CI and rehearse restore/rollback. | Confirm reuse and attribution rights, availability of operating staff, backup restore and lawful hosting. Test on low-end phones and constrained network; if tiles are unavailable, public list functions remain usable. |

**Lifecycle:** draft → submitted → correction requested or approved/published → reconfirmed, expired, withdrawn or removed. Material edits such as ward, contact or category changes return to review; moderation and publication changes are logged. Reviews describe interactions; private reports start staff work; community threads do not create offers. A provider can be published while an individual listing is still pending or expired.

## 4. Four development phases

These are **engineering delivery phases**, not a replacement for the Charter’s seven workstreams or its G0–G4 approval gates. No dates, funds or appointed staff are assumed.

| Phase | Build and evidence | Exit or hold condition |
|---|---|---|
| **1. Establish the baseline** | Confirm boundaries of the pivot and code rights. Inventory SHA keep/replace/remove decisions. Compare existing channels with the proposed goat task; shortlist wards and services; confirm shape, licence and source of pilot geography, privacy path, deployment options and moderation costs. Spike search/map and permissions with synthetic fixtures. | **G0** before institutional discovery. **G1** accepts usable evidence and authorises detailed design. **G2** remains required before major build/procurement, with an approved cost envelope, credible operating model and permitted, validated pilot data. Hold if rights, value or staffing are unresolved. |
| **2. Build the core marketplace** | Remove housing dependencies; implement provider onboarding, shared catalogue, submission/review, ward filter and map, dated offers, contact permissions, seeded market observations and administration. Deliver a staged end-to-end goat-and-vet journey. | Technical exit: test demonstrates pending→approved→find→contact→expire/withdraw; list works without tiles; seller asks are distinct from market observations; staging only. |
| **3. Add trust flows and prepare the pilot** | Adapt reviews and forum; add private report routing and staff audit actions. Rehearse data verification, renewals and incident handling; onboard permitted initial contributors; test on representative devices and restore backups. | **G3** before public pilot release: independent witness for core task; no unresolved critical privacy, security or freshness issues; adequate real listings/services and trained updater/moderator plus backup named. |
| **4. Run the pilot and decide whether to continue** | Track real contacts and repeat use, audit data, measure queue workload and total operating cost, compare with existing channels and document exclusions. Produce handover and recommendation. | **G4** continue, narrow, redesign or stop. Expansion needs evidence of usefulness, fresh records, recurring staffing/funding and a separate decision; no automatic district-wide rollout. |

## 5. Proposed repository structure

Keep one repository for the pilot system, not a multi-app marketplace suite. The tree below is the **target**, not a claim about committed files. Initially preserve recognisable Next.js conventions to ease selective reuse. Do not move or overwrite the source repo while reuse rights and repository ownership are unconfirmed.

```text
/
├── README.md                   # product, onboarding, local development
├── docs/
│   ├── CDFSP-IMPL-001-Implementation-Baseline.md
│   ├── adr/                    # architecture decisions, evidence and status
│   ├── data/                   # taxonomy, public fields, source/rights register template
│   └── operations/             # moderation, expiry, privacy, release and restore
├── app/
│   ├── (public)/               # catalogue, provider profiles, optional map, forum
│   ├── (account)/              # submit/manage offers and account or contact settings
│   ├── (staff)/                # review publication, reports and audit workspace
│   ├── api/                    # route handlers delegate to domain modules
│   └── layout.tsx
├── components/                # shared UI, catalogue, maps, community and staff
├── lib/
│   ├── domain/                 # providers, catalogue, geography, prices, community
│   ├── policy/                 # publishing, expiry, consent and permissions
│   ├── db/                     # database adapters and transaction boundaries
│   └── integrations/           # scheduled work, media, optional intake and feeds
├── db/{migrations,seeds}/      # versioned schema; synthetic fixtures only
├── tests/{unit,integration,e2e}/
├── scripts/                    # dev and maintenance tooling
├── infra/                      # CI/deploy configuration and environment notes
└── .env.example                # names and safe example values only
```

The app imports policy and domain services; route handlers do not duplicate public eligibility checks. Protect staff access on the server, not by route grouping alone. Keep dependencies locked, CI running lint/type checks and integration tests, and schema changes reviewable. Keep original housing history read-only as provenance if permitted; do not retain its routes, copy credentials or move real housing records into the new system. No repo or deployment changes were made as part of this document.

## 6. How we measure success

The pilot succeeds if people can find and contact a relevant provider more reliably than using existing channels **and** staff can keep the information accurate and current at an affordable cost. Downloads, views, posts and contact-button clicks alone do not demonstrate this.

| Measure | Definition and collection | Decision use |
|---|---|---|
| Useful discovery | Observed users who find an eligible offer, identify the correct location, interpret recency and price, and find a relevant contact route / users who attempt the task. Record time and reason for failure. | Compare against calls, agents, messaging or existing services during discovery; repeat on low-end phones with and without Hub assistance. |
| Successful contact | Confirmed reached-provider or completed assisted callback / recorded attempts with known outcome. Show unknown outcomes separately and report coverage of follow-up. | Do not count a click or presumed sale as a successful contact. Test whether improvement holds without excluding less-connected users. |
| Accuracy and freshness | Checked records matching the field or callback sample / audited records, by ward and category. Track age since confirmation, overdue renewals and date/source completeness for prices. | No public display or count of expired, pending or withdrawn offers; audit counts and detail as well as search. Agree tolerances from baseline evidence. |
| Participation and coverage | Count active consented providers, repeat submitters, wards with validated geometry and wards with current offers/services. | Distinguish intended coverage, data gaps and actual eligible records. No population-based adoption target. |
| Reviews, reports and forum | Track relevant answer rate for sampled threads, aged unresolved reports, time to first action and review disputes. Verify submitted review, flagged item, moderation action and linked discussion in witnessed tests. | Measures usefulness and moderation capacity, not a target to inflate stars or post volume. No sensitive records in public reporting. |
| Affordability and continuity | Track steward hours, renewals per week, review queue age, recurring cost per active verified listing-month and per confirmed contact; separate labour, travel and technical costs. Test restoration. | Continue only with evidence of manageable work, coverage by named staff and a credible operating envelope. |

**Proposed hard release checks (G3):** pass the witnessed goat-and-vet journey; no leaked private contact or exact household coordinates; consent withdrawal works; no ineligible stock in any public surface; moderated review, report and discussion flows work with correct roles; lists work on tested low-end phones without map tiles; backup restored successfully. Treat these as binary acceptance checks, not inferred performance statistics. For adoption, response time, audit accuracy, operating cost and task-completion targets, agree thresholds and sampling in discovery, collect baseline evidence, and record G4 results and limitations. The MEL lead defines the measures; technical and operations leads provide evidence; the sponsor owns go/hold decisions.

## Decisions still open

1. Confirm owning entity, sponsor, technical decision authority, live operations owner and moderators/stewards.
2. Confirm SHA reuse rights and what source is eligible; approve application/database choice through the first architecture decision record.
3. Confirm pilot wards, vetted service categories and crop/food categories; agree data permissions, local privacy review, contact wording, moderation and workable freshness windows.
4. Agree the measurement baseline, acceptance thresholds, procurement boundary, and staffing and cost envelope. No public launch until G3.

## Source references

- [SHA commit inspected](https://github.com/Shadow-Layer/SHA/commit/0905a90180a792bda26b0ce2e358bdf20f451425); [housing listing model](https://github.com/Shadow-Layer/SHA/blob/0905a90/lib/models/Listing.ts), [listing search](https://github.com/Shadow-Layer/SHA/blob/0905a90/lib/listings.ts), [map UI](https://github.com/Shadow-Layer/SHA/blob/0905a90/components/listings/BrowseMap.tsx).
- [Service-provider registration and discovery](https://github.com/Shadow-Layer/SHA/blob/0905a90/app/api/service-providers/route.ts), [provider feedback](https://github.com/Shadow-Layer/SHA/blob/0905a90/app/api/service-providers/%5Bid%5D/feedback/route.ts), [forum](https://github.com/Shadow-Layer/SHA/blob/0905a90/app/api/forum/posts/route.ts), [report model](https://github.com/Shadow-Layer/SHA/blob/0905a90/lib/models/Report.ts). These links support reuse findings, not runtime readiness.
- Caritas [project working thread](https://hyperagent.com/thread/cmwn95i1k06s707ad16vvh994): Charter §§5.4, 5.8–5.9; Brief §§6.4–6.9; Feasibility Report §§7.2, 7.8, 7.12; Decision and Action Schedule §I.
- [PostGIS spatial queries](https://postgis.net/docs/using_postgis_query.html), [Leaflet](https://leafletjs.com/reference.html), [OSM Foundation tile usage](https://operations.osmfoundation.org/policies/tiles/), [Rushinga RDC planning map index](http://www.rushingardc.co.zw/master-plan/). Listed maps do not establish geometry rights or current ward coverage.
