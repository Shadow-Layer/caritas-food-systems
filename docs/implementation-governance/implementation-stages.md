# Caritas Digital Food Systems Platform

> **Current local build precedence:** [Local delivery direction](LOCAL-DELIVERY-DIRECTION.md) supersedes any older geography, stack, gate or publishing assumptions below. Older planning and approval evidence is preserved.

> **Decision update — 11 December 2026 (user direction, not institutional approval):** The user selected PostgreSQL for SD-26, stated they own SHA (SD-27), and selected adapting SHA (SD-04). This supersedes earlier text treating the MongoDB comparison or SHA ownership as undecided; PostGIS, application framework, detailed adaptation, third-party rights and all institutional gate approvals remain open. No SHA legacy data, accounts or credentials are imported. See CDFSP-DA-001 section K. Historical plan tasks remain planned, not completed.

## End-to-End Implementation Stages and Step-by-Step Delivery Plan

| Document control | Entry |
|---|---|
| Proposed ID | CDFSP-STAGES-001 |
| Version / date | 0.3 / 11 December 2026 |
| Status | Working draft for review; not approval to discover, build, procure, process live data, launch or expand |
| Product | One independently accessible agricultural goods and services marketplace, initially proposed for Rushinga District, Zimbabwe |
| Proposed custodian | Project manager (PM); all named roles and delegations remain to be confirmed |
| Repository | `Shadow-Layer/caritas-food-systems` — public; repository population and this file's publication are not assumed |
| Authority | CDFSP-CH-001 Charter and formal gate decisions; this plan elaborates, but does not override, those controls |
| Related records | CDFSP-PB-001 Brief; CDFSP-FR-001 Feasibility Report; CDFSP-DA-001 Decision and Action Schedule; CDFSP-IMPL-001 Implementation Baseline |

## 1. Purpose, status and boundaries

This file is the working delivery roadmap from initiation through discovery, design, delivery, pilot, operational acceptance and project closure, followed by service operation and eventual retirement. It also defines a practical Kanban system and specifies what to record **during work**, at **work-item checkout**, at **stage/gate checkout**, and at **final product/project checkout**. The platform remains an evolving service: final project acceptance is not proof of permanent completion or permission to expand.

**Evidence status:** this is a plan, not an activity report. All checkboxes, example backlog entries, acceptance criteria, roles, owners, dates, thresholds and WIP limits are proposed unless separately recorded as agreed. Existing controlled drafts do not establish approval. A link, screenshot, CI result or demo alone does not prove a requirement was accepted; record the implementation, verification method and actual outcome.

**Product guardrails**

- One online, mobile-friendly catalogue for agricultural goods, services, provider reviews and moderated discussions; no student accommodation or second vertical. The website is independently accessible; Digital Hubs are optional access, training and support points, not required infrastructure.
- Public list, search and ward browsing must work without map tiles. The map is an optional view governed by the same publication rules. Unknown coverage is not zero. The pilot starts with goats and up to two locally selected crop/food categories, plus appropriately verified services; wards, categories and thresholds are not yet approved.
- Listings are staff-reviewed, dated and expire unless reconfirmed; public eligibility is enforced on every public surface even if a scheduler fails. Provider contact publication requires distinct permission and can be withdrawn. Reviews, private reports and forum discussions are distinct; a forum post is not inventory and a rating is not certification.
- No payments, checkout, escrow, lending, managed delivery, automated trading, formal certification or guaranteed fulfilment. In this file, **checkout** means a documented readiness/acceptance review, not a commerce checkout.
- The application/database stack remains proposed, not approved. Compare the proposed Next.js/TypeScript and PostgreSQL/PostGIS approach with a MongoDB option, assess operations and record one decision before committing. Do not treat earlier Django/DRF feasibility discussion as an approval.
- SHA reuse is selective and rights-gated. Confirm relevant rights before copying source; no licence file was observed in the inspected snapshot. No legacy SHA credentials, accounts or data are imported by default. Use synthetic data until authority and safeguards for real data are confirmed.

## 2. Governance, gates and stage map

**Proposed responsibilities:** sponsor—mandate and G0–G4 decisions; PM—plan, evidence and gate packs; product owner—priorities and acceptance recommendations; technical lead—architecture, engineering quality and technical release recommendation; operations owner—staffing, moderation, support and service handover; data/GIS steward—source rights and quality; privacy/legal and security reviewers—safeguards; finance/procurement—cost and authority; MEL lead—measurement; independent witness and representative users—observed verification. One person may hold multiple roles only if conflicts and delegated authority are documented. Names and backups are to be appointed.

| SDLC stage | Primary outputs | Engineering phase / charter relationship | Gate or checkout |
|---|---|---|---|
| S0 Initiation and authority | Charter, ownership, discovery remit and control registers | Engineering phase 1; Charter workstream 1 | **G0** authorises bounded discovery only |
| S1 Discovery and feasibility | Comparator research, stakeholder evidence, user needs, pilot shortlist and feasibility updates | Engineering phase 1; Charter workstreams 1–2 | **G1** accepts discovery and authorises detailed design |
| S2 Requirements and service design | Baselined requirements, workflows, prototype and test/measurement design | Engineering phase 1; Charter workstreams 1–2 | Design checkout; feeds G2 |
| S3 Architecture, data and investment readiness | Architecture decisions, source rights, validated pilot data, security and operational/cost plan | Engineering phase 1; Charter workstream 2 | **G2** required before major build/procurement |
| S4 Foundation and engineering setup | Governed repository, environments, CI, synthetic fixtures and supportable engineering process | Engineering phase 2; Charter workstream 3 | Foundation checkout; subject to granted scope/authority |
| S5 Core marketplace delivery | Approved, findable and expirable offers and services; staged goat-and-vet journey | Engineering phase 2; Charter workstreams 3–4 | Core technical checkout in staging |
| S6 Trust, community and operations | Moderation, review/report/forum flows, auditing, privacy and support processes | Engineering phase 3; Charter workstreams 3–4 | Feature and operations checkout |
| S7 Integrated verification and readiness | Witnessed testing, security/privacy checks, restore and release pack | Engineering phase 3; Charter workstreams 4 and 6 | **G3** public pilot deployment decision |
| S8 Pilot deployment and validation | Controlled release, live operations, monitoring and evaluation | Engineering phase 4; Charter workstream 6 | Pilot review; pause/rollback when necessary |
| S9 Acceptance, handover and continuation decision | Final acceptance dossier, operating ownership, residual risks and funding decision | Engineering phase 4; Charter workstream 7 | **G4** continue, narrow, redesign or stop |
| S10 Operate, improve, expand or retire | Supported service, change control, expansion/retirement evidence | Post-project operations; Charter workstream 7 | Separately authorised changes; no automatic expansion |

The Charter has seven workstreams and G0–G4; the implementation baseline has four **engineering phases**. The S0–S10 stages are a planning decomposition, not replacement approval gates or a calendar. Work may overlap only within existing authority. G0 before institutional discovery; G1 for detailed design; G2 before major build/procurement; G3 before public pilot; G4 before continued operation or expansion. Conditional climate, nutrition, education and other contextual modules may be explored early but need their own source, privacy and feature-release approval; they do not automatically block the core pilot.

