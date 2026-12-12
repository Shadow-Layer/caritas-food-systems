ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verified_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS auth_version integer NOT NULL DEFAULT 0
    CHECK (auth_version >= 0);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_case_insensitive_unique
  ON users (lower(email));

CREATE UNIQUE INDEX IF NOT EXISTS providers_one_profile_per_user
  ON providers (user_id)
  WHERE user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS auth_tokens (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('verification','recovery')),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);

CREATE UNIQUE INDEX IF NOT EXISTS auth_tokens_one_unused_per_purpose
  ON auth_tokens (user_id, purpose)
  WHERE consumed_at IS NULL;

CREATE TABLE IF NOT EXISTS local_mail (
  id text PRIMARY KEY,
  recipient text NOT NULL CHECK (lower(recipient) ~ '@example[.]test$'),
  kind text NOT NULL CHECK (kind IN ('verification','recovery')),
  subject text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
