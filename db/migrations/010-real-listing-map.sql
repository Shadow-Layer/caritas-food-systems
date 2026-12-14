ALTER TABLE providers
  ALTER COLUMN ward_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS district text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname='providers_district_check'
      AND conrelid='providers'::regclass
  ) THEN
    ALTER TABLE providers
      ADD CONSTRAINT providers_district_check
      CHECK (district IS NULL OR district IN ('Rushinga','Mbire'));
  END IF;
END $$;

UPDATE providers p
  SET district=w.district
  FROM wards w
  WHERE p.ward_id=w.id AND p.district IS NULL;

ALTER TABLE listings
  ALTER COLUMN ward_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS district text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname='listings_district_check'
      AND conrelid='listings'::regclass
  ) THEN
    ALTER TABLE listings
      ADD CONSTRAINT listings_district_check
      CHECK (district IS NULL OR district IN ('Rushinga','Mbire'));
  END IF;
END $$;

UPDATE listings l
  SET district=w.district
  FROM wards w
  WHERE l.ward_id=w.id AND l.district IS NULL;

CREATE TABLE IF NOT EXISTS listing_locations (
  listing_id text PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  selected_latitude double precision,
  selected_longitude double precision,
  district text,
  ward_id text REFERENCES wards(id),
  location_confirmed_at timestamptz,
  publish_permission boolean NOT NULL DEFAULT false,
  public_marker_kind text NOT NULL DEFAULT 'none'
    CHECK (public_marker_kind IN ('none','synthetic')),
  public_latitude double precision,
  public_longitude double precision,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT listing_locations_district_check
    CHECK (district IS NULL OR district IN ('Rushinga','Mbire')),
  CONSTRAINT listing_locations_selected_pair_check
    CHECK (
      (selected_latitude IS NULL AND selected_longitude IS NULL)
      OR
      (selected_latitude IS NOT NULL AND selected_longitude IS NOT NULL)
    ),
  CONSTRAINT listing_locations_selected_range_check
    CHECK (
      (selected_latitude IS NULL AND selected_longitude IS NULL)
      OR
      (selected_latitude BETWEEN -90 AND 90
       AND selected_longitude BETWEEN -180 AND 180)
    ),
  CONSTRAINT listing_locations_public_pair_check
    CHECK (
      (public_marker_kind='none'
       AND public_latitude IS NULL
       AND public_longitude IS NULL)
      OR
      (public_marker_kind='synthetic'
       AND public_latitude BETWEEN -90 AND 90
       AND public_longitude BETWEEN -180 AND 180)
    )
);
