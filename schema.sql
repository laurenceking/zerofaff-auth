-- PostgreSQL schema for the authentication service.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username      VARCHAR(255) NOT NULL UNIQUE,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password      VARCHAR(255),
  google_id     VARCHAR(255) UNIQUE,
  avatar_url    TEXT,
  active        BOOLEAN NOT NULL DEFAULT FALSE,
  admin         BOOLEAN NOT NULL DEFAULT FALSE,
  attempts      INTEGER NOT NULL DEFAULT 0,
  last_attempt  TIMESTAMPTZ,
  last_login    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- For existing databases, apply manually:
-- ALTER TABLE users ALTER COLUMN password DROP NOT NULL;
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