**Gate process:** PM assembles a versioned pack and open risks/deviations; relevant reviewers state pass/fail/limitations; authorised sponsor records **proceed, hold, redesign or stop**, conditions, owner and date. Approval cannot be implied by passing a test, a Kanban card moving, or silence. Legal and material data-protection obligations cannot be waived by a delivery manager to meet a date. A conditional approval must name exactly what may proceed, restrictions, owner and closure date; a failed mandatory condition remains blocking.

## 3. Stage-by-stage delivery plan

For every stage: open linked Kanban items; maintain the evidence and decision records in §6; perform work only under approved remit; request independent review where indicated; complete the checkout record in §7. No dates, budgets, people or numerical thresholds below are implied to be approved.

### S0 — Initiation and authority

### Objective

Establish a controlled mandate, accountable ownership and safe working practices before institutional discovery.

### Step-by-step activities

1. Confirm the Caritas owning entity, accountable sponsor, PM, product/operations ownership, legal/privacy reviewer and finance delegation; record vacancies, deputies and conflicts.
2. Review the Charter, Brief, Feasibility, Decision Schedule and implementation baseline. Record scope, exclusions, assumptions, dependency boundaries and outstanding decisions; set decision authority and change-control process.
3. Define a bounded discovery remit, research safeguards, confidentiality and spending ceiling; establish secure access for restricted records. Produce initial stakeholder, risk, issue, dependency and decision logs.
4. Identify all existing controlled project records and record their versions and decision status.
5. Agree where public-safe documentation and restricted evidence will be held, and who can access each.
6. Capture assumptions separately from confirmed facts and appoint an owner and review date for each blocker.
7. Prepare the G0 decision pack and explicitly record what discovery and expenditure are authorised.

### Deliverables and evidence

proposed/authorised charter and initiation record, role/delegation matrix, discovery terms, confidentiality/research protocol, RAID and decision logs.

### Exit gate / checkout — G0

authorised executive records named ownership, lawful discovery constraints and scope/spending authority. If absent, hold institutional discovery; drafting synthetic examples alone is not authorisation.

### S1 — Discovery and feasibility

### Objective

Understand user needs, existing alternatives, feasibility and constraints before deciding what to build.

### Step-by-step activities

1. Observe farmers, buyers, service providers and staff using current options such as calls, agents, messaging and existing platforms; capture time, success, costs, device/connectivity and gaps. Include women, youth, disabled people and non-Hub users, with a lawful protocol.
2. Test the goat-and-nearby-service task, contact and update willingness, languages, accessibility and assistance requirements. Record representative task observations and nonresponse; do not invent statistical targets.
3. Identify candidate wards, services and up to two crop/food categories; review seasonality and staffing. Consult data custodians on geography, price observations, source quality and rights; do not represent participation as an agreement.
4. Assess alternatives, institutional fit, initial workload, field routes, affordability, legal/privacy path and key risks. Separate evidence from assumptions and note the no-build/collaborate option.
5. Catalogue the source and date of each research or existing-channel observation; classify findings as verified, inferred, unverified or blocked.
6. Document the discovery participant selection and accessibility accommodations without publishing identities.
7. Assess whether an existing service, partnership or no-build option can satisfy the same needs.
8. Produce a prioritised problem statement and record contradictory or missing evidence before requesting G1.

### Deliverables and evidence

research plan and restricted notes, anonymised synthesis, comparator/baseline study, stakeholder map, candidate selection rationale, feasibility revision, assumptions and risk updates.

### Exit gate / checkout — G1

sponsor accepts credible user and comparator evidence, named proposed owners, pilot shortlist and design basis; unresolved issues have owners. G1 does not authorise procurement or public processing.

### S2 — Requirements and service design

### Objective

Translate discovery evidence into testable requirements, accessible workflows and a verifiable service design.

### Step-by-step activities

1. Define actors, journeys, permissions and exception paths for public search, provider onboarding, moderation, contact, correction, withdrawal, expiry, reviews, private reports and forum; define accessible assisted and unassisted alternatives.
2. Create a requirement catalogue with IDs, priority, rationale, acceptance criteria, source, owner, dependencies, risk, verification method and links to tests/decisions. Define non-functional needs: security, accessibility, performance on low-end phones, resilience, observability, privacy and maintainability.
3. Define data dictionary, listing and provider lifecycle, material-edit review, source/price types, currency/units, timezone and expiry rules, contact consent, geographic precision, moderation and dispute/appeal procedures. Household/private coordinates and reports remain restricted.
4. Prototype the text-first goat search and optional map with synthetic data. Agree measurement definitions, sampling and proposed success/stop thresholds from evidence; mark all values unapproved until signed.
5. Assign unique requirement IDs and distinguish mandatory pilot requirements from deferred or conditional capabilities.
6. Specify entry, transition and exit criteria for every provider and listing status, including corrections and material changes.
7. Review role boundaries, denial paths, consent wording, data minimisation and retention with the appropriate owners.
8. Create test cases and a requirement-to-evidence mapping before implementation; define suitable synthetic examples.
9. Walk representative users and operators through the proposed service and record findings, changes and unresolved issues.

### Deliverables and evidence

requirements baseline and traceability matrix, journey/service blueprint, accessible prototype and observation results, data dictionary, lifecycle/state rules, moderation/consent drafts, MEL and verification strategy.

### Exit gate / checkout

product, technical, operations and privacy reviewers record design findings; sponsor approves scope changes within delegation. Every mandatory requirement has an identifiable test and owner; open decisions feed G2.

### S3 — Architecture, data and investment readiness

### Objective

Resolve technology options, data rights, security and affordability before seeking authority for major build or procurement.

### Step-by-step activities

1. Obtain documented rights for each proposed SHA component or implement cleanly from requirements; document keep/replace/remove decisions, dependencies and security status. Do not import old records, identities or credentials.
2. Run the bounded Next.js/PostgreSQL/PostGIS versus MongoDB comparison, including list/map parity, unique reviews, migrations, operational effort and recovery. Record rationale, limitations and one selected datastore in an approved ADR; retain the option to change through control.
3. Validate and version pilot ward identifiers/geometry, coordinate systems, topology, sources, licences, publication precision and steward agreements. Prepare a source catalogue, lineage, field validation and data-quality sample; geography and product logic may not imply unsupported coverage.
4. Model threats, personal-data flows, retention, lawful basis, hosting/transfer and incident response with qualified local review. Compare hosting, deployment, backup, vendor exit, access and recurrent costs. Establish monitored operations and staffing assumptions.
5. Catalogue each eligible SHA component by source commit and rights decision; use a clean-room implementation when permission is unavailable.
6. Run comparable synthetic-data spikes for the candidate datastore options and record migrations, uniqueness, spatial/list parity and operational trade-offs.
7. Obtain source permissions and validate ward identifiers, geometry vintage, precision and field-sample quality.
8. Document architecture, trust boundaries, data flow, failure handling and dependencies in reviewed diagrams and ADRs.
9. Compare implementation, staffing, hosting, support, recovery and vendor-exit costs; record funding assumptions.
10. Resolve or escalate material privacy, legal, rights, security, geography and funding blockers before requesting G2.

