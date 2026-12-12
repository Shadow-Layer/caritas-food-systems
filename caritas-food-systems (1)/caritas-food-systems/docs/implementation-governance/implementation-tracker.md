# Caritas Digital Food Systems Platform — Implementation Tracker

> **Current local build precedence:** [Local delivery direction](LOCAL-DELIVERY-DIRECTION.md) supersedes any older geography, stack, gate or publishing assumptions below. Older planning and approval evidence is preserved.

> **Decision update — 11 December 2026 (user direction, not institutional approval):** The user selected PostgreSQL for SD-26, stated they own SHA (SD-27), and selected adapting SHA (SD-04). This supersedes earlier text treating the MongoDB comparison or SHA ownership as undecided; PostGIS, application framework, detailed adaptation, third-party rights and all institutional gate approvals remain open. No SHA legacy data, accounts or credentials are imported. See CDFSP-DA-001 section K. Historical plan tasks remain planned, not completed.


| Document control | Entry |
|---|---|
| Proposed ID | CDFSP-TRACK-001 |
| Version / baseline date | v0.2 / 11 December 2026 |
| Status | Working tracker for review; not an institutional approval record until adopted by the authorised project owner |
| Proposed custodian | Project manager (PM); accountable owner and deputies to be appointed |
| Roadmap | CDFSP-STAGES-001, *Implementation Stages*, v0.3, 11 December 2026; companion file `implementation-stages.md` |
| Governing documents | Proposed Charter CDFSP-CH-001; Decision and Action Schedule CDFSP-DA-001; Implementation Baseline CDFSP-IMPL-001 |

This tracker is a **proposed execution and approval record**. Once adopted, its custodian records actual progress, evidence and decisions as they occur. Planned work is not implemented, tested or approved merely because it is listed here. Where current status has not been independently checked, it is **NOT VERIFIED**, not automatically not started. Evidence references and approvals must identify their source, version and date. This file does not itself grant authority to discover, build, procure, process real data, launch or expand.

## A. Project baseline

- **Project:** Caritas Digital Food Systems Platform; a proposed Caritas-led, independently accessible online agricultural goods and services marketplace, initially for a bounded Rushinga District pilot, Zimbabwe. Caritas ownership, participating institutions and staff appointments require confirmation.
- **Purpose:** enable ward-first discovery of current offers and services, consented contact, provider reviews and moderated discussions; pilot usefulness and operational sustainability must be demonstrated against existing channels.
- **Scope and limits:** goats and up to two locally selected crop/food categories, plus appropriately vetted services, subject to discovery and approval. Public list/search and ward browsing work without the optional map. Digital Hubs are optional access, training and support points. No accommodation mode, payments, commerce checkout, escrow, lending, managed delivery, automated trading or certification.
- **Data and privacy:** development/test fixtures must be synthetic; real personal data requires specific authority, applicable lawful processing and safeguards. Staff review and time-bounded publication govern listings; provider contact publication requires separate consent. Public reviews, private reports and forums are separate. Restricted material and secrets must not go into the public repository.
- **Repository target:** `Shadow-Layer/caritas-food-systems`, public; intended branch `main`. On **10 December 2026**, the GitHub integration reported the named repository empty and then returned `403 Resource not accessible by integration` on a write attempt. No files were uploaded by that attempt. **Remote state may have changed and has not been rechecked for this tracker.** A Copilot prompt was provided; execution or outcome has not been reported or verified.
- **Local foundation observed 11 December 2026:** `/agent/workspace/caritas-food-systems` was a clean local `main` Git worktree at `86019bb` (`Correct GitHub publishing destination`), with 24 tracked foundation files and `origin` set to the target URL. The local repository contains documentation, placeholders, scripts and a foundation CI configuration; it is not evidence of an implemented marketplace or an active deployment. At that observation the implementation plan and tracker were separate working files; subsequent bundling does not establish remote publication.
- **Prior check:** the local foundation check passed on 10 December 2026. That is evidence only for its documented directory/file check, not an application, security, data or release test. No new runtime test is claimed here.
- **Architecture and reuse:** Next.js/TypeScript with PostgreSQL/PostGIS and optional Leaflet is a proposal; compare with a MongoDB option and record an authorised choice. SHA was inspected statically at `0905a90180a792bda26b0ce2e358bdf20f451425`; no licence file was observed in the inspected snapshot. Rights must be confirmed before copying source. No legacy SHA records, accounts or credentials were imported in the prepared foundation.
- **Governance and gates:** G0 authorises bounded discovery; G1 accepts discovery and allows detailed design; G2 precedes major build/procurement; G3 precedes public pilot deployment; G4 decides continuation/expansion. No institutional gate approval is evidenced in the reviewed project drafts or this thread.
- **Evidence basis / limits:** controlled project drafts and CDFSP-IMPL-001; `git branch --show-current`, `git log -1`, `git ls-files`, `git status --short` and `git remote -v` on the local foundation, 11 December 2026; earlier GitHub integration responses on 10 December. No inference about the present GitHub contents, external approvals, funding, users, running systems or real field data.

