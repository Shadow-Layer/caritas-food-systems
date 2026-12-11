CREATE TABLE IF NOT EXISTS review_replies (
  review_id text PRIMARY KEY REFERENCES reviews(id) ON DELETE CASCADE,
  provider_id text NOT NULL REFERENCES providers(id),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS report_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id text NOT NULL REFERENCES private_reports(id),
  actor_id text NOT NULL REFERENCES users(id),
  action text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