### Deliverables and evidence

ADRs, code rights register, architecture/data-flow diagrams, threat model, privacy/legal review and data processing records, GIS/source QA, validated sample, options/cost comparison, procurement plan and operating model.

### Exit gate / checkout — G2

sponsor, finance, technical, data and privacy reviewers find validated/licensed pilot data and sample records, credible staffing/skills, rights and lawful hosting path, options and approved pilot/operating budget sufficient for the bounded commitment. Record unresolved dependencies and procurement authority. If material blockers remain, hold major build/procurement.

### S4 — Foundation and engineering setup

### Objective

Establish a reproducible, secure engineering foundation and isolated environments within authorised scope.

### Step-by-step activities

1. Establish authorised repository access, branch protection/review expectations, issue templates and least-privilege roles. Record repository state and intended environment access without publishing credentials.
2. Set up isolated development, staging and pilot environments; dependency locking, CI, secure configuration/secrets storage, error reporting, migration and backup approach. Confirm host and spend authority before procurement. Use synthetic fixtures only.
3. Establish coding standards, accessibility/security checks, dependency review, test conventions, logging redaction, PR template and deployment/rollback procedures. Rehearse that a clean checkout can install, test and start with approved instructions once code exists.
4. Document the actual repository and environment state rather than assuming that a remote, application or deployment already exists.
5. Create a clean setup procedure and verify it with a separate environment once the approved stack exists.
6. Add build, lint, type, test and dependency checks appropriate to the chosen stack; protect secrets and restrict privileged access.
7. Create fictional fixtures and test that environment-specific configuration and backup locations are excluded from Git.
8. Record branch/review rules, traceability conventions and release ownership before feature work begins.

### Deliverables and evidence

access matrix, repository/environment inventory, setup guide, CI configuration and run links, dependency and secret-management policy, synthetic fixture catalogue, initial release/rollback runbook.

### Exit gate / checkout

technical reviewer confirms setup, access, CI and clean-environment instructions with actual run evidence; open security and environment risks are tracked.

### S5 — Core marketplace delivery

### Objective

Deliver the staged goods-and-services marketplace and demonstrate the core discovery journey with synthetic data.

### Step-by-step activities

1. Build server-enforced provider/account and staff permissions, contributor drafts, submission and moderation with decisions, source attribution, timestamps and audit events. Re-review material changes; allow correction and withdrawal.
2. Implement current goat and selected crop/food offers with quantity/unit, confirmation time, expiry, optional labelled indicative ask/currency/unit; model services by area, hours/availability and review date rather than inventory. Keep market observations separate and dated.
3. Deliver public keyword/category/ward search, listing/provider detail and optional map from one policy; enforce approved, published, non-expired and non-withdrawn eligibility in detail, search, maps, counts, feeds and caches. Test expiry with scheduler stopped. Do not expose private contact or exact household location.
4. Provide separately consented contact routes and withdrawal propagation; ensure usable text-first paths without map tiles or login. Exercise synthetic pending → approved → find → contact → expiry/withdrawal and nearby service end to end.
5. Implement the provider and membership data model and enforce contributor, moderator and administrator permissions server-side.
6. Implement separate goods and service fields and validate units, quantities, recency and pricing semantics.
7. Create submission, correction, staff approval, publication, reconfirmation, expiry, withdrawal and removal transitions with audit events.
8. Centralise the eligibility predicate for search, detail, counts, optional map and public interfaces; verify time-boundary and stopped-scheduler cases.
9. Implement consented contact presentation and cache invalidation, including a test that revocation removes all public contact surfaces.
10. Implement ward browsing and low-bandwidth list/detail fallback first, then add an optional map from the same eligible data.
11. Run the end-to-end goat-and-veterinary-service task using fictional fixtures and log defects and evidence.

### Deliverables and evidence

linked PRs and reviewed code, migrations, API/data contracts, unit/integration/E2E tests, accessibility and low-bandwidth findings, data and consent rules, staged demo and traceability updates.

### Exit gate / checkout

technical and product reviewers witness the staged synthetic journey, policy parity and exception cases; record failing tests and defects. Staging success does not approve a public release.

### S6 — Trust, community and operational capability

### Objective

Deliver distinct trust and community workflows and prepare the people and procedures needed to operate them.

### Step-by-step activities

1. Implement distinct public provider reviews, private issue reports and moderated discussions/replies (optional votes if approved). Apply review eligibility: one active review per author/provider, no self-review, provider reply and moderator visibility controls; no invented verified-purchase badge.
2. Route reports privately; moderate abuse, personal information and disputes; prevent forum entries becoming inventory. Record actions, actor, reason and time while limiting staff access and protecting complainants.
3. Complete provider verification, correction, expiry reminders, service review, operator handoffs, escalation and support procedures. Optional offline intake must use a private queue, reconcile failed sync and duplicates and never publish directly.
4. Train primary and backup stewards/moderators. Rehearse safe test cases including prohibited content and contact withdrawal without exposing real sensitive information.
5. Implement review ownership/uniqueness, self-review prohibition, provider replies, reporting and moderation controls as separate permissions.
6. Keep private reports inaccessible to the public and prevent forum posts or reviews from implicitly creating or certifying offers.
7. Define moderator handling for abuse, personal information, appeals, inaccurate content and conflicts of interest.
8. Set up operational queues, role separation, audit events, renewal reminders, service reviews and support escalations.
9. Train primary and backup staff on consent withdrawal, content correction, incidents and safe handling of restricted evidence.
10. If optional offline intake is approved, test private-queue isolation, duplicate resolution, retries and failed-sync recovery.

### Deliverables and evidence

trust and safety policy, review/report/forum requirement and test matrix, moderation and escalation runbooks, audit specification, training material and attendance/competency evidence, support rota draft.

### Exit gate / checkout

product and operations reviewers witness role-appropriate review, report and forum scenarios; confirm trained coverage and unresolved abuse/privacy issues. No unresolved critical issue may be treated as accepted by moving a card.

### S7 — Integrated verification and public pilot readiness

### Objective

Verify the complete service and assemble evidence for a controlled public-pilot decision.

### Step-by-step activities

1. Run the approved test plan in staging: unit, integration, end-to-end, regression, security/permissions, accessibility, compatibility, low-bandwidth, load appropriate to measured needs, privacy and data quality. Record environments, build SHA, test data, expected/actual results and defect IDs.
2. Independently witness the goat-and-nearby-service task, including ward/precision, current reported count, confirmation date, indicative ask, contact route, review/report/discussion and assisted/unassisted usability. Test no-map fallback and failed sync where used.
3. Verify no expired, pending or withdrawn record appears in any public read or count with scheduler stopped; test stale-cache invalidation, contact permission withdrawal, generalised locations and private reports. Audit source licences and current content; agree release thresholds rather than inventing them.
4. Rehearse deployment, rollback and independent backup restoration in a safe environment; record recovery time and data loss observed against agreed targets. Verify incident escalation, moderation staffing, support cover, consent wording and data retention.
5. Create a release-candidate inventory linking each requirement to implementation, verification case, execution result and defect.
6. Verify every role boundary, including unauthorised API access, private reports, staff audit data and withdrawn contact.
7. Run current/expired/withdrawn boundary tests across list, detail, map, counts, caches and public interfaces with background jobs disabled.
8. Document tested devices, accessibility needs, network conditions and the no-tile browsing outcome.
9. Sample pilot data and check source rights, dates, units, consent, ward precision and missing coverage.
10. Perform and independently witness a restore and a rollback rehearsal; record observed recovery measures against agreed objectives.
11. Prepare the G3 pack, assign owners for noncritical exceptions and request an explicit sponsor decision.