### Tracker status and evidence rules

Task/stage statuses are `NOT VERIFIED`, `NOT STARTED`, `IN PROGRESS`, `BLOCKED`, `AWAITING APPROVAL`, `COMPLETED` or `APPROVED`. `NOT VERIFIED` means the owner has not supplied or checked sufficient evidence; it does **not** assert no work occurred. Use `NOT STARTED` only when the responsible owner confirms it. A task can be `COMPLETED` following documented verification; `APPROVED` requires a recorded decision by its authorised approver. A stage or gate cannot be inferred from individual task status.

Each record should include owner, date, version/build, method, expected and actual result, evidence location, reviewer and outstanding issues. Planned verification below is not a result. Capture restricted details in an approved access-controlled system; a public tracker contains only safe summaries. Do not place personal information, private reports, credentials or sensitive security findings here. Update status only after reviewing evidence.

## B. Master stage register

All stage statuses below are **NOT VERIFIED** for this initial tracker. The descriptions and verification methods are planned; entries do not claim completion or approval.

| Stage ID | Stage name | Status | Start date | Completion date | Tasks | Deliverables | Verification / gate | Defects and dependencies | Approval | Next action |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | Initiation and authority | NOT VERIFIED | — | — | K01–K03 | Charter, ownership, discovery remit and registers | Written delegation, lawful research constraints, sponsor decision **G0** | Sponsor designation and bounded discovery authority not evidenced | Not evidenced | Identify sponsor and gather G0 authority evidence |
| S1 | Discovery and feasibility | NOT VERIFIED | — | — | K04–K08 | Research, comparator, shortlist, feasibility update | Observations and design basis reviewed; **G1** | Work requires G0 authority; field evidence not established here | Not evidenced | Begin authorised discovery after G0 |
| S2 | Requirements and service design | NOT VERIFIED | — | — | K09–K14 | Requirements/RTM, journeys, prototype and measurement plan | Testable criteria and reviewer decisions | G1; roles, accessibility and acceptance thresholds need confirmation | Not evidenced | Refine design after G1 |
| S3 | Architecture, data and investment readiness | NOT VERIFIED | — | — | K15–K20 | Rights register, ADRs, source/GIS QA, security/privacy and cost plan | Option evidence and **G2** decision | SHA rights, source permissions, stack and staffing/budget are open | Not evidenced | Prepare rights, stack, source and affordability evidence |
| S4 | Foundation and engineering setup | NOT VERIFIED | — | — | K21–K23 | Repository/access controls, environments, CI and synthetic fixtures | Review configuration and actual clean-environment runs | Local foundation exists; remote and app environments not verified; major build subject to G2 | Not evidenced | Check authority and actual repository/environment state |
| S5 | Core marketplace delivery | NOT VERIFIED | — | — | K24–K29 | Provider and listing workflows, public catalogue and staged journey | Synthetic end-to-end and eligibility/consent tests | No application implementation evidenced in local foundation | Not evidenced | Refine implementation cards after authorisation |
| S6 | Trust, community and operations | NOT VERIFIED | — | — | K30–K33 | Reviews, private reports, discussion, moderation and support | Separate role and moderation tests; trained coverage | Implementation and operational staffing not established | Not evidenced | Define roles, procedures and permitted tests |
| S7 | Integrated verification and readiness | NOT VERIFIED | — | — | K34–K38 | Verification results, restore/release packs and **G3** submission | Independent journey, privacy/security, freshness and recovery checks | Cannot claim a test result before implementation and execution | Not evidenced | Prepare test cases and witness assignments |
| S8 | Controlled pilot deployment and evaluation | NOT VERIFIED | — | — | K39–K40 | Controlled release, MEL/operations report | Actual release/monitoring evidence; G3 required first | Pilot authority, current content and staffing unconfirmed | Not evidenced | Hold public release until G3 |
| S9 | Final product acceptance, handover and closeout | NOT VERIFIED | — | — | K41–K43 | Traceability, handover, acceptance and continuation pack | Separate product acceptance, handover and **G4** decisions | Real pilot outcomes, support owner and funding not evidenced | Not evidenced | Define acceptance owners and prepare evidence templates |
| S10 | Service operation, improvement and eventual retirement | NOT VERIFIED | — | — | K44–K45 | Service reviews, approved changes and eventual retirement records | Operating reviews; separate change/retirement authority | G4 continuation or other relevant decision required | Not evidenced | Define maintenance and retirement ownership |

