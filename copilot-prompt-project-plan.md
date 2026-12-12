# GitHub Copilot prompt — add `project plan.md` to Shadow-Layer/caritas-food-systems

Copy everything below the line into Copilot (Copilot Chat with agent mode, or the Copilot coding agent assigned to an issue in that repository).

**Before you paste:** this prompt creates the file exactly as given. It does not need to fetch anything from the internet and must not invent extra source code.

---

## Task

In `Shadow-Layer/caritas-food-systems`, add the root-level file `project plan.md` with exactly the content given below. Target `main` when permitted, or use a branch and pull request if the repository requires it. Do not assume the repository is empty. First check whether `project plan.md` already exists: if it does, stop and report its state rather than overwrite it. Do not add, remove, rename or modify any other file. Do not add a licence or enable repository features. Commit once with the message: `Add project implementation plan`.

## Notes

- Preserve the file name, content, headings, tables and checkboxes exactly as supplied.
- Do not rewrite or improve the plan, invent project approvals, or mark work as completed.
- Do not execute the plan, create issues, change settings or deploy anything.

## File contents

### `project plan.md`

````markdown
# Caritas Digital Food Systems Platform — Implementation Stages

| Document control | Entry |
|---|---|
| Proposed ID | CDFSP-STAGES-001 |
| Version / date | 0.1 / 11 December 2026 |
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

- Confirm the Caritas owning entity, accountable sponsor, PM, product/operations ownership, legal/privacy reviewer and finance delegation; record vacancies, deputies and conflicts.
- Review the Charter, Brief, Feasibility, Decision Schedule and implementation baseline. Record scope, exclusions, assumptions, dependency boundaries and outstanding decisions; set decision authority and change-control process.
- Define a bounded discovery remit, research safeguards, confidentiality and spending ceiling; establish secure access for restricted records. Produce initial stakeholder, risk, issue, dependency and decision logs.
- **Evidence:** proposed/authorised charter and initiation record, role/delegation matrix, discovery terms, confidentiality/research protocol, RAID and decision logs.
- **Checkout / G0:** authorised executive records named ownership, lawful discovery constraints and scope/spending authority. If absent, hold institutional discovery; drafting synthetic examples alone is not authorisation.

### S1 — Discovery and feasibility

- Observe farmers, buyers, service providers and staff using current options such as calls, agents, messaging and existing platforms; capture time, success, costs, device/connectivity and gaps. Include women, youth, disabled people and non-Hub users, with a lawful protocol.
- Test the goat-and-nearby-service task, contact and update willingness, languages, accessibility and assistance requirements. Record representative task observations and nonresponse; do not invent statistical targets.
- Identify candidate wards, services and up to two crop/food categories; review seasonality and staffing. Consult data custodians on geography, price observations, source quality and rights; do not represent participation as an agreement.
- Assess alternatives, institutional fit, initial workload, field routes, affordability, legal/privacy path and key risks. Separate evidence from assumptions and note the no-build/collaborate option.
- **Evidence:** research plan and restricted notes, anonymised synthesis, comparator/baseline study, stakeholder map, candidate selection rationale, feasibility revision, assumptions and risk updates.
- **Checkout / G1:** sponsor accepts credible user and comparator evidence, named proposed owners, pilot shortlist and design basis; unresolved issues have owners. G1 does not authorise procurement or public processing.

### S2 — Requirements and service design

- Define actors, journeys, permissions and exception paths for public search, provider onboarding, moderation, contact, correction, withdrawal, expiry, reviews, private reports and forum; define accessible assisted and unassisted alternatives.
- Create a requirement catalogue with IDs, priority, rationale, acceptance criteria, source, owner, dependencies, risk, verification method and links to tests/decisions. Define non-functional needs: security, accessibility, performance on low-end phones, resilience, observability, privacy and maintainability.
- Define data dictionary, listing and provider lifecycle, material-edit review, source/price types, currency/units, timezone and expiry rules, contact consent, geographic precision, moderation and dispute/appeal procedures. Household/private coordinates and reports remain restricted.
- Prototype the text-first goat search and optional map with synthetic data. Agree measurement definitions, sampling and proposed success/stop thresholds from evidence; mark all values unapproved until signed.
- **Evidence:** requirements baseline and traceability matrix, journey/service blueprint, accessible prototype and observation results, data dictionary, lifecycle/state rules, moderation/consent drafts, MEL and verification strategy.
- **Checkout:** product, technical, operations and privacy reviewers record design findings; sponsor approves scope changes within delegation. Every mandatory requirement has an identifiable test and owner; open decisions feed G2.