### Deliverables and evidence

complete requirement-to-test matrix and run results, defect/risk register, independent witness record, data-quality audit, privacy/security review, accessibility findings, restore/rollback drill, operational readiness and pilot release pack.

### Exit gate / checkout — G3

sponsor decides public pilot only after independent witnessed journey, current enough consented content, data/source rights, accessible search, freshness/withdrawal, correct trust flows, no unresolved critical security/privacy issues, named coverage and successful restore. Document any acceptable noncritical residuals and owner. Failure means hold, fix and retest—not silent waiver.

### S8 — Controlled pilot deployment and evaluation

### Objective

Operate and evaluate a controlled pilot against real user needs and the existing-channel baseline.

### Step-by-step activities

1. Release the approved version under the deployment runbook; record release SHA, change window, approval, deployment checks, responsible operators, communication, rollback triggers and actual outcome. Roll back or pause when stop criteria are reached.
2. Staff moderation, listing verification/renewal, private reports, user support and incident response with trained primary and backup coverage. Correct inaccurate information and maintain withdrawal and expiry controls.
3. Measure discovery completion and time against current channels, confirmed contacts versus attempts with unknowns separate, accuracy/freshness, coverage, accessibility, repeat use, queue age, staffing and recurrent costs. Protect small groups and personal data in reporting.
4. Review incidents, actual costs and qualitative evidence at an agreed cadence. Maintain dated baseline, sampling method, denominators, seasonal constraints and missing-data limitations; recommend continue, narrow, redesign or stop.
5. Confirm the exact approved release, operator, deployment window, support contacts and rollback triggers.
6. Execute the controlled release and verify eligibility, contact, service discovery, monitoring and error handling.
7. Review moderation, report response, verification, renewals and support coverage at the agreed operational cadence.
8. Sample records and follow up contacts lawfully; distinguish confirmed results, failed attempts and unknown outcomes.
9. Compare task outcomes, inclusion, workload and costs against the discovery baseline with stated sampling limitations.
10. Document incidents, changes and lessons; pause or roll back if an agreed safety or service threshold is breached.

### Deliverables and evidence

release log, monitoring/incident and support records, moderation audits, verification samples, MEL dashboard/reports, operational cost and staffing reports, retrospective and change log.

### Exit gate / checkout

pilot report reviewed by users/operations/technical/MEL and privacy leads; remaining risks, fixes and recommendation are ready for G4. A successful deployment or click count alone does not demonstrate useful outcomes.

### S9 — Final product acceptance, handover and project closeout

### Objective

Complete evidence-based product acceptance, operational handover and a documented continuation decision.

### Step-by-step activities

1. Trace each in-scope requirement to implementation, independent or appropriate verification, recorded result and acceptance decision. Record defects, nonconformities and explicit exclusions; no unapproved expansion becomes accepted scope.
2. Demonstrate recovery, support, access revocation, escalation and knowledge transfer; hand over operating and source agreements, monitoring, staffing/backup rota, licences, architecture, deployment/rollback, data dictionary, privacy and support materials. Verify funding and ownership for the proposed next period.
3. Reconcile milestones, deliverables, costs, contracts, licences, open risks and lessons. Transfer each residual risk/defect with severity, impact, named owner, due/review date and agreed acceptance; distinguish a condition of release from a post-acceptance improvement.
4. Reconcile all requirements with test results and recorded acceptance; identify any unimplemented, deferred or unverified capability.
5. Inspect open defects and risks individually and assign severity, accountable owner, treatment and review date.
6. Verify transfer of runbooks, source permissions, service access, backup procedures, support contacts and operational knowledge.
7. Demonstrate that primary and backup staff can perform release, moderation, restoration and escalation responsibilities.
8. Prepare the G4 options and funding decision, with evidence for continue, narrow, redesign or stop.
9. Obtain separate product-acceptance, continuation and project-closure decisions from the appropriate authorities.

### Deliverables and evidence

final acceptance dossier and traceability, approved exception/residual register, handover checklist, training/recovery evidence, operating budget and ownership, complete gate decisions, closure report and lessons learned.

### Exit gate / checkout — G4

sponsor records continue, narrow, redesign or stop based on repeated use/usefulness, inclusion, data quality, affordable recurrent funding/staffing and accepted operations. Sign the final product acceptance and project closure separately; project closeout does not silently approve expansion. If not accepted, document hold, remedial work and review.

### S10 — Service operation, improvement and eventual retirement

### Objective

Sustain, improve, expand or retire the service only under appropriate operating and decision authority.

### Step-by-step activities

1. Operate within an agreed service plan: monitoring, support, privacy requests, vulnerability/patch management, dependencies, renewals, accessibility, backups, restoration drills, access reviews, source/licence renewals, finance and periodic data-quality audits.
2. Feed incidents, user feedback and measured needs into the same Kanban system; apply change control and test/release gates. Expansion by ward, new categories, integrations or contextual layers requires evidence, staff/funding and a separate approved decision.
3. Plan safe suspension or retirement: decision and user communications; stop collection, disable public contacts/listings and integrations, preserve/transfer necessary records lawfully, delete data per approved retention schedule, revoke access, cancel vendor arrangements and verify completion.
4. Perform periodic monitoring, permission and access review, dependency/patch review, restore rehearsal and data-quality sampling.
5. Review costs, staffing, training, support demand and permissions for all recurring source data.
6. Route enhancements, incidents and new risks through Kanban and applicable change and release controls.
7. For each proposed new ward, category or contextual source, document data rights, quality, staffing, costs and approval before release.
8. For retirement or suspension, approve a communications, retention, transfer, deletion and service/vendor shutdown plan.
9. Verify completed access revocation and disposal or transfer and retain a restricted, signed closeout record.

### Deliverables and evidence

periodic service reviews, incident/postmortem records, patch and access reviews, restoration results, updated cost/service model, change approvals, and when applicable a signed retirement checklist and deletion/transfer evidence.

### Exit gate / checkout

operations owner accepts each change and periodic review under delegated authority; sponsor approves expansion or retirement. Closing the project is not a substitute for operating the service safely.

### 3.1 Core marketplace modules and completion criteria

The following work packages expand S4–S6. Each is **proposed** and follows the same engineering cycle: confirm the requirement and user role; define data and states; implement server-side behaviour; add validation and permissions; record audit events where relevant; test positive, negative and failure cases; document the result; obtain work-item acceptance. Complete these within G2-authorised scope; live data requires separate authority.

#### A. Identity, provider profiles and access

