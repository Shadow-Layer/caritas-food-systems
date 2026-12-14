# Caritas Digital Food Systems Platform — Software Requirements Specification

**CDFSP-SRS-001 · v0.2 · 11 December 2026**
**Status: Controlled working draft for review.** This is the starting requirements baseline for review, not an approved institutional baseline, build authorisation, authority to process personal data, or permission to launch. No gate is recorded as passed. Custodian, approvers and decision authority are unassigned in the reviewed records.

## 1. Purpose and scope

One independently accessible marketplace for discovering agricultural goods and services and contacting providers in Rushinga and Mbire. Digital Hubs are optional support points. The pilot geographic scope is Rushinga and Mbire, not a claim of complete ward or listing coverage. Goats are in scope; up to two extra crop/food categories and service coverage remain to be confirmed. Account-free browse, text/district results and detail views are core. Wards are optional; providers may select an independent district and optional user-confirmed pin. The map is optional and must not replace text discovery. No student accommodation, settlement, checkout, escrow, lending, managed delivery, automated trading, certification or guarantee of fulfilment. Reviews, private reports and forum threads are distinct.

**Decision precedence:** the 11 December product decisions in CDFSP-DA-001 section K supersede older SHA alternatives where they differ. The user will develop locally starting from SHA, retaining, adapting or removing components as required, and later push to GitHub. PostgreSQL remains the selected datastore; replacing SHA’s MongoDB-backed persistence where needed is part of adaptation. The user stated they own SHA; the component review still records applicable third-party obligations and excludes legacy data, credentials and accounts. Keep the existing SHA application framework as the local starting point rather than reopening a framework comparison. PostGIS and production hosting/deployment remain open. Source review of SHA is not runtime evidence.

## 2. Actors and journeys

Roles below are descriptive, not an approved role matrix. A buyer may browse as a guest or sign in for contribution; a provider is a seller/service representative; a reviewer/moderator handles publication or reports; a designated support worker provides consented assistance where staffed. Sponsor, product owner, controller, technical and operations leads and data steward require appointment. Staff access and separation of duties require design review.

| ID | Journey and exception |
|---|---|
| J01 | Guest searches by district/ward/category or a listing location when available, opens a current goat offer and finds a relevant service; works when the map fails or no current matches exist. |
| J02 | Provider registers, submits a good/service with independent district and optional ward/pin, optionally adds a photo; staff reviews private location and submission; material changes return to review. Denied or incomplete submissions remain out of public results. |
| J03 | Buyer uses a consented external route or signs in to send a bounded enquiry to an opted-in provider. Acceptance opens chat; a declined, unaccepted or expired request must not open it. Timing, notifications and fallback are open. |
| J04 | Staff record authority and permission to assist, handle the enquiry, then close it; unstaffed support must not be represented as available. |
| J05 | Signed-in user may review a provider, file a private report or post in a forum according to separate policies; moderators triage without publishing private reports. |
| J07 | Provider reconfirms an offer, withdraws contact permission or lets an offer expire; every public surface follows eligibility, including when scheduled processing fails. |
| J08 | Staff administer the pilot and record evidence, security/privacy events and readiness; no access or gate sign-off is implied by this draft. |

## 3. Requirements and verification

Direction = user direction or existing scope constraint; Direction+TBD = selected behaviour with unresolved design; Trial = pilot assumption; Review/Proposed = draft control, not institutional approval; TBD = open design/authority; Conditional = not selected. Gate labels show decision or verification checkpoints, not approvals already obtained. The companion RTM provides verification methods; none has been executed.

### GOV-01

For institutional handover, record receiving entity, sponsor, accountable roles, acceptance authority and any permitted follow-on discovery. Independent local development is not contingent on those appointments. Maintain versioned SRS, RTM, journeys and change records.

**Basis:** SD-01, SD-02, SD-33 · **Status:** Review · **Checkpoint:** G0/G1 · **Journeys:** J08 · **Verification:** VT-GOV-01

### SCP-01

Deliver one independently accessible agricultural marketplace for Rushinga and Mbire, piloting goats plus up to two additional discovery-selected crop/food categories and relevant services. Ward-first coverage is not a technical prerequisite: listings may be wardless and use independent district plus an optional confirmed pin. Keep student accommodation out. Do not treat optional climate, nutrition, learning or other modules as core scope.