Engineering phases remain those in CDFSP-IMPL-001: 1 establish baseline; 2 core marketplace; 3 trust and pilot preparation; 4 pilot and decision. S0–S10 decompose the work and do not replace the Charter’s seven workstreams or G0–G4.

## C. Detailed task register

The 45 K IDs below are carried from CDFSP-STAGES-001 v0.3, §5. Owners are **unassigned/not confirmed**. Each result and method is planned; **no completion evidence is recorded in this tracker for these individual tasks**. Before advancing a status, the PM should verify actual current work, add the responsible owner, reviewer, dates, evidence, actual results and issues. The `Dependencies` column names prerequisites and gate constraints, not evidence that they have passed.

| Task ID | Stage | Description / expected result | Status | Planned verification / evidence | Dependencies / outstanding issues |
|---|---|---|---|---|---|
| K01 | S0 | Appoint sponsor, product/operations owner, PM and delegated authority | NOT VERIFIED | Written designation and decisions — planned; no result recorded | G0 |
| K02 | S0 | Authorise bounded discovery, confidentiality and spend limits | NOT VERIFIED | Signed remit and constraints — planned; no result recorded | K01 / G0 |
| K03 | S0 | Establish decision, risk, stakeholder and change registers | NOT VERIFIED | Controlled registers and owners — planned; no result recorded | K01 |
| K04 | S1 | Compare existing channels using the goat-and-service task | NOT VERIFIED | Observations and baseline with limitations — planned; no result recorded | G0 |
| K05 | S1 | Interview/observe representative assisted and independent users | NOT VERIFIED | Consent protocol and anonymised findings — planned; no result recorded | G0 |
| K06 | S1 | Shortlist pilot wards, providers and up to two crop/food categories | NOT VERIFIED | Criteria and selection recommendation — planned; no result recorded | K04–05 |
| K07 | S1 | Assess stewardship workload, capacity, funding and feasibility | NOT VERIFIED | Updated feasibility and workload record — planned; no result recorded | G0 |
| K08 | S1 | Obtain G1 design decision | NOT VERIFIED | Signed decision and conditions — planned; no result recorded | K04–07 / G1 |
| K09 | S2 | Baseline functional and non-functional requirements | NOT VERIFIED | Requirements and traceability matrix — planned; no result recorded | G1 |
| K10 | S2 | Specify provider/listing lifecycle, material edits and expiry | NOT VERIFIED | State model and testable criteria — planned; no result recorded | K09 |
| K11 | S2 | Design contact consent, withdrawal, privacy and safe location | NOT VERIFIED | Reviewed flows and data specification — planned; no result recorded | K09 |
| K12 | S2 | Design distinct review, private report and discussion flows | NOT VERIFIED | Moderation policy and interaction designs — planned; no result recorded | K09 |
| K13 | S2 | Test text-first prototype with real representative users | NOT VERIFIED | Findings, accessibility and revisions — planned; no result recorded | K09; authorised research |
| K14 | S2 | Agree pilot metrics, sampling and draft stop criteria | NOT VERIFIED | Measurement plan and decision record — planned; no result recorded | K04, K09 |
| K15 | S3 | Confirm SHA rights and component keep/replace/remove list | NOT VERIFIED | Rights register and disposition — planned; no result recorded | G1 |
| K16 | S3 | Compare candidate stacks/datastores and select one | NOT VERIFIED | Signed ADR and reproducible spike findings — planned; no result recorded | G1 |
| K17 | S3 | Secure, validate and document pilot ward geometry and source rights | NOT VERIFIED | Source terms, QA and stewardship evidence — planned; no result recorded | G1 |
| K18 | S3 | Complete threat model, privacy/legal and hosting review | NOT VERIFIED | Signed reviews and unresolved risks — planned; no result recorded | G1 |
| K19 | S3 | Cost staffing, hosting, procurement and recurrent operations | NOT VERIFIED | Options, forecasts and authority record — planned; no result recorded | K07, K16–18 |
| K20 | S3 | Obtain G2 major build/procurement decision | NOT VERIFIED | Sponsor decision and conditions — planned; no result recorded | K15–19 / G2 |
| K21 | S4 | Set repository controls and access matrix | NOT VERIFIED | Access/review configuration evidence — planned; no result recorded | Authorised scope |
| K22 | S4 | Establish isolated environments, CI and synthetic fixtures | NOT VERIFIED | CI run and environment inventory — planned; no result recorded | K20 |
| K23 | S4 | Create deployment, migration and backup/restore procedures | NOT VERIFIED | Reviewed runbooks and rehearsal plan — planned; no result recorded | K20–22 |
| K24 | S5 | Implement roles, provider onboarding and review workflow | NOT VERIFIED | Role tests and audit events — planned; no result recorded | K09–11, K20 |
| K25 | S5 | Implement goods/service model with dated, labelled prices | NOT VERIFIED | Migrations, validation and tests — planned; no result recorded | K10, K20 |
| K26 | S5 | Implement central public eligibility and scheduler-independent expiry | NOT VERIFIED | Policy parity and expiry tests — planned; no result recorded | K10, K25 |
| K27 | S5 | Implement text/ward search and optional map | NOT VERIFIED | No-tile and list/map parity results — planned; no result recorded | K17, K25–26 |
| K28 | S5 | Implement separate contact consent and withdrawal | NOT VERIFIED | Public/cache withdrawal tests — planned; no result recorded | K11, K24–26 |
| K29 | S5 | Demonstrate staged synthetic goat-and-vet journey | NOT VERIFIED | Witnessed staging result — planned; no result recorded | K24–28 |
| K30 | S6 | Implement provider reviews and abuse controls | NOT VERIFIED | Eligibility, self-review and moderation tests — planned; no result recorded | K12, K24 |
| K31 | S6 | Implement private reports and staff routing | NOT VERIFIED | Role isolation and escalation tests — planned; no result recorded | K12, K24 |
| K32 | S6 | Implement moderated discussions separate from inventory | NOT VERIFIED | Moderation and inventory-isolation tests — planned; no result recorded | K12, K24 |
| K33 | S6 | Rehearse steward training, renewal and support coverage | NOT VERIFIED | Rota, training and rehearsal evidence — planned; no result recorded | K24–32 |
| K34 | S7 | Run full functional, regression and role-security suite | NOT VERIFIED | Test execution, defect and build records — planned; no result recorded | K29–33 |
| K35 | S7 | Witness accessibility, low-bandwidth and no-map scenarios | NOT VERIFIED | Device observations and issue dispositions — planned; no result recorded | K29–33 |
| K36 | S7 | Verify data accuracy, rights, consent and privacy | NOT VERIFIED | Audit and legal/privacy review — planned; no result recorded | K17, K28, K33 |
| K37 | S7 | Rehearse release, rollback and independent backup restore | NOT VERIFIED | Timed drill, results and deviations — planned; no result recorded | K23, K34 |
| K38 | S7 | Obtain G3 pilot-release decision | NOT VERIFIED | Signed release decision and roster — planned; no result recorded | K34–37 / G3 |
| K39 | S8 | Execute controlled pilot and monitor freshness and incidents | NOT VERIFIED | Release, queue and incident logs — planned; no result recorded | K38 |
| K40 | S8 | Evaluate contacts, repeat use, inclusion and cost vs baseline | NOT VERIFIED | MEL report with denominators/limits — planned; no result recorded | K14, K39 |
| K41 | S9 | Complete requirements, defects and residual-risk acceptance | NOT VERIFIED | Traceability and exception register — planned; no result recorded | K34–40 |
| K42 | S9 | Handover runbooks, access, training and operations | NOT VERIFIED | Signed handover and evidence — planned; no result recorded | K33, K37, K39 |
| K43 | S9 | Obtain G4 continuation/expansion and project-close decisions | NOT VERIFIED | Separate signed decisions and funding — planned; no result recorded | K40–42 / G4 |
| K44 | S10 | Maintain service review, patching, backups and access checks | NOT VERIFIED | Dated operations evidence — planned; no result recorded | G4 continue |
| K45 | S10 | Decide and execute controlled expansion or retirement when needed | NOT VERIFIED | Change/retirement decision and evidence — planned; no result recorded | Separate authority |