1. Define anonymous browsing, authenticated contribution, provider membership, assisted intake, moderation and administrative permissions.
2. Implement account onboarding and recovery with a reviewed authentication design and secure session handling.
3. Define the provider profile and organisation/membership relationships; prevent one provider from editing another provider's records.
4. Define internal contact information separately from permission to show each contact route publicly.
5. Add staff review of provider submissions, corrections and material profile changes; log actor, action and decision.
6. Test invalid input, account deactivation, cross-provider access, moderation boundaries and consent withdrawal.

**Completion criteria:** permitted users can manage only their own authorised profile; staff publication and public contact follow distinct verified decisions; unauthorised operations are rejected on the server.

#### B. Goods offers and service listings

1. Define goods and service record types and their required/optional fields; agree categories and taxonomy before seeding real content.
2. For goods, validate reported quantity and unit, last confirmation, expiry and optional indicative ask with original currency/unit.
3. For services, model service area, contact permissions, availability or opening hours and the next review date; do not invent stock counts.
4. Implement draft, submission, correction, review, approval, reconfirmation, expiry, withdrawal and removal transitions.
5. Return material changes to review and record reason, actor and timestamps for publication actions.
6. Test invalid fields, repeated submissions, exact expiry boundaries, correction, withdrawal and public policy consistency.

**Completion criteria:** staff can review eligible records; only approved and current records are public; goods and services display their correct distinct data and stale or withdrawn offers disappear everywhere.

#### C. Public discovery, ward browsing and map

1. Define ward/category/keyword filters and public field projections from source-verified identifiers.
2. Implement list and detail views that function without an account or map tiles.
3. Make search, detail, optional map and counts call the same eligibility and consent rules.
4. Display confirmation date, reported quantity, labelled indicative ask and appropriately generalised area; distinguish missing data from zero coverage.
5. Add an optional map only after geometry and tile rights are verified; provide an accessible list alternative.
6. Test no-map/no-tile behaviour, weak connections, low-end devices, filtering, stale caches and ineligible records.

**Completion criteria:** a representative user can find a current goat offer by ward and a nearby relevant service in the list without map access; no private household coordinates or unconsented contacts are exposed.

#### D. Prices, verification and source stewardship

1. Define seller asks, monitored market quotes and observed sale prices as distinct data types with source, time, market, currency and unit.
2. Secure permission for any external source and record its custodian, update schedule, limitations and licence.
3. Design staff procedures for verifying records, reconfirming supply and addressing inaccuracies and disputes.
4. Implement approval, correction and withdrawal tooling with audit events; configure reminders as aids rather than the sole expiry control.
5. Sample current records against permitted source evidence, record findings and route corrections privately.
6. Verify market observations cannot be misrepresented as guaranteed current offers or confirmed sale prices.

**Completion criteria:** approved records and dated observations remain distinguishable, traceable to permitted sources and maintainable by named trained stewards.

#### E. Reviews, private reports and community discussion

1. Define separate review, report and discussion records, audiences, permissions and retention rules.
2. Implement one active review per author/provider and prevent self-review; provide provider replies and moderator visibility controls.
3. Provide a private report route to staff and ensure reports never appear as forum posts or public review text.
4. Implement moderated threads and replies with safeguards for abuse and personal information; optional votes require approval.
5. Ensure forum offers do not become inventory and reviews do not become verification or certification badges.
6. Test role boundaries, abusive content handling, disputes, takedown and audit records with synthetic examples.

**Completion criteria:** users and staff can exercise all three distinct flows with correct visibility; moderation is documented, testable and resourced.

#### F. Administration, security and operational services

1. Enforce staff roles and least privilege on each server operation; use MFA for moderators where available in the approved design.
2. Provide permission-controlled queues for submissions, corrections, private reports and moderation decisions.
3. Log significant actor/action/target/time/outcome events without unnecessary personal information or credentials.
4. Implement secure validation, output encoding, error handling, dependency updates and environment-specific secret management.
5. Establish monitoring, release/rollback, backup and restoration, retention, incident response and support procedures.
6. Test access revocation, failure scenarios, restore, operational escalation and safe evidence storage.

**Completion criteria:** authorised staff can operate the service, inappropriate access is denied, and recovery and escalation are evidenced—not merely documented.

### 3.2 Candidate data records and relationships

Candidate records are a planning starting point, **not** an approved schema: user and role; provider and membership; category; ward and geometry version; goods or service listing; private contact and separate public-contact consent; dated market observation; review; private report; forum thread/comment; moderation/audit event. The approved architecture must define IDs, constraints, time handling, retention, provenance and access rules. No order, payment, tenancy or certification entity is included in the pilot by default.

```mermaid
flowchart LR
    U[Public user] --> L[Text-first catalogue and ward search]
    L --> P[Approved provider and current offer or service]
    U --> C[Consented contact or assisted enquiry]
    P --> C
    S[Contributor] --> D[Draft and submit]
    D --> M[Staff review and decision]
    M --> P
    P --> X[Reconfirm, expire, withdraw or remove]
    U --> R[Provider review]
    U --> Q[Private report to staff]
    U --> F[Moderated discussion]
```

The diagram is conceptual. It does not assert a selected hosting platform, a live deployment, verified data or application implementation.

### 3.3 Proposed role and permission baseline

| Capability | Public visitor | Provider/contributor | Moderator/steward | System administrator |
|---|---|---|---|---|
| Search current eligible records | Yes, without login | Yes | Yes | Yes, as a user |
| Draft, submit, correct or withdraw own record | No | Yes, within assigned ownership | Assisted intake only if separately authorised | No automatic editorial authority |
| Approve, remove or request correction | No | No | Yes, within delegated scope | No automatic editorial authority |
| View private contact or report | No | Own permitted information only | Only where role and case require it | Only where specifically authorised; access audited |
| Publish or revoke provider contact | No | Provider may grant/revoke applicable consent; publication still follows policy | Review and enforce consent | No automatic editorial authority |
| Submit public review or forum contribution | Under approved sign-in and moderation rules | Same rules; no self-review | May moderate under policy | No special exemption |
| Manage system access, backups and configuration | No | No | No by default | Yes, within least-privilege delegation |

This is an initial permission model for review, not a grant of access. Staff review, editorial publication, private reports and administrator privileges remain separable; enforce checks server-side and test every allowed and denied operation.

### 3.4 Cross-cutting engineering and service practices

- **Security and privacy:** use synthetic fixtures until lawful real-data authority exists; minimise and segregate personal data; enforce server-side authorization; validate input, encode output, secure sessions and state-changing requests; scan dependencies; never log secrets or unnecessary personal details.
- **Data quality:** validate units, source, last-confirmed time, publication status and expiry; define time zone and currency handling; enforce constraints; maintain provenance and handle duplicate records.
- **Accessibility and inclusion:** test language, keyboard/assistive navigation, low-end phones and limited connectivity; offer independent text-first and optional assisted paths.
- **Maintainability:** maintain module boundaries, reviewable changes, ADRs, migrations, code review and regression tests; do not copy legacy source without rights.
- **Operations and resilience:** record support responsibilities, data-renewal workload, security incidents, monitoring and release history; rehearse rollback and actual backup restoration, and review staffing and funding.
- **Quality and traceability:** trace each requirement to a verifiable implementation, test execution, recorded result and decision; use the Kanban and checkout rules below throughout delivery.

### 3.5 Recommended implementation order