**Basis:** SD-03, SD-04, SD-32 · **Status:** Direction · **Checkpoint:** G1/G3 · **Journeys:** J01,J08 · **Verification:** VT-SCP-01

### ACC-01

Permit guest catalogue browsing. Require sign-in for chat initiation, reviews, private reports and forum posts. Enforce server-side permission and ownership checks on restricted actions.

**Basis:** SD-05, SD-06, SD-25 · **Status:** Direction · **Checkpoint:** G1/G3 · **Journeys:** J01,J02,J03,J05 · **Verification:** VT-ACC-01

### ACC-02

Provide registration, login, recovery and deactivation, using SHA behaviour as reference. Deactivation takes down affected listings; exact verification, role assignments, shared provider ownership and restoration rules require design.

**Basis:** SD-05, SD-06, SD-25 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J02,J03,J08 · **Verification:** VT-ACC-02

### AST-01

Offer staff-assisted enquiries where staffing is available. Require recorded, withdrawable permission before acting on behalf of a person. Core browsing and direct enquiry must not depend on a Hub.

**Basis:** SD-07, SD-12, SD-23, SD-30 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J04 · **Verification:** VT-AST-01

### LST-01

Goods capture item, reported quantity/unit, ward, provider and dated asking price when supplied; confirm price optionality. Services use service area and availability, not stock quantity. Final field validation is open.

**Basis:** SD-08, SD-16 · **Status:** Direction+TBD · **Checkpoint:** G1/G2 · **Journeys:** J02 · **Verification:** VT-LST-01

### LST-02

Require staff review before first publication and return material edits to review. Record decision, actor and time; define material edits, appeals, renewal and interim visibility before production implementation.

**Basis:** SD-09, SD-11 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J02,J07 · **Verification:** VT-LST-02

### LST-03

Use configurable initial freshness periods of 7 days for perishable goat/crop offers and 30 days for services; confirm workload, reminder schedule and expiry calculation before public release.

**Basis:** SD-10, SD-30 · **Status:** Trial · **Checkpoint:** G2/G3 · **Journeys:** J02,J07 · **Verification:** VT-LST-03

### LST-04

Apply the same eligibility policy across public list, search, detail, map, counts and caches. Exclude pending, expired and removed listings from public delivery; enforce expiry even if housekeeping fails. Define refresh limits and contact-withdrawal scope separately.

**Basis:** SD-09, SD-10, SD-11 · **Status:** Direction+TBD · **Checkpoint:** G2/G3 · **Journeys:** J01,J07 · **Verification:** VT-LST-04

### GEO-01

Ward functionality is optional. Listings and providers may store an independent Rushinga/Mbire district without a ward. Existing ward records and ward labels are preserved and remain optional. A complete verified ward register and authoritative ward geometry are not prerequisites for listing, text discovery or the real basemap. Any geometry used must have validated provenance and publication rights.

**Basis:** SD-03, SD-13, SD-15, SD-24 · **Status:** Direction+TBD · **Checkpoint:** G2/G3 · **Journeys:** J01 · **Verification:** VT-GEO-01

### GEO-02

Providers may tap or drag a private pin and explicitly confirm a latitude/longitude. District, ward and pin are not proofs of one another. The exact selected coordinate is private by default and is visible only to the provider and authorised staff. Public marker precision and publication consent remain open decisions. Do not expose exact household or farm positions; real public markers remain disabled until an approved safe public representation replaces the existing restriction.

**Basis:** SD-14, SD-21, SD-23 · **Status:** Direction · **Checkpoint:** G1/G3 · **Journeys:** J01,J02 · **Verification:** VT-GEO-02

### DSC-01

Provide mobile-friendly keyword, category and ward discovery with useful empty and failure states. Test on a low-end Android. Exact languages, accessibility acceptance and performance targets are open.

**Basis:** SD-15, SD-29 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J01 · **Verification:** VT-DSC-01

### PRC-01

Keep dated, self-declared asking prices separate from independently sourced market observations. Label price type, date, currency and unit; label source for observations when enabled. Do not imply transaction prices or certification.

**Basis:** SD-08, SD-16, SD-24 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J01,J02 · **Verification:** VT-PRC-01

### CON-01

Support separately selected WhatsApp, SMS and phone contact where the provider separately permits disclosure, with no public disclosure by default. Store contact data separately from publication permission and allow withdrawal.

