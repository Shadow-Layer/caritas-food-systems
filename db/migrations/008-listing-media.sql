CREATE TABLE IF NOT EXISTS listing_media (
  id text PRIMARY KEY,
  listing_id text NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'QUARANTINED'
    CHECK (status IN ('QUARANTINED','APPROVED','WITHDRAWN')),
  original_name text NOT NULL,
  content_type text NOT NULL,
  size_bytes integer NOT NULL CHECK (size_bytes > 0),
  storage_key text NOT NULL UNIQUE,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  withdrawn_at timestamptz
);

CREATE INDEX IF NOT EXISTS listing_media_listing_status_idx
  ON listing_media(listing_id,status);