### S3 — Architecture, data and investment readiness

- Obtain documented rights for each proposed SHA component or implement cleanly from requirements; document keep/replace/remove decisions, dependencies and security status. Do not import old records, identities or credentials.
- Run the bounded Next.js/PostgreSQL/PostGIS versus MongoDB comparison, including list/map parity, unique reviews, migrations, operational effort and recovery. Record rationale, limitations and one selected datastore in an approved ADR; retain the option to change through control.
- Validate and version pilot ward identifiers/geometry, coordinate systems, topology, sources, licences, publication precision and steward agreements. Prepare a source catalogue, lineage, field validation and data-quality sample; geography and product logic may not imply unsupported coverage.
- Model threats, personal-data flows, retention, lawful basis, hosting/transfer and incident response with qualified local review. Compare hosting, deployment, backup, vendor exit, access and recurrent costs. Establish monitored operations and staffing assumptions.
- **Evidence:** ADRs, code rights register, architecture/data-flow diagrams, threat model, privacy/legal review and data processing records, GIS/source QA, validated sample, options/cost comparison, procurement plan and operating model.
- **Checkout / G2:** sponsor, finance, technical, data and privacy reviewers find validated/licensed pilot data and sample records, credible staffing/skills, rights and lawful hosting path, options and approved pilot/operating budget sufficient for the bounded commitment. Record unresolved dependencies and procurement authority. If material blockers remain, hold major build/procurement.

### S4 — Foundation and engineering setup

- Establish authorised repository access, branch protection/review expectations, issue templates and least-privilege roles. Record repository state and intended environment access without publishing credentials.
- Set up isolated development, staging and pilot environments; dependency locking, CI, secure configuration/secrets storage, error reporting, migration and backup approach. Confirm host and spend authority before procurement. Use synthetic fixtures only.
- Establish coding standards, accessibility/security checks, dependency review, test conventions, logging redaction, PR template and deployment/rollback procedures. Rehearse that a clean checkout can install, test and start with approved instructions once code exists.
- **Evidence:** access matrix, repository/environment inventory, setup guide, CI configuration and run links, dependency and secret-management policy, synthetic fixture catalogue, initial release/rollback runbook.
- **Checkout:** technical reviewer confirms setup, access, CI and clean-environment instructions with actual run evidence; open security and environment risks are tracked.

### S5 — Core marketplace delivery

- Build server-enforced provider/account and staff permissions, contributor drafts, submission and moderation with decisions, source attribution, timestamps and audit events. Re-review material changes; allow correction and withdrawal.
- Implement current goat and selected crop/food offers with quantity/unit, confirmation time, expiry, optional labelled indicative ask/currency/unit; model services by area, hours/availability and review date rather than inventory. Keep market observations separate and dated.
- Deliver public keyword/category/ward search, listing/provider detail and optional map from one policy; enforce approved, published, non-expired and non-withdrawn eligibility in detail, search, maps, counts, feeds and caches. Test expiry with scheduler stopped. Do not expose private contact or exact household location.
- Provide separately consented contact routes and withdrawal propagation; ensure usable text-first paths without map tiles or login. Exercise synthetic pending → approved → find → contact → expiry/withdrawal and nearby service end to end.
- **Evidence:** linked PRs and reviewed code, migrations, API/data contracts, unit/integration/E2E tests, accessibility and low-bandwidth findings, data and consent rules, staged demo and traceability updates.
- **Checkout:** technical and product reviewers witness the staged synthetic journey, policy parity and exception cases; record failing tests and defects. Staging success does not approve a public release.

### S6 — Trust, community and operational capability

