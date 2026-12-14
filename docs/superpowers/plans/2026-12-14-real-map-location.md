# Real Map and Listing Location Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace synthetic GIS with a real Leaflet/CARTO map and private, consented, user-selected listing locations.

**Architecture:** Add an additive PostgreSQL location table plus nullable district/ward columns, keep private selected coordinates out of public projections, and mount a client-only Leaflet provider around shared public eligibility/filter logic.

**Tech Stack:** Next.js 15, TypeScript, PostgreSQL, Leaflet 1.9.4, React Leaflet 4.2.1, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-14-real-map-location-design.md`

## Global Constraints

- Do not add a managed database/object store or external application service.
- Keep exact selected household/farm coordinates out of public APIs, props,
  markers, exports, logs and caches.
- Preserve text/list catalogue discovery when the map or key is unavailable.
- Keep ward optional and preserve all existing records.
- No geocoding, browser GPS, authoritative boundary validation or SD-11 decisions.

## Review Focus

- Null ward and missing ward labels must not hide listings; pinned test:
  integration test creates a listing with `ward_id=null` and public search
  finds it.
- Invalid coordinate types/ranges and mismatched latitude/longitude must be
  rejected; pinned test: unit coordinates test rejects strings, NaN,
  infinities and out-of-range values.
- Public leakage must be impossible; pinned test: public list/detail/map
  payload strings do not contain private selected coordinates.
- Location withdrawal/expiry/withdrawal must remove synthetic markers; pinned
  test: browser journey withdraws permission and listing then expects no marker.
- Tile outages/missing keys must not block catalogue; pinned test: Playwright
  catalogue journey disables map provider and still finds a listing.

---

### Task 1: Add migration and location coordinate policy

**Files:**
- Create: `db/migrations/010-real-listing-map.sql`
- Create: `lib/policy/location.ts`
- Create: `tests/unit/location-policy.test.ts`
- Create: `tests/integration/map-location.test.ts`

**Interfaces:**
- Consumes: existing `listings`, `providers`, `wards`, `listing_events`.
- Produces: `validateListingLocation(input) -> {ok:true}|{ok:false,error:string}`;
  `listing_locations`; nullable `listings.ward_id/district`;
  nullable `providers.ward_id/district`.

- [ ] **Step 1:** Write unit tests for coordinates, district and mismatched fields.
  Assert `-16.5,31.2,Rushinga` succeeds; out-of-range latitude, longitude,
  non-number values, mismatched nulls and unsupported districts fail.
- [ ] **Step 2:** Run `node --import tsx --test tests/unit/location-policy.test.ts`
  and verify it fails because `lib/policy/location.ts` does not exist.
- [ ] **Step 3:** Implement `validateListingLocation(input)` in
  `lib/policy/location.ts`.
- [ ] **Step 4:** Write and run an integration test that applies migration 010
  to a test database and preserves existing provider/listing ward districts,
  while creating a wardless listing with null `ward_id`.
- [ ] **Step 5:** Implement migration 010 preserving existing ward values and
  backfilling district, then rerun unit and integration tests.
- [ ] **Step 6:** Commit:
  `git add db/migrations/010-real-listing-map.sql lib/policy/location.ts tests/unit/location-policy.test.ts tests/integration/map-location.test.ts && git commit -m "feat: add private listing location migration"`

### Task 2: Add private/public location and public projections

**Files:**
- Modify: `lib/domain/listings.ts`
- Modify: `app/api/listings/route.ts`
- Modify: `app/api/listings/[id]/route.ts`
- Create: `app/api/listings/map/route.ts`
- Create: `tests/unit/public-location-policy.test.ts`

**Interfaces:**
- Consumes: migration 010 and `validateListingLocation`.
- Produces: explicit `PublicListing` fields and
  `PublicMapMarker = {listingId,title,kind,latitude,longitude}|null`.

- [ ] **Step 1:** Write tests asserting public list/detail/map projections do
  not contain `selected_latitude`, `selected_longitude`, publish permission,
  or private location fields.
- [ ] **Step 2:** Run `node --import tsx --test tests/unit/public-location-policy.test.ts`
  and verify it fails because public projection helpers do not exist.
- [ ] **Step 3:** Rewrite `searchPublicListings` and `getPublicListing` with
  named SQL allowlists and left joins for ward/location.
- [ ] **Step 4:** Add `/api/listings/map` that returns only synthetic public
  markers for public eligible listings and no markers for real location rows.
- [ ] **Step 5:** Run unit/public projection tests and the existing integration
  suite; expected public leak tests pass and wardless listings remain visible.
- [ ] **Step 6:** Commit:
  `git add lib/domain/listings.ts app/api/listings/route.ts app/api/listings/[id]/route.ts app/api/listings/map/route.ts tests/unit/public-location-policy.test.ts && git commit -m "feat: add safe public listing map projections"`

### Task 3: Add Leaflet provider and unavailable/test-tile states

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `components/real-discovery-map.tsx`
- Replace: `app/map/page.tsx`
- Replace: `components/synthetic-map.tsx`
- Create: `app/test-tiles/[z]/[x]/[y]/route.ts`
- Modify: `lib/config/environment.mjs`
- Modify: `.env.production.example`
- Modify: `docker-compose.production.yml`
- Modify: `app/globals.css`
- Create: `tests/unit/map-config.test.ts`

**Interfaces:**
- Consumes: public map markers and public map filters.
- Produces: `getMapConfig(env) -> {tileUrl,apiKey,attribution,testTilesEnabled}`
  and `<RealDiscoveryMap markers={[PublicMapMarker]} />`.

- [ ] **Step 1:** Write tests for absent key, test-tile mode, tile URL template,
  and malformed/unsafe map URLs.
- [ ] **Step 2:** Run the map-config unit test and verify it fails because
  `getMapConfig` is absent.
- [ ] **Step 3:** Install pinned `leaflet@1.9.4` and `react-leaflet@4.2.1`;
  add `@types/leaflet`.
- [ ] **Step 4:** Implement `lib/map-config.ts`/`getMapConfig`, dynamic
  client-only Leaflet component, CARTO Voyager defaults, OSM/CARTO attribution,
  and unavailable/error state.
- [ ] **Step 5:** Add deterministic test tile route enabled only by
  `NEXT_PUBLIC_MAP_ENABLE_TEST_TILES=true`; production validation rejects it.
- [ ] **Step 6:** Replace `/map` with district/category/keyword controls and
  public marker drill-down while keeping text and catalogue fallback.
- [ ] **Step 7:** Run unit/config tests and one browser test with test tiles;
  verify no key state and unavailable tile state leave `/catalogue` usable.
- [ ] **Step 8:** Commit:
  `git add package.json package-lock.json components/real-discovery-map.tsx app/map/page.tsx components/synthetic-map.tsx app/test-tiles lib/config/environment.mjs .env.production.example docker-compose.production.yml app/globals.css tests/unit/map-config.test.ts && git commit -m "feat: add configurable Leaflet discovery map"`

### Task 4: Add provider pin selection, confirmation and withdrawal

**Files:**
- Modify: `app/api/provider/listings/route.ts`
- Modify: `app/api/provider/listings/[id]/route.ts`
- Create: `app/api/provider/listings/[id]/location/route.ts`
- Create: `components/location-picker.tsx`
- Modify: `app/provider/provider-listing-form.tsx`
- Modify: `app/provider/listings/[id]/provider-listing-controls.tsx`
- Modify: `app/provider/listings/[id]/page.tsx`
- Modify: `app/provider/page.tsx`
- Create: `tests/unit/listing-location-input.test.ts`

**Interfaces:**
- Consumes: `validateListingLocation`.
- Produces: provider POST/PATCH location fields and
  `POST /api/provider/listings/:id/location` accepting
  `{district,wardId?,latitude,longitude,confirmed,publishPermission}`.

- [ ] **Step 1:** Write unit tests for valid/invalid location payloads and
  material-edit location/district/ward fields.
- [ ] **Step 2:** Run `node --import tsx --test tests/unit/listing-location-input.test.ts`
  and verify it fails because location payload validation is absent.
- [ ] **Step 3:** Implement location picker using Leaflet with a movable pin,
  pending vs confirmed state, no GPS call, and a no-map fallback.
- [ ] **Step 4:** Add listing creation district/ward optional fields and private
  location upsert in the transaction.
- [ ] **Step 5:** Add location PATCH material-edit behavior and
  `withdrawPermission` handling. Location changes set PENDING_CORRECTION.
- [ ] **Step 6:** Add provider detail/edit controls and provider listing cards
  that show private location to owner/staff and never public projection.
- [ ] **Step 7:** Run unit and existing provider browser tests; expected new
  location payload tests pass and wardless submissions pass.
- [ ] **Step 8:** Commit:
  `git add app/api/provider/listings app/provider components/location-picker.tsx tests/unit/listing-location-input.test.ts && git commit -m "feat: add provider location pin selection"`

### Task 5: Add staff location review and browser journeys

**Files:**
- Modify: `app/staff/page.tsx`
- Create or modify: staff listing API and staff private listing detail components
- Modify: `tests/e2e/catalogue.spec.ts`
- Modify: `tests/e2e/chat-ui.spec.ts` only if locator/setup conflicts

**Interfaces:**
- Consumes: provider location records and existing staff moderation role checks.
- Produces: staff-only private coordinates/district/ward/publication status;
  browser-visible submit/review/discover/withdraw journey.

- [ ] **Step 1:** Add browser test: synthetic provider taps/map-drags a pin,
  confirms district/coordinate, submits, staff reviews exact private location,
  approves, guest sees synthetic/public marker and text result.
- [ ] **Step 2:** Run test and verify it fails until provider/staff UI exists.
- [ ] **Step 3:** Implement staff location review fields and provider pin
  confirm/withdraw controls with server role enforcement.
- [ ] **Step 4:** Add browser test for withdrawal of location permission and
  listing withdrawal; verify marker/list/public detail disappear.
- [ ] **Step 5:** Add no-key and unavailable-tile browser states and prove
  catalogue text search still finds the listing.
- [ ] **Step 6:** Run all browser journeys; expected 21+ browser tests pass.
- [ ] **Step 7:** Commit:
  `git add app/staff/page.tsx app/api/staff tests/e2e && git commit -m "test: cover real map location journeys"`

### Task 6: Update requirements, runbook and evidence

**Files:**
- Modify: `docs/implementation-governance/CDFSP-SRS-001-v0.2.md`
- Modify: `docs/implementation-governance/CDFSP-RTM-001-v0.2.csv`
- Modify: `docs/LOCAL-RUNBOOK.md`
- Modify: `docs/MANUAL-JOURNEY-SCRIPT.md`
- Modify: `docs/RELEASE-CHECKLIST.md`
- Modify: `README.md`
- Create: `docs/evidence/<date>-real-map-location.md`

- [ ] **Step 1:** Update SRS/RTM to mark ward-first technical input removed,
  district+pin as developer scope, and authority/privacy/safe-public-marker
  decisions as open.
- [ ] **Step 2:** Document tile provider terms, visible attribution, key config,
  restart/rebuild behavior, quotas/restrictions and live checks not run.
- [ ] **Step 3:** Run lint, type-check, unit, integration, browser and production
  build; record exact commands and counts.
- [ ] **Step 4:** Run backup/restore smoke or clearly mark it blocked if the
  environment cannot supply disposable PostgreSQL/container tooling.
- [ ] **Step 5:** Commit documentation/evidence.
- [ ] **Step 6:** Perform whole-branch code review and fix only
  Critical/Important findings with TDD before finalizing.
