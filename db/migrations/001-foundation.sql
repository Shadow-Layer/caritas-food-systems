CREATE TABLE IF NOT EXISTS wards (
  id text PRIMARY KEY,
  district text NOT NULL CHECK (district IN ('Rushinga','Mbire')),
  label text NOT NULL,
  source text NOT NULL DEFAULT 'synthetic fixtures',
  UNIQUE (district, label)
);

CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('buyer','provider','review_moderator','support','administrator')),
  deactivated_at timestamptz
);

CREATE TABLE IF NOT EXISTS providers (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id),
  name text NOT NULL,
  ward_id text REFERENCES wards(id),
  type text NOT NULL CHECK (type IN ('goods','services')),
  deactivated_at timestamptz
);

CREATE TABLE IF NOT EXISTS listings (
  id text PRIMARY KEY,
  provider_id text NOT NULL REFERENCES providers(id),
  ward_id text NOT NULL REFERENCES wards(id),
  kind text NOT NULL CHECK (kind IN ('goods','service')),
  category text NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  quantity numeric,
  unit text,
  asking_price numeric,
  currency text,
  asking_price_date date,
  service_area text,
  availability text,
  status text NOT NULL CHECK (status IN ('DRAFT','SUBMITTED','PENDING_CORRECTION','PUBLISHED','REMOVED')),
  confirmed_at timestamptz,
  expires_at timestamptz,
  withdrawn_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS listing_contacts (
  listing_id text PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  phone text,
  sms text,
  whatsapp text,
  phone_consent boolean NOT NULL DEFAULT false,
  sms_consent boolean NOT NULL DEFAULT false,
  whatsapp_consent boolean NOT NULL DEFAULT false,
  in_app_chat boolean NOT NULL DEFAULT false,
  consent_updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS listing_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  listing_id text NOT NULL REFERENCES listings(id),
  actor_id text REFERENCES users(id),
  action text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id text PRIMARY KEY,
  provider_id text NOT NULL REFERENCES providers(id),
  reviewer_id text NOT NULL REFERENCES users(id),
  body text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider_id, reviewer_id)
);

CREATE TABLE IF NOT EXISTS private_reports (
  id text PRIMARY KEY,
  reporter_id text NOT NULL REFERENCES users(id),
  provider_id text REFERENCES providers(id),
  listing_id text REFERENCES listings(id),
  body text NOT NULL,
  status text NOT NULL CHECK (status IN ('OPEN','TRIAGED','ESCALATED','CLOSED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS forum_posts (
  id text PRIMARY KEY,
  author_id text NOT NULL REFERENCES users(id),
  title text NOT NULL,
  body text NOT NULL,
  status text NOT NULL CHECK (status IN ('PUBLISHED','HIDDEN','REMOVED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_requests (
  id text PRIMARY KEY,
  listing_id text NOT NULL REFERENCES listings(id),
  buyer_id text NOT NULL REFERENCES users(id),
  provider_id text NOT NULL REFERENCES providers(id),
  status text NOT NULL CHECK (status IN ('PENDING','ACCEPTED','DECLINED','EXPIRED','WITHDRAWN')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  UNIQUE (listing_id, buyer_id)
);

CREATE TABLE IF NOT EXISTS conversations (
  id text PRIMARY KEY,
  request_id text UNIQUE NOT NULL REFERENCES chat_requests(id),
  buyer_id text NOT NULL REFERENCES users(id),
  provider_id text NOT NULL REFERENCES providers(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id text PRIMARY KEY,
  conversation_id text NOT NULL REFERENCES conversations(id),
  sender_id text NOT NULL REFERENCES users(id),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