- Implement distinct public provider reviews, private issue reports and moderated discussions/replies (optional votes if approved). Apply review eligibility: one active review per author/provider, no self-review, provider reply and moderator visibility controls; no invented verified-purchase badge.
- Route reports privately; moderate abuse, personal information and disputes; prevent forum entries becoming inventory. Record actions, actor, reason and time while limiting staff access and protecting complainants.
- Complete provider verification, correction, expiry reminders, service review, operator handoffs, escalation and support procedures. Optional offline intake must use a private queue, reconcile failed sync and duplicates and never publish directly.
- Train primary and backup stewards/moderators. Rehearse safe test cases including prohibited content and contact withdrawal without exposing real sensitive information.
- **Evidence:** trust and safety policy, review/report/forum requirement and test matrix, moderation and escalation runbooks, audit specification, training material and attendance/competency evidence, support rota draft.
- **Checkout:** product and operations reviewers witness role-appropriate review, report and forum scenarios; confirm trained coverage and unresolved abuse/privacy issues. No unresolved critical issue may be treated as accepted by moving a card.

### S7 — Integrated verification and public pilot readiness

- Run the approved test plan in staging: unit, integration, end-to-end, regression, security/permissions, accessibility, compatibility, low-bandwidth, load appropriate to measured needs, privacy and data quality. Record environments, build SHA, test data, expected/actual results and defect IDs.
- Independently witness the goat-and-nearby-service task, including ward/precision, current reported count, confirmation date, indicative ask, contact route, review/report/discussion and assisted/unassisted usability. Test no-map fallback and failed sync where used.
- Verify no expired, pending or withdrawn record appears in any public read or count with scheduler stopped; test stale-cache invalidation, contact permission withdrawal, generalised locations and private reports. Audit source licences and current content; agree release thresholds rather than inventing them.
- Rehearse deployment, rollback and independent backup restoration in a safe environment; record recovery time and data loss observed against agreed targets. Verify incident escalation, moderation staffing, support cover, consent wording and data retention.
- **Evidence:** complete requirement-to-test matrix and run results, defect/risk register, independent witness record, data-quality audit, privacy/security review, accessibility findings, restore/rollback drill, operational readiness and pilot release pack.
- **Checkout / G3:** sponsor decides public pilot only after independent witnessed journey, current enough consented content, data/source rights, accessible search, freshness/withdrawal, correct trust flows, no unresolved critical security/privacy issues, named coverage and successful restore. Document any acceptable noncritical residuals and owner. Failure means hold, fix and retest—not silent waiver.

### S8 — Controlled pilot deployment and evaluation

- Release the approved version under the deployment runbook; record release SHA, change window, approval, deployment checks, responsible operators, communication, rollback triggers and actual outcome. Roll back or pause when stop criteria are reached.
- Staff moderation, listing verification/renewal, private reports, user support and incident response with trained primary and backup coverage. Correct inaccurate information and maintain withdrawal and expiry controls.
- Measure discovery completion and time against current channels, confirmed contacts versus attempts with unknowns separate, accuracy/freshness, coverage, accessibility, repeat use, queue age, staffing and recurrent costs. Protect small groups and personal data in reporting.
- Review incidents, actual costs and qualitative evidence at an agreed cadence. Maintain dated baseline, sampling method, denominators, seasonal constraints and missing-data limitations; recommend continue, narrow, redesign or stop.
- **Evidence:** release log, monitoring/incident and support records, moderation audits, verification samples, MEL dashboard/reports, operational cost and staffing reports, retrospective and change log.
- **Checkout:** pilot report reviewed by users/operations/technical/MEL and privacy leads; remaining risks, fixes and recommendation are ready for G4. A successful deployment or click count alone does not demonstrate useful outcomes.

### S9 — Final product acceptance, handover and project closeout