**Basis:** SD-11, SD-12, SD-23 · **Status:** Direction · **Checkpoint:** G1/G3 · **Journeys:** J03,J07 · **Verification:** VT-CON-01

### CON-02

A signed-in buyer submits a bounded enquiry to a provider who has opted into in-app chat. Create the conversation only after provider acceptance. Limit message access to participants, apart from any separately authorised safeguarding workflow; chat does not require public phone disclosure.

**Basis:** SD-06, SD-12, SD-20, SD-25 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J03 · **Verification:** VT-CON-02

### CON-03

Resolve whether withdrawing permission for a public contact channel alone hides that channel or unpublishes the listing. Regardless, do not expose withdrawn details. Specify no-route fallback and cache removal timing.

**Basis:** SD-11, SD-12, SD-23 · **Status:** TBD · **Checkpoint:** G2/G3 · **Journeys:** J03,J07 · **Verification:** VT-CON-03

### CON-04

Show “Enquiry only — no transaction is processed here” at handoff. Treat successful enquiry as contact made, not a click or completed sale. Exclude payments, checkout, escrow, lending, managed delivery, automated trading and certification.

**Basis:** SD-12, SD-34 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J03,J04 · **Verification:** VT-CON-04

### TRU-01

Allow one editable review per signed-in reviewer per provider, and provider replies. Do not claim verified purchases; final eligibility and moderation rules remain open.

**Basis:** SD-17, SD-20 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J05 · **Verification:** VT-TRU-01

### TRU-02

Route signed-in reports to a private staff queue, separate from reviews and forum content. Adopt a named triage window and escalation workflow before release.

**Basis:** SD-18, SD-20, SD-30 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J05,J08 · **Verification:** VT-TRU-02

### TRU-03

Allow broad forum reading and require sign-in for posting. Configure categories and moderation without housing-specific roles. Forum posts are not inventory.

**Basis:** SD-19, SD-20 · **Status:** Direction+TBD · **Checkpoint:** G1/G3 · **Journeys:** J05 · **Verification:** VT-TRU-03

### TRU-04

Define approved block/report, harassment, impersonation, fraud and appeals workflows, including bounded staff access to necessary chat evidence.

**Basis:** SD-12, SD-17, SD-18, SD-19, SD-20 · **Status:** TBD · **Checkpoint:** G2/G3 · **Journeys:** J03,J05,J08 · **Verification:** VT-TRU-04

### MED-01

Listing photos are optional. Strip metadata and require staff review before public delivery; final size, types and retention remain open.

**Basis:** SD-14, SD-21, SD-23 · **Status:** Direction+TBD · **Checkpoint:** G2/G3 · **Journeys:** J02 · **Verification:** VT-MED-01

### FLD-01

Do not presume offline capture is selected. If approved, specify private local queue, authorisation, sync and conflict handling; independent online service remains the baseline.

**Basis:** SD-07, SD-22, SD-30 · **Status:** Conditional · **Checkpoint:** G2 if selected · **Journeys:** J04 · **Verification:** VT-FLD-01

### PRV-01

Use synthetic data for development and tests. Before relevant real processing, document controller, applicable lawful basis, notices, access, retention, rights, incident response and processor arrangements.

**Basis:** SD-12, SD-20, SD-23, SD-24 · **Status:** TBD · **Checkpoint:** Before processing/G2/G3 · **Journeys:** J02,J03,J04,J08 · **Verification:** VT-PRV-01

### DAT-01

Record source, rights, permitted uses, update owner and verification date for each real dataset. Use a fresh data store: import no SHA legacy accounts, credentials or records.

**Basis:** SD-13, SD-16, SD-24 · **Status:** Review · **Checkpoint:** G2/G3 · **Journeys:** J01,J08 · **Verification:** VT-DAT-01

### SEC-01

Design least-privilege staff access, staff MFA, auditable moderation, abuse controls and recovery controls. Set formal acceptance criteria before release.

**Basis:** SD-05, SD-20, SD-25 · **Status:** Proposed · **Checkpoint:** G2/G3 · **Journeys:** J02,J03,J05,J08 · **Verification:** VT-SEC-01

### ARC-01

Use SHA as the local starting codebase; retain, adapt or remove components per requirements, with PostgreSQL as the target datastore in a separate project. The user develops locally and will push to GitHub later; user states SHA ownership. Document component reuse and applicable third-party obligations. Decide framework and PostGIS separately; do not carry over MongoDB or legacy data by default.