1. Establish sponsor authority, scope and discovery safeguards (**G0**).
2. Investigate users, existing channels, pilot viability, sources and staffing; request the design decision (**G1**).
3. Baseline requirements, UX, roles, data lifecycle, privacy and test strategy.
4. Confirm rights; compare architecture options, validate data/geometry and cost operations; request major build/procurement authority (**G2**).
5. Establish the approved environment, repository controls, CI and synthetic fixtures.
6. Build identity, permissions, provider onboarding and staff review.
7. Build goods/services models, central publication/expiry rules and text-first ward discovery.
8. Add consented contact, optional map and permitted price observations.
9. Implement reviews, private reports, moderated discussion and operational tooling.
10. Run integrated security, privacy, accessibility, data-quality and recovery verification; request public-pilot authority (**G3**).
11. Release and evaluate the controlled pilot; fix issues and measure usefulness and affordability.
12. Complete product acceptance and handover, and obtain the continuation or stop decision (**G4**); manage later changes under service governance.

### 3.6 Expected completion outcomes

Subject to scope and decisions actually approved, the project should produce: an independently accessible discovery service and its verified pilot release; requirements and source-rights traceability; role-secure moderation and distinct trust flows; documented test and witnessed acceptance results; data stewardship, privacy, support and recovery arrangements; trained operating ownership and a funded continuation decision; and explicit records of anything deferred, unverified or not accepted. These are intended outcomes, not claims that the project has achieved them.

---

## 4. Kanban operating model

### 4.1 Board columns and transition policies

Proposed starting WIP limits are team-wide and adjustable by the delivery team after measuring flow; they are **not approved staffing or deadlines**. Count an item in its current active column; a blocked item remains in that column and consumes its WIP limit. Do not move blocked items to an unbounded parking column to conceal overload.

| Column | Purpose / entry | Suggested WIP | Exit policy |
|---|---|---:|---|
| Intake | Capture new request, incident, discovery, risk or idea; not yet triaged | None | Ownership, outcome and source understood; duplicate/invalid items closed with rationale |
| Backlog | Prioritised, not necessarily ready | None | PM/product owner orders by outcome, risk and dependencies; gate constraints recorded |
| Ready | Definition of Ready met; work authorised for the stage | 10 | Pull only when capacity and required authority exist |
| In progress | Active implementation, research or operational work | 4 | Work completed to reviewable scope; evidence attached |
| Review | Peer/domain/security/privacy review as relevant | 3 | Comments resolved or tracked; reviewer identifies implementation and evidence |
| Verification | Tests, independent witnessing and acceptance evidence in progress | 3 | Expected/actual results, build/environment and exceptions recorded; no mandatory failures hidden |
| Ready for acceptance | Work-item checkout complete; decision maker identified | 5 | Authorised owner accepts, rejects or requests changes; gate decisions remain separate |
| Done | Item-level acceptance recorded and links accessible | None | Reopen on failed verification or an invalid acceptance; acceptance is not deployment or a sponsor gate |

Blocked is a **flag**, not a separate workflow state: record blocker, impact, owner, next action and review date. An expedite incident may exceed WIP only with an explicit owner, reason and displaced work logged. If a gate fails, retain affected items in their truthful states; open remediation and retest rather than marking done.

### 4.2 Card record and Definition of Ready

Every actionable card has: unique ID; concise outcome; type (epic, story, task, defect, risk/decision or operational work); stage, engineering phase and gate; priority; owner and reviewer; status and blocked flag; description/user need; scope/exclusions; acceptance criteria; dependencies and decision authority; data/security/accessibility classification; verification method; links to requirement, PR/build and evidence; target/review date when agreed. Keep personal data, private reports, credentials and security-sensitive detail out of a public board.

**Ready means:** problem and scope are clear; acceptance criteria are testable; source and relevant requirement IDs are linked; dependency, rights and data needs are understood; feasible verification and reviewer identified; work is small enough to finish; necessary access and stage authority are in place. A discovery question can be Ready with a research outcome rather than a predetermined solution. Not every item needs all roles, but omissions are justified.

### 4.3 Definition of Done — work-item checkout

Before acceptance, the assignee and reviewer record:

1. Requirement or decision addressed, implemented artefact/commit or non-code output, environment and version; relevant documentation and traceability updated.
2. Peer/domain review and security, privacy, accessibility, data and operational review when applicable; reviewer and disposition recorded.
3. Test/witness procedure, date, executor, build/data version, expected and actual result, linked evidence and reproducibility. If not applicable, say why.
4. Open defects, deviations, risks, dependencies and any explicit authorised acceptance, owner and due/review date. A mandatory failed criterion means **not Done**; approved risk acceptance is not evidence of a pass.
5. Product owner or delegated acceptance decision, identity and date. For release, handover or G0–G4, complete the separate gate decision; an item marked Done is not authority to proceed.

### 4.4 Cadence, priorities and flow

- **Triage and replenishment:** product/operations review intake and order work by user value, risk, urgency, dependency and gate; reserve capacity for defects/support. Replenish Ready only within current authority.
- **Daily or team-agreed flow review:** inspect ageing items, blockers and WIP before starting more work; swarm stuck verification and document next actions.
- **Periodic review:** demonstrate outcomes, update metrics and risks, inspect decisions and agree changes; perform an incident review after material events. Set actual cadence and WIP by team capacity, not this draft.
- **Measurements:** throughput (items accepted per period), cycle time (in progress to accepted), work-item age, blocked age and reasons, escaped/reopened defects, queue age and quality. Record time periods and limitations; don't use velocity as a promise or target to game.
- **Priority:** safety/legal/privacy incident first under agreed response rules; next blockers to current gate and core user journey, then maintenance and enhancements. The sponsor owns decisions outside delegated scope.

## 5. Initial Kanban backlog — proposed, not completed

These are seed epics/cards; split each into independently verifiable work. Dependencies are indicative and gate authorisation still applies. No card below asserts work has been done.

