CREATE TABLE IF NOT EXISTS forum_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  forum_post_id text NOT NULL REFERENCES forum_posts(id),
  actor_id text NOT NULL REFERENCES users(id),
  action text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assisted_enquiry_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  enquiry_id text NOT NULL REFERENCES assisted_enquiries(id),
  actor_id text NOT NULL REFERENCES users(id),
  action text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
