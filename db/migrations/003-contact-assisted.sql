ALTER TABLE listing_contacts
  ADD COLUMN IF NOT EXISTS whatsapp_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS consent_updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS assisted_enquiries (
  id text PRIMARY KEY,
  support_user_id text NOT NULL REFERENCES users(id),
  listing_id text REFERENCES listings(id),
  subject text,
  authority_basis text NOT NULL,
  status text NOT NULL CHECK (status IN ('OPEN','CLOSED','WITHDRAWN')),
  outcome text,
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);