- Trace each in-scope requirement to implementation, independent or appropriate verification, recorded result and acceptance decision. Record defects, nonconformities and explicit exclusions; no unapproved expansion becomes accepted scope.
- Demonstrate recovery, support, access revocation, escalation and knowledge transfer; hand over operating and source agreements, monitoring, staffing/backup rota, licences, architecture, deployment/rollback, data dictionary, privacy and support materials. Verify funding and ownership for the proposed next period.
- Reconcile milestones, deliverables, costs, contracts, licences, open risks and lessons. Transfer each residual risk/defect with severity, impact, named owner, due/review date and agreed acceptance; distinguish a condition of release from a post-acceptance improvement.
- **Evidence:** final acceptance dossier and traceability, approved exception/residual register, handover checklist, training/recovery evidence, operating budget and ownership, complete gate decisions, closure report and lessons learned.
- **Checkout / G4:** sponsor records continue, narrow, redesign or stop based on repeated use/usefulness, inclusion, data quality, affordable recurrent funding/staffing and accepted operations. Sign the final product acceptance and project closure separately; project closeout does not silently approve expansion. If not accepted, document hold, remedial work and review.

### S10 — Service operation, improvement and eventual retirement

- Operate within an agreed service plan: monitoring, support, privacy requests, vulnerability/patch management, dependencies, renewals, accessibility, backups, restoration drills, access reviews, source/licence renewals, finance and periodic data-quality audits.
- Feed incidents, user feedback and measured needs into the same Kanban system; apply change control and test/release gates. Expansion by ward, new categories, integrations or contextual layers requires evidence, staff/funding and a separate approved decision.
- Plan safe suspension or retirement: decision and user communications; stop collection, disable public contacts/listings and integrations, preserve/transfer necessary records lawfully, delete data per approved retention schedule, revoke access, cancel vendor arrangements and verify completion.
- **Evidence:** periodic service reviews, incident/postmortem records, patch and access reviews, restoration results, updated cost/service model, change approvals, and when applicable a signed retirement checklist and deletion/transfer evidence.
- **Checkout:** operations owner accepts each change and periodic review under delegated authority; sponsor approves expansion or retirement. Closing the project is not a substitute for operating the service safely.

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

Once approved for use, retain this file as `docs/implementation-stages.md` or another agreed path; repository placement is a proposal, not a claim that it is already committed. Keep existing `docs/CDFSP-IMPL-001-Implementation-Baseline.md` as the implementation baseline. Add only needed public-safe records under `docs/governance/`, `docs/requirements/`, `docs/adr/`, `docs/data/`, `docs/testing/` and `docs/operations/`; private evidence remains in an approved restricted system. Record a version and link to this document from the README when an authorised repository change is made. Do not duplicate authoritative signed records in public without permission.

The PM reviews the roadmap after each gate or material change. Any departure from scope, technology baseline, user/data safeguards, approved expenditure, acceptance thresholds or gate conditions follows the Charter's change process and relevant specialist review; sponsor approval is required outside delegated authority. Update backlog/traceability only after the relevant decision. Do not infer permission to publish or deploy from this document.

## 9. Source baseline and precedence

1. **CDFSP-CH-001 — Project Charter**, controlled working draft v0.1, §§5.4–5.11: scope, authority, workstreams, G0–G4 and acceptance. Institutional signatures and gate decisions, when recorded, govern.
2. **CDFSP-DA-001 — Consolidated Decision and Action Schedule**, controlled working draft v0.1, gate definitions and §I: conditions precedent and decision owners.
3. **CDFSP-IMPL-001 — Implementation Baseline**, working draft v0.1, especially §§2–6: product boundaries, proposed architecture, four engineering phases, public policy and pilot checks. Local foundation path: `docs/CDFSP-IMPL-001-Implementation-Baseline.md`; its GitHub presence is not assumed.
4. **CDFSP-PB-001 — Project Brief** and **CDFSP-FR-001 — Feasibility Report**: rationale, viability and unresolved conditions. Where technology proposals differ, the current stack remains unapproved until recorded in an ADR; no planning document silently overrides sponsor authority.
5. [Inspected SHA source snapshot](https://github.com/Shadow-Layer/SHA/commit/0905a90180a792bda26b0ce2e358bdf20f451425): static reference only; not a rights grant or evidence of live system operation.

**Next control action:** nominate an authorised owner to review this draft, compare it against the latest signed project documents, assign the backlog and decide what work may proceed. No stage or gate is recorded as passed by issuing this file.
````