### Work-item evidence / checkout fields

For each active task add: **owner; reviewer; start and review dates; requirement(s); implementation artefact/PR/commit or process version; acceptance criteria; test ID and method; build, environment and data version; date and executor; expected versus actual result; evidence reference; review disposition; defects, risks and dependencies; acceptance authority and decision date.** If a result is missing or fails, record it as missing/failed; do not mark the task done. A closed issue or passing CI does not constitute sponsor gate approval. The Kanban board’s columns and WIP limits in CDFSP-STAGES-001 are proposed; this status register and the board must be reconciled rather than treated as separate sources of contradictory truth.

## D. Defect and risk register

This is an **initial risk summary for review**, not a completed risk assessment or a claim that the listed events occurred. Severity is proposed, owners are not yet assigned, and detailed impact/likelihood, controls and residual acceptance need the accountable project's review. An actual defect requires a reproducible finding, version/environment and evidence; none is asserted solely by this table.

| ID | Type | Proposed severity | Description / evidence or uncertainty | Planned response / owner | Status |
|---|---|---|---|---|---|
| R-001 | Governance | HIGH | Accountable sponsor and bounded discovery authority not evidenced in reviewed drafts | Confirm ownership, delegations, research and spending scope / sponsor designate | OPEN — pending verification |
| R-002 | Rights and licensing | HIGH | No licence file observed in static SHA snapshot; implementation reuse rights not established | Obtain documented rights per eligible component or implement from requirements / technical and legal leads | OPEN — pending verification |
| R-003 | Data / geography | HIGH | Pilot ward geometry, field quality, source permissions and safe publication precision not established here | Secure custodian terms, validate versions and sample data / GIS/data steward | OPEN — pending verification |
| R-004 | Privacy and safety | HIGH | Lawful processing, public contact consent, retention, handling of reports and local legal obligations remain to be reviewed | Complete privacy/legal assessment and test consent, withdrawal and restricted access / privacy and operations leads | OPEN — pending verification |
| R-005 | Sustainability | HIGH | Moderation, refresh workload, trained coverage and recurring finance unconfirmed | Cost and rehearse staffing/support; obtain budget decision / operations and finance leads | OPEN — pending verification |
| R-006 | Architecture | MEDIUM | Stack/database choice proposed but not approved; comparative evidence not recorded here | Complete bounded comparison, threat/operating review and approved ADR / technical lead | OPEN — pending verification |
| R-007 | Repository access | MEDIUM | GitHub upload returned 403 on 10 December; current permissions and remote contents may have changed | Recheck exact repository and access before any write; never overwrite unreviewed content / repository owner | OPEN — status may have changed |
| R-008 | Adoption / inclusion | HIGH | Benefits over existing channels, representative access and repeat-use evidence are not established | Run authorised comparative research and accessible low-bandwidth tests / product and MEL leads | OPEN — pending verification |
| R-009 | Information freshness | HIGH | Future stale or withdrawn offers could mislead users if eligibility or refresh controls fail; no application test is claimed | Design and test shared public policy, scheduler-independent expiry and cache invalidation / technical and data leads | OPEN — proposed control |
| R-010 | Recovery / service continuity | HIGH | Live support, backup restore and rollback capabilities have not been demonstrated in this record | Define runbooks, recovery objectives and independent drills before G3 / technical and operations leads | OPEN — pending verification |

