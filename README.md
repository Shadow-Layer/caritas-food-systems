# Caritas Digital Food Systems Platform

An independently developed website for potential Caritas acquisition or handover, for Rushinga and Mbire districts, Zimbabwe, where people can discover agricultural goods and services, find providers by ward, and take part in moderated reviews and community discussions. One website, one catalogue, one account system, one moderation workspace.

> **Status: local release candidate for synthetic testing — not an institutional or public launch.**
> The application and vertical UI journeys are implemented for disposable local data. No institutional approval, procurement, verified Rushinga/Mbire ward register, public pilot authority or production hosting is established. Real or public data must not be loaded.

| | |
|---|---|
| Baseline document | [`docs/CDFSP-IMPL-001-Implementation-Baseline.md`](docs/CDFSP-IMPL-001-Implementation-Baseline.md) |
| Open decisions | [ADR 0001 — pilot stack](docs/adr/0001-pilot-stack.md) · [ADR 0002 — SHA reuse](docs/adr/0002-sha-reuse.md) |
| In scope for the pilot | Goats, up to two locally selected crop or food categories, selected verified services |
| Out of scope | Student accommodation, checkout, payments, escrow, lending, managed delivery, automated trading, certification |
| Delivery phases | **1** Establish the baseline → **2** Build the core marketplace → **3** Trust flows and pilot preparation → **4** Pilot and decision |

## What this project is

- **One general marketplace.** Goods and service providers share the same website, search, profiles and publication rules, with different listing details per type. Generality is a reusable model, not a multi-sector launch: Rushinga and Mbire agriculture come first.
- **Ward-first discovery.** Search and ward filters are the primary experience; the map is optional and must not be required to find anything. Missing coverage is shown as unknown, not zero.
- **Reviewed, time-sensitive listings.** Staff check submissions before publication; buyers see when a listing was last confirmed; outdated offers expire unless reconfirmed. Expired, pending and withdrawn records appear nowhere in public search, maps or counts.
- **Consent-based contact.** Private contact details are stored separately from permission to publish them. Buyers reach a provider through a consented direct route or an assisted enquiry. Withdrawing consent removes public contact details everywhere.
- **Three distinct trust flows.** **Review a provider** (public experience feedback), **report a problem** (private route to staff), and **ask the community** (moderated forum). A review is not verification, a report is not a public post, and a forum offer is not inventory.
- **Discovery and enquiry only.** The platform never settles or fulfils a transaction, and seller asking prices stay distinct from monitored market quotes and observed transaction prices.
- **Independent of Digital Hubs.** Anyone with internet access can use the site directly. Caritas Digital Hubs may offer assisted access, registration help and training; the platform does not depend on Hub software, accounts or a Hub server.

## What was retired

This project evaluated reusing the [Student Housing Archive (SHA)](docs/adr/0002-sha-reuse.md) codebase. **The student-accommodation product is dropped entirely** — not kept as a second mode, feature flag or vertical. Housing applications, rent and occupancy fields, tenant verification flows and housing-specific imports have no equivalent here. Any reuse is selective component and pattern reuse, subject to rights confirmation, into a clean data store with no legacy records, accounts or reviews.

## Why this approach

The two districts’ agricultural information is fragmented: buyers cannot tell what is currently available or where, sellers have limited reach beyond their networks, and existing national channels do not demonstrate maintained ward-level local stock. A district website can only add value if its information is **current, locally verified and trustworthy** — so the operating model (verification, expiry, corrections, named stewards) is treated as the product, not an afterthought. The feasibility assessment classified the pilot as *feasible subject to conditions*; the conditions — ownership, participation, data permissions, stewardship and affordable operations — are prerequisites, not assumptions.

## Repository layout

```text
/
├── README.md                     # this file
├── docs/
│   ├── CDFSP-IMPL-001-...md      # implementation baseline: scope, architecture, phases, measures
│   ├── adr/                      # architecture decision records (0001 stack, 0002 SHA reuse)
│   ├── data/                     # taxonomy, public-field rules, source & permissions register
│   └── operations/               # moderation, expiry, consent withdrawal, incidents, restore
├── app/                          # future routes: public catalogue, accounts, staff workspace
├── components/                   # shared interface components
├── lib/
│   ├── domain/                   # providers, catalogue, geography, prices, community
│   ├── policy/                   # publication, expiry, consent and permission rules
│   ├── db/                       # database adapters and transaction boundaries
│   └── integrations/             # scheduled work, media, optional field intake
├── db/{migrations,seeds}/        # versioned schema changes; synthetic fixtures only
├── tests/{unit,integration,e2e}/
├── scripts/                      # developer and maintenance tooling
└── infra/                        # deployment configuration and environment notes
```

## Getting started

See `docs/LOCAL-RUNBOOK.md` for clean setup, synthetic accounts, migrations,
browser tests, production-mode start and teardown.

```bash
podman run -d --name caritas-postgres \
  -e POSTGRES_DB=caritas -e POSTGRES_USER=caritas -e POSTGRES_PASSWORD=caritas \
  -p 127.0.0.1:5432:5432 docker.io/library/postgres:16-alpine
npm ci
npm run db:migrate
DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:5432/caritas \
  ALLOW_SYNTHETIC_SEED=true npm run db:seed
ENABLE_SYNTHETIC_AUTH=true \
NEXTAUTH_URL=http://127.0.0.1:3000 \
NEXTAUTH_SECRET=local-development-only-secret-change-me \
DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:5432/caritas \
  npm run dev
```

Health is available at `/api/health`; database readiness is `/api/ready`.

## Definition of done for the first build milestone

With synthetic records only, a staged demonstration must show:

1. A provider submits a goat offer; it stays **private** until staff review and approve it.
2. A buyer finds the approved offer by ward in the **list** (map optional), sees reported quantity, an optional dated asking price and the last-confirmed date.
3. The buyer finds a nearby livestock **service** in the same catalogue and reaches the provider through a consented contact route or assisted enquiry.
4. **Expiry and withdrawal** remove the offer from search, detail, map and every count.
5. Reviews, private reports and forum threads work with correct permissions and never leak private data or create inventory.

## Publishing to GitHub

Local development comes first. The owner will verify and publish to `Shadow-Layer/caritas-food-systems` later. Do not automatically push or overwrite remote work.

## Implementation governance

All developers and agents should read the [implementation governance folder](docs/implementation-governance/README.md), including the plan and evidence-based tracker, before starting work. These working documents do not themselves grant project or release authority.

## Contributing

- Read the [implementation baseline](docs/CDFSP-IMPL-001-Implementation-Baseline.md) before proposing changes; record architecture decisions in `docs/adr/`.
- Every change to publication, expiry, consent or permission behaviour needs a test that demonstrates the rule at its boundary.
- All demo content is fictional; label anything illustrative. Do not commit secrets, real contact details or production data.
- Commits reference the governance documents where relevant; board-level task completion is not institutional acceptance.

## Related governance

Project control documents (Charter CDFSP-CH-001, Brief CDFSP-PB-001, Feasibility Report CDFSP-FR-001, Decision and Action Schedule CDFSP-DA-001) live with the project working thread and define authority, approvals and gates. This repository implements within them; it does not grant approvals.
