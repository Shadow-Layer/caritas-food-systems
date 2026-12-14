# Real Map and Listing Location Design

## Intent

Replace the synthetic `/map` illustration with Leaflet and React Leaflet
basemap discovery while preserving the text catalogue as the complete
fallback. Providers may manually select and confirm a pin without GPS,
geocoding, or a ward requirement.

## Goals

- Add user-selected listing latitude/longitude with server-side range/type
  validation.
- Let providers choose Rushinga or Mbire independently of the selected pin.
- Make wards optional for providers and listings while preserving existing
  records through an additive migration.
- Keep public catalogue/detail/map projections free of private coordinates.
- Keep public real-data markers disabled until an approved public precision
  policy replaces the exact-household/farm prohibition.
- Allow synthetic listings to demonstrate public markers only when
  `ALLOW_SYNTHETIC_SEED=true`.
- Make the external basemap configurable and unavailable without blocking
  catalogue use.

## Non-goals

- Nominatim/geocoding, browser GPS, authoritative ward polygons, verified
  ward coverage, public exact markers, public pin/approximation policy
  decisions, and SD-11 contact fallback changes.
- Public deployment, paid services, real personal data, or map-key acquisition.

## Data model

Additive migration `010-real-listing-map.sql`:

- `providers.ward_id` becomes nullable.
- `providers.district` becomes nullable and is constrained to Rushinga/Mbire.
- `listings.ward_id` becomes nullable.
- `listings.district` becomes nullable and is constrained to Rushinga/Mbire.
- Existing provider/listing districts are backfilled from their ward records.
- Add `listing_locations` with:
  - private `selected_latitude` and `selected_longitude`
  - independent `district`
  - optional `ward_id`
  - `location_confirmed_at`
  - `publish_permission`
  - `public_marker_kind` of `none` or `synthetic`
  - nullable `public_latitude` and `public_longitude`
  - `updated_at`

Both selected coordinates must be present together and pass latitude/longitude
ranges. Synthetic public coordinates are permitted only for
`public_marker_kind='synthetic'`; real marker values remain null until a later
approved policy introduces a safe public representation.

## Public projection

Public list/detail/map code will use named allowlists, never `l.*` or
`location.*`. Public payloads may include district, optional ward label,
provider name and synthetic marker data. They will never include selected
latitude/longitude or `publish_permission`.

`isListingPublic` remains the publication gate. A marker is returned only
when the listing is public, not withdrawn or expired, the location row has
`publish_permission=true`, and `public_marker_kind='synthetic'`.

## Map

Use Leaflet 1.9.4 and React Leaflet 4.2.1 in a client-only component. Use
CARTO Voyager by default. Provider configuration:

- `NEXT_PUBLIC_MAP_TILE_URL`
- `NEXT_PUBLIC_MAP_API_KEY`
- `NEXT_PUBLIC_MAP_ATTRIBUTION`
- `NEXT_PUBLIC_MAP_TEST_TILE_URL`
- `NEXT_PUBLIC_MAP_ENABLE_TEST_TILES=false`

Absent keys and tile errors show a readable unavailable state. Catalogue
search remains independent. Test tile requests use a local Next route only
when test tiles are explicitly enabled.

The browser-facing key is not secret. No key is committed. Live tile access
requires internet and provider terms.

## Provider and staff UI

Provider creation and edit forms make ward optional and add independent
district selection plus an optional Leaflet pin. Pin movement updates a
pending coordinate draft; explicit confirmation writes the private location
and sets material-edit review status. Providers can withdraw location
publication permission.

Staff listing review queries include private location district/coords and
publication status. Public detail/list/map views never receive private
coordinates.

## Approvals and blockers

Public coordinate precision and consent, authoritative ward data/rights,
live basemap key restrictions, live tile terms/quota, real public marker
policy and institutional/public-pilot acceptance remain open.