| ID | Stage | Work item / measurable outcome | Dependencies / gate | Evidence or checkout |
|---|---|---|---|---|
| K01 | S0 | Appoint sponsor, product/operations owner, PM and delegated authority | G0 | Written designation and decisions |
| K02 | S0 | Authorise bounded discovery, confidentiality and spend limits | K01 / G0 | Signed remit and constraints |
| K03 | S0 | Establish decision, risk, stakeholder and change registers | K01 | Controlled registers and owners |
| K04 | S1 | Compare existing channels using the goat-and-service task | G0 | Observations and baseline with limitations |
| K05 | S1 | Interview/observe representative assisted and independent users | G0 | Consent protocol and anonymised findings |
| K06 | S1 | Shortlist pilot wards, providers and up to two crop/food categories | K04–05 | Criteria and selection recommendation |
| K07 | S1 | Assess stewardship workload, capacity, funding and feasibility | G0 | Updated feasibility and workload record |
| K08 | S1 | Obtain G1 design decision | K04–07 / G1 | Signed decision and conditions |
| K09 | S2 | Baseline functional and non-functional requirements | G1 | Requirements and traceability matrix |
| K10 | S2 | Specify provider/listing lifecycle, material edits and expiry | K09 | State model and testable criteria |
| K11 | S2 | Design contact consent, withdrawal, privacy and safe location | K09 | Reviewed flows and data specification |
| K12 | S2 | Design distinct review, private report and discussion flows | K09 | Moderation policy and interaction designs |
| K13 | S2 | Test text-first prototype with real representative users | K09; authorised research | Findings, accessibility and revisions |
| K14 | S2 | Agree pilot metrics, sampling and draft stop criteria | K04, K09 | Measurement plan and decision record |
| K15 | S3 | Confirm SHA rights and component keep/replace/remove list | G1 | Rights register and disposition |
| K16 | S3 | Compare candidate stacks/datastores and select one | G1 | Signed ADR and reproducible spike findings |
| K17 | S3 | Secure, validate and document pilot ward geometry and source rights | G1 | Source terms, QA and stewardship evidence |
| K18 | S3 | Complete threat model, privacy/legal and hosting review | G1 | Signed reviews and unresolved risks |
| K19 | S3 | Cost staffing, hosting, procurement and recurrent operations | K07, K16–18 | Options, forecasts and authority record |
| K20 | S3 | Obtain G2 major build/procurement decision | K15–19 / G2 | Sponsor decision and conditions |
| K21 | S4 | Set repository controls and access matrix | Authorised scope | Access/review configuration evidence |
| K22 | S4 | Establish isolated environments, CI and synthetic fixtures | K20 | CI run and environment inventory |
| K23 | S4 | Create deployment, migration and backup/restore procedures | K20–22 | Reviewed runbooks and rehearsal plan |
| K24 | S5 | Implement roles, provider onboarding and review workflow | K09–11, K20 | Role tests and audit events |
| K25 | S5 | Implement goods/service model with dated, labelled prices | K10, K20 | Migrations, validation and tests |
| K26 | S5 | Implement central public eligibility and scheduler-independent expiry | K10, K25 | Policy parity and expiry tests |
| K27 | S5 | Implement text/ward search and optional map | K17, K25–26 | No-tile and list/map parity results |
| K28 | S5 | Implement separate contact consent and withdrawal | K11, K24–26 | Public/cache withdrawal tests |
| K29 | S5 | Demonstrate staged synthetic goat-and-vet journey | K24–28 | Witnessed staging result |
| K30 | S6 | Implement provider reviews and abuse controls | K12, K24 | Eligibility, self-review and moderation tests |
| K31 | S6 | Implement private reports and staff routing | K12, K24 | Role isolation and escalation tests |
| K32 | S6 | Implement moderated discussions separate from inventory | K12, K24 | Moderation and inventory-isolation tests |
| K33 | S6 | Rehearse steward training, renewal and support coverage | K24–32 | Rota, training and rehearsal evidence |
| K34 | S7 | Run full functional, regression and role-security suite | K29–33 | Test execution, defect and build records |
| K35 | S7 | Witness accessibility, low-bandwidth and no-map scenarios | K29–33 | Device observations and issue dispositions |
| K36 | S7 | Verify data accuracy, rights, consent and privacy | K17, K28, K33 | Audit and legal/privacy review |
| K37 | S7 | Rehearse release, rollback and independent backup restore | K23, K34 | Timed drill, results and deviations |
| K38 | S7 | Obtain G3 pilot-release decision | K34–37 / G3 | Signed release decision and roster |
| K39 | S8 | Execute controlled pilot and monitor freshness and incidents | K38 | Release, queue and incident logs |
| K40 | S8 | Evaluate contacts, repeat use, inclusion and cost vs baseline | K14, K39 | MEL report with denominators/limits |
| K41 | S9 | Complete requirements, defects and residual-risk acceptance | K34–40 | Traceability and exception register |
| K42 | S9 | Handover runbooks, access, training and operations | K33, K37, K39 | Signed handover and evidence |
| K43 | S9 | Obtain G4 continuation/expansion and project-close decisions | K40–42 / G4 | Separate signed decisions and funding |
| K44 | S10 | Maintain service review, patching, backups and access checks | G4 continue | Dated operations evidence |
| K45 | S10 | Decide and execute controlled expansion or retirement when needed | Separate authority | Change/retirement decision and evidence |

## 6. Documentation and evidence register

**Record control for each artefact:** ID/title, version, status (draft/review/approved/superseded), author/custodian, approver, date, scope and sensitivity, related requirement/issue, source/evidence links, retention/review date, change history and access location. Cite actual evidence, not imagined paths. Store restricted source records and real-user details outside the public repo in an approved access-controlled system; a public record may contain a non-sensitive ID or an access-controlled reference, not secret links or sensitive payloads. Never commit credentials, tokens, private contact details, interview transcripts, complainant identities, exact household coordinates, production data, vulnerability exploit detail or backups to a public repository. Redact screenshots and logs; request lawful processing and retention review. Proposed paths below are documentation conventions, not claims that files already exist.

| Record / proposed location | Produced / maintained | Minimum content and checkout evidence | Sensitivity / ownership |
|---|---|---|---|
| Charter, brief, feasibility, decision schedule; `docs/governance/` | S0; revision at gates | Controlled scope, mandate, options, blockers, approvals and version history | Public-safe summary only; PM/sponsor |
| Stakeholder, RACI/delegation and agreements | S0 onward | Roles, named accountable owner/deputy, responsibilities, authority, signed terms and conflicts | Restricted contacts/agreements; PM |
| Research plan, consent and user research | S1–S2; repeat S7–S8 | Protocol, sampling, accessible participation, baseline comparisons, findings/limits; linkage from requirements | Restricted raw data; anonymised synthesis; research/MEL |
| RAID, decision, change and exception logs | S0–S10 | ID, severity/impact, owner, status, decision maker, evidence, action and review/due date | Redact confidential or exploitable detail; PM |
| Requirements, acceptance criteria and RTM; `docs/requirements/` | S2 onward | Requirement ID, source, priority, design/code, test ID/result, issue and acceptance | Public-safe versions; product owner |
| User journeys, wireframes and service blueprint | S2 onward | Roles, workflow, error/fallback paths, inclusion findings and version | Public-safe/synthetic; product/UX |
| ADRs, architecture, data flow and integration contracts; `docs/adr/` | S3 onward | Options, decision/status, rationale, trade-offs, security and operational impact | Sanitised diagrams/config only; technical lead |
| Source, rights, licence and provenance register; `docs/data/` | S1–S10 | Source, custodian, permission/terms, version, scope, attribution, refresh/review date and restrictions | Agreements/access details restricted; data steward |
| GIS QA and data dictionary | S2–S10 | Ward IDs/vintage, geometry QA, fields, classifications, precision and provenance | No precise private household data; GIS/data lead |
| Privacy, safeguarding, security and retention | S0–S10 | Processing/consent, access, threat assessment, incident procedures, retention and legal reviews | Restricted assessments, incidents and legal advice; privacy/security leads |
| Test strategy and test cases; `tests/`, `docs/testing/` | S2–S9 | Scope, environments, cases, expected results, coverage and who witnesses | Synthetic fixtures; QA lead |
| Test execution and evidence | S4–S9 | Case ID, build SHA, environment, data version, date/executor, expected/actual, result, witness, defect and evidence reference | Sensitive attachments restricted; QA and witness |
| Defect, risk and nonconformity register | S4–S10 | Severity, reproduction, impact, owner, status, fixes/retests and accepted residuals | Vulnerability details restricted; technical lead |
| Repository and CI/CD records | S4–S10 | Change/PR review, commit, builds, dependency checks, releases, branch and access policies | No secrets in logs; technical lead |
| Deployment, rollback, incident and restore runbooks; `docs/operations/` | S4–S10 | Roles, triggers, steps, validation, contacts stored securely; drills and actual outcomes | Sensitive procedures/access restricted; operations/technical leads |
| Content stewardship and moderation | S2–S10 | Verification, consent, expiry, disputes, appeals, reports, queue targets and coverage | Case-specific content restricted; operations/data owner |
| User, admin and training guides | S2–S10 | Role-based task, accessibility and safe-use instructions, training and competency outcomes | Public guides sanitised; attendance restricted; operations |
| Finance, procurement, vendor and continuity | S1–S10 | Options, one-off/recurrent costs, approval, agreement, service levels, exit and funding source | Commercial terms restricted; finance/operations |
| MEL baseline, pilot reports and service reviews | S1–S10 | Definitions, denominators, data sources, comparison, sampling, limitations and decision implications | Aggregated/appropriately suppressed; MEL lead |
| Gate packs, product acceptance, handover and closeout | Each gate; S9 | Decision/evidence, owner/signature/date, conditions, residual risks, asset and responsibility transfer | Signed evidence securely held; sponsor/PM |
| Retirement and disposal/transfer record | S10 if applicable | Authority, user notice, data transfer/retention/deletion, access revocation, vendor exit and verification | Restricted; operations/privacy |

