# Real map and user-selected listing location evidence

**Baseline:** `6f6625a4fc18ee749ce5458a5fae0bcf7877ac1f`

**Implementation commits:** `64c651e`, `9ed515a`, `278bbec`, `c5c169b`,
`d7f6e6c`

## Implemented and verified

- Additive PostgreSQL migration `010-real-listing-map.sql` makes
  provider/listing wards nullable, preserves existing ward-derived districts,
  adds independent listing/provider districts and a private
  `listing_locations` table.
- Provider listing creation supports independent district, optional ward,
  Leaflet pin tap/drag/center controls and explicit confirmation.
- Provider location changes and publication-consent withdrawal return listings
  to `PENDING_CORRECTION` and staff can see private coordinates.
- Public list/detail/map projections use explicit allowlists and never expose
  selected latitude/longitude or publication consent.
- Real listing public markers remain disabled. Synthetic data may expose
  clearly labelled synthetic markers only.
- `/map` uses Leaflet/React Leaflet and configurable CARTO Voyager tiles.
  Missing/invalid/unavailable tiles show a fallback while text discovery works.
- Test tiles are deterministic and enabled only with
  `NEXT_PUBLIC_MAP_ENABLE_TEST_TILES=true`.

## Verification

| Check | Result |
|---|---|
| Baseline unit suite | 69 passed |
| PostgreSQL integration | 6 passed |
| Browser suite | 24 passed |
| Lint/type-check | Passed |
| Production build | Passed |
| Dependency audit | 0 vulnerabilities |
| Backup/restore smoke | Listings restored `2:2`; `listing_locations` restored `0:0` |

Browser journeys prove wardless provider pin submission, staff private
location review, synthetic marker publication, marker withdrawal, listing
withdrawal and catalogue fallback with unavailable test map config.

The final whole-branch review also closed two security edge cases:
withdrawn/removed listings reject location edits that could reopen them, and
test-tile coordinates are numeric-bounded and are not interpolated into SVG.

## Live key configuration

Set these values in `.env.production` or the container runtime:

```bash
NEXT_PUBLIC_MAP_TILE_URL=https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key={key}
NEXT_PUBLIC_MAP_API_KEY=
NEXT_PUBLIC_MAP_ATTRIBUTION=© OpenStreetMap contributors © CARTO
NEXT_PUBLIC_MAP_ENABLE_TEST_TILES=false
NEXT_PUBLIC_MAP_TEST_TILE_URL=
```

Inject the actual key in the owner environment. Do not commit it. Restart the
app container after changing map settings; runtime `/api/map-config` means an
image rebuild is not required for a key change.

The key is browser-visible and not a server secret. It should be restricted
and quota-managed using provider-supported controls.

## Not verified

- Live CARTO key validity, restrictions, quota and external tile loading.
- Browser/device behavior with a live key or real low-end Android device.
- Live internet/provider terms acceptance and provider attribution obligations.
- A safe approved public precision or approximate-coordinate policy.
- Authoritative district boundaries, a complete verified ward register and
  rights/provenance for real GIS data.
- Caritas institutional, privacy/retention, staffing and public-pilot approval.

Test tiles prove only the local Leaflet integration and application behavior;
they do not prove the live provider works.