## E. Approval history

No institutional stage or gate approval is evidenced in the reviewed working documents or conversation. This statement describes the evidence available to this tracker, **not** proof that no approval exists elsewhere. Record an actual submission and signed or otherwise verifiable decision below when available. Never put a preparer's name in place of an authorised decision maker.

| Stage / gate submitted | Submission date | Scope / summary | Verification results and evidence | Known limitations | Decision and authority | Decision date | Required corrections / next review |
|---|---|---|---|---|---|---|---|
| G0 — bounded discovery | — | Proposed: designate sponsor, approve discovery remit and constraints | No decision evidence recorded | Ownership, spending limits and lawful research authority require confirmation | NOT EVIDENCED | — | Locate or obtain valid authorisation |
| G1 — detailed design | — | Proposed: accept discovery and design basis | No decision evidence recorded | Dependent on authorised discovery and evidence | NOT EVIDENCED | — | Prepare G1 pack after discovery |
| G2 — major build / procurement | — | Proposed: approve bounded commitment | No decision evidence recorded | Rights, pilot data, privacy, staffing and cost evidence needed | NOT EVIDENCED | — | Prepare G2 pack; no major commitment before decision |
| G3 — public pilot deployment | — | Proposed: authorise controlled release | No decision evidence recorded | Witnessed tests, privacy, content, operating and restore evidence needed | NOT EVIDENCED | — | Prepare G3 pack after verification |
| G4 — continuation / expansion | — | Proposed: decide continue, narrow, redesign or stop | No decision evidence recorded | Repeat use, inclusion, costs and funding evidence needed | NOT EVIDENCED | — | Prepare G4 pack after pilot evaluation |