**Basis:** SD-04, SD-26, SD-27 · **Status:** Direction — ownership confirmed by the user; third-party obligation review remains · **Checkpoint:** Before copying/G2 · **Journeys:** J08 · **Verification:** VT-ARC-01

### OPS-01

Approve hosting, environments, support coverage, budget, backup and recovery targets; name primary and backup staff for publishing, renewals, reports and assisted contact.

**Basis:** SD-10, SD-20, SD-28, SD-29, SD-30 · **Status:** TBD · **Checkpoint:** G2/G3 · **Journeys:** J04,J07,J08 · **Verification:** VT-OPS-01

### MEL-01

Approve pilot baselines, metrics and stop/expand thresholds. Track successful contact separately from click-outs and completed sales; minimise personal data in measurement.

**Basis:** SD-31, SD-34 · **Status:** TBD · **Checkpoint:** G2/G3/G4 · **Journeys:** J01,J03,J04,J08 · **Verification:** VT-MEL-01

## 4. Core data and interface boundaries

Separate account and provider profiles, goods offers, services, ward references, seller asks and price observations, consent records, assisted enquiries, chat requests and conversations, reviews and replies, private reports, forum posts, photos and audit evidence. Separate public and restricted fields and interfaces. Public discovery must work without map services; no payment interface or live SHA data integration. Approved external contact action may open a phone/SMS/WhatsApp client; activation is not evidence that contact occurred. Auth, messaging delivery, data-source interfaces and production retention schedules remain design decisions.

## 5. Local development and institutional handover gates

| Priority | Gate or affected work | Closure evidence / next action |
|---|---|---|
| 1 | **Local implementation — not gated by Caritas acquisition, procurement, GitHub or public release** | Start from SHA in a separate local project, record keep/adapt/remove choices, build fresh PostgreSQL persistence with synthetic data, and exercise district/text/map discovery and the provider pin workflow. Ward is optional. Check applicable third-party terms before redistributing components; do not import legacy records, accounts or credentials. |
| 2 | **Pilot geography / G1** | All wards in Rushinga and Mbire are the intended catalogue geography. Validate each district’s ward IDs, labels and source before claiming full ward coverage. Geometry and publication rights are required only for the optional real map; real service coverage and other categories remain unverified. Use fictional fixtures locally. |
| 3 | **SD-11 — blocks final withdrawal acceptance** | Decide channel-only removal versus whole-listing removal. Never expose withdrawn details. Draft recommendation: remove the affected number and buttons while retaining an otherwise eligible listing; separately define fallback if no route remains and cache invalidation timing. This does not block other local work. |
| 4 | **GitHub — later handoff** | The user will push later; verify repository access and remote state at that point. No integration write is needed to start locally. |
| 5 | **G0 at Caritas handover; G2 separate from local development** | Record Caritas authority, receiving entity, accountable sponsor and acceptance delegation at handover. Any Caritas purchase, funding or procurement requires its separate process; none is committed. Earlier charter gate labels remain references to institutional obligations, not approval to act on Caritas’s behalf. |
| 6 | **G3 post-development; G4 continuation** | Before public pilot demonstrate lawful data processing, coverage and trained staffing, withdrawal/expiry, access checks, safeguarding, low-end-device operation and restore. Later evaluate continuation. Do not confuse local development with authority to process real data or to launch. |

**Revision history:** v0.2 records the user's two-district pilot scope and independent local-development route; institutional sequencing is handled at acquisition/handover and release. Previous v0.1 remains historical.

## 6. References

- CDFSP-CH-001, CDFSP-PB-001 and CDFSP-FR-001 (working project controls); CDFSP-DA-001 §K (decision evidence and residuals); CDFSP-IMPL-001, implementation stages and tracker (delivery controls). [Drive governance folder](https://drive.google.com/drive/folders/1m9LHAytlbMZKACgkRPl8Hn4MsYxa4USW).
- [Project conversation and user decisions](https://hyperagent.com/thread/cmwn95i1k06s707ad16vvh994); [pinned SHA evidence](https://github.com/Shadow-Layer/SHA/commit/0905a90180a792bda26b0ce2e358bdf20f451425), with per-decision references in DA-001.
- Companion CDFSP-RTM-001 v0.2. Update SRS and RTM together through recorded change control.
