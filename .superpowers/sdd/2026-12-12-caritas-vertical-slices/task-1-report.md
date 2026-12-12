# Task 1 report: Database-backed wards and validated register import

## Status

Implemented on the existing `main` branch from base `485eb43c74c7d2d9eb0c7138516566f2cad9d61c`.

## Delivered

- Added idempotent migration `005-ward-register.sql` with versioned import provenance, status and row counts; wards now reference their import version.
- Added `scripts/import-wards.ts <json-file>`. It validates version/source/rights and stable ward rows, rejects duplicate IDs, duplicate district/label pairs, unsupported districts and malformed data, then writes the import and wards in one transaction.
- Added database-backed `listWards()` and replaced catalogue fixture options with results filtered to the selected district.
- Updated the synthetic seed to persist its source, rights/provenance, version and row count. Synthetic ward labels remain explicitly fictional.
- Added unit coverage for validation and integration coverage for persisted IDs and synthetic provenance.

The JSON import shape is `{ "dataClass": "synthetic" | "authoritative", "version": "...", "source": "...", "rights": "...", "wards": [{ "id": "...", "district": "Rushinga|Mbire", "label": "..." }] }`. No real ward register was supplied or imported. A real import remains blocked pending an authoritative source and evidence of rights; no real coverage or authority is claimed.

## Verification

- TDD: new unit tests first failed because the validator was absent; the integration test first failed because the import utility was absent. The initial import integration run also exposed an incorrect test assumption about row ordering; the assertion was corrected to compare stable IDs independent of order.
- `npm run verify` — passed; lint clean, type-check passed, 27/27 unit tests passed. Next.js emitted its existing `next lint` deprecation notice.
- `DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:55432/caritas npm run test:integration` — passed, 4/4 tests.
- `DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:55432/caritas npm run db:migrate` — passed twice, confirming repeatability.
- `npm run build` — passed.
- `git diff --check` — passed.

The default database port `5432` was unavailable in this environment; migration and integration verification used the already-running local verification database on port `55432`.

## Fix-loop round 1

Added an explicit `dataClass` requirement. Synthetic imports are accepted and persisted as synthetic regardless of wording in `source` or `rights`; `authoritative` imports now fail with a clear message until a separate authority and rights verification gate exists. The importer no longer infers classification from substring matches.

Changed files:

- `lib/domain/wards.ts`
- `scripts/import-wards.ts`
- `tests/unit/ward.test.ts`
- `tests/integration/db.test.ts`
- `.superpowers/sdd/2026-12-12-caritas-vertical-slices/task-1-report.md`

Verification:

- `node --import tsx --test tests/unit/ward.test.ts` — passed, 9/9 tests, including required-class and authoritative-block cases.
- `DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:55432/caritas node --import tsx --test tests/integration/db.test.ts` — passed, 4/4 tests; synthetic classification persisted with neutral source/rights wording.
- `npm run type-check` — passed.
- `npm run verify` — passed; lint clean, type-check passed, full unit suite 29/29. Next.js emitted its existing `next lint` deprecation notice.
- `DATABASE_URL=postgresql://caritas:caritas@127.0.0.1:55432/caritas npm run test:integration` — passed, 4/4 integration tests.