**Traceability chain:** user need → requirement ID → design/ADR → work item → implementation commit or controlled process → test case → execution record → defect/residual disposition → authorised acceptance → release/gate decision. A requirement without a verified link remains open. Source data require provenance/rights, and one evidence record may cover multiple requirements only when it clearly identifies each one.

## 7. Checkout templates

Copy these templates into the appropriate controlled issue or restricted evidence system. Do not fill in approvals before they occur.

### 7.1 Work-item checkout

```text
Item ID / title:
Stage / requirement(s) / gate:
Owner / reviewer / acceptance authority:
Implementation artefact / PR / commit or process version:
Acceptance criteria and expected result:
Verification performed (test ID, procedure, environment, build/data version, date, executor):
Actual result and evidence reference:
Reviews completed (peer / security / privacy / accessibility / operations, or N/A with reason):
Documentation and traceability updated:
Defects / deviations / dependencies / residual risks and owner:
Decision: accepted / rejected / rework required / blocked
Decision maker / date / conditions and follow-up:
```

### 7.2 Stage / gate checkout

```text
Stage / gate and decision requested:
Authority / scope and prerequisites:
Outputs and versions reviewed:
Requirement and test coverage / independent witness:
Mandatory pass/fail results and evidence links:
Open critical, high and other defects and impact:
Privacy, security, data rights, accessibility and operational readiness:
Costs, staffing, dependencies and service/funding status:
Conditions, residual risks, owners and review dates:
Decision: proceed / hold / redesign / stop
Sponsor or delegated authority / signatures / date:
What is and is not authorised next:
```

### 7.3 Final product acceptance and handover checkout

- [ ] Agreed in-scope requirements have a traceable implementation or controlled service process and passed verification; exclusions are explicit.
- [ ] Critical privacy/security/freshness defects are closed and retested; all remaining deviations have an authorised disposition, risk owner and review date. No false pass or blanket waiver.
- [ ] Independent witnessed goat-and-service journey, consent withdrawal, expiry across all public surfaces, map-independent browsing, reviews/reports/forum separation and accessibility checks are evidenced.
- [ ] Pilot evidence covers actual use, verified contacts, repeat use, accuracy, inclusion, costs and limitations against the agreed baseline; no inferred sales or impact claims.
- [ ] Source rights, GIS version/precision, lawful processing, retention and supporting agreements have named custodians and review dates.
- [ ] Restore and rollback have been witnessed and outcomes recorded against agreed objectives; incident handling, support and moderation coverage are exercised.
- [ ] Operations owner and backup accept the service, access matrix, monitoring, deployment, support, data stewardship, security, training and vendor/exit documentation.
- [ ] Sponsor/finance confirm recurring budget and authority for the proposed period; unresolved contracts and risks have owners.
- [ ] Product acceptance, G4 continuation decision and project-closure record are each signed separately, dated and stored in the approved evidence location.

```text
Product and version / release SHA:
Acceptance scope and exclusions:
Requirement/verification and witness evidence:
Exceptions and residual-risk register, owner and next review:
Operational owner / backup and handover evidence:
Funding and support period / decision reference:
Acceptance decision / authority / date:
G4 decision / sponsor / date:
Project closure decision / authority / date:
```

## 8. Suggested repository organisation and change control

The proposed repository location for this plan is `docs/implementation-governance/implementation-stages.md`, alongside `implementation-tracker.md` and the governance index. Inclusion in a bundle does not establish remote publication or institutional approval. Keep existing `docs/CDFSP-IMPL-001-Implementation-Baseline.md` as the implementation baseline. Add only needed public-safe records under `docs/governance/`, `docs/requirements/`, `docs/adr/`, `docs/data/`, `docs/testing/` and `docs/operations/`; private evidence remains in an approved restricted system. Record a version and link to this document from the README when an authorised repository change is made. Do not duplicate authoritative signed records in public without permission.

The PM reviews the roadmap after each gate or material change. Any departure from scope, technology baseline, user/data safeguards, approved expenditure, acceptance thresholds or gate conditions follows the Charter's change process and relevant specialist review; sponsor approval is required outside delegated authority. Update backlog/traceability only after the relevant decision. Do not infer permission to publish or deploy from this document.

## 9. Source baseline and precedence

1. **CDFSP-CH-001 — Project Charter**, controlled working draft v0.1, §§5.4–5.11: scope, authority, workstreams, G0–G4 and acceptance. Institutional signatures and gate decisions, when recorded, govern.
2. **CDFSP-DA-001 — Consolidated Decision and Action Schedule**, controlled working draft v0.1, gate definitions and §I: conditions precedent and decision owners.
3. **CDFSP-IMPL-001 — Implementation Baseline**, working draft v0.1, especially §§2–6: product boundaries, proposed architecture, four engineering phases, public policy and pilot checks. Local foundation path: `docs/CDFSP-IMPL-001-Implementation-Baseline.md`; its GitHub presence is not assumed.
4. **CDFSP-PB-001 — Project Brief** and **CDFSP-FR-001 — Feasibility Report**: rationale, viability and unresolved conditions. Where technology proposals differ, the current stack remains unapproved until recorded in an ADR; no planning document silently overrides sponsor authority.
5. [Inspected SHA source snapshot](https://github.com/Shadow-Layer/SHA/commit/0905a90180a792bda26b0ce2e358bdf20f451425): static reference only; not a rights grant or evidence of live system operation.

**Next control action:** nominate an authorised owner to review this draft, compare it against the latest signed project documents, assign the backlog and decide what work may proceed. No stage or gate is recorded as passed by issuing this file.