Product acceptance, operational handover, project closure and any later expansion or retirement decisions should each receive their own row and evidence reference; a G4 decision is not an automatic authorisation for all future expansion.

## F. Change history

| Date | Update | Basis / limitation |
|---|---|---|
| 2026-12-10 | Local repository foundation and target remote prepared; GitHub file upload attempted but returned 403. | Historical integration response; no successful upload by that attempt. Remote may since have changed. |
| 2026-12-11 | Implementation stages v0.2 structured with objectives, numbered activities, evidence, exit gates and 45 proposed K backlog items. | Plan is a working draft; it records intended activities, not their completion. |
| 2026-12-11 | Created initial tracker, copied all 45 proposed K items and 11 stages, and checked local branch/commit, tracked-file count, worktree and remote URL. | Individual stage and task statuses are NOT VERIFIED; no live GitHub recheck or institutional decision verification performed for this file. |

## Current execution gate

**G0 — initiation / bounded discovery: decision not evidenced.** The next control action is to identify the authorised Caritas sponsor and accountable owner, confirm lawful discovery constraints and spending authority, and record the G0 decision with its evidence. Preparation of working documents or a local repository is not a G0 approval. The status of the remote repository and any Copilot work must be rechecked independently; this tracker does not claim to have done so.

### Gate checkout record

```text
Gate / requested decision:
Scope and delegated authority:
Evidence references and versions:
Mandatory criteria: expected / actual / pass, fail or not verified:
Outstanding defects, rights, privacy, security and accessibility issues:
Operations, staffing, cost and funding evidence:
Residual risks / owners / review dates:
Decision: proceed / hold / redesign / stop
Authorised decision maker / date / signature or decision reference:
Conditions and work authorised next:
```
