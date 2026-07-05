-- Google OAuth tokens (single-user app, single row)
-- Run this in the Supabase SQL editor (Project: nofseqjksckrphajzgjj).
-- Idempotent: safe to run multiple times. No DELETE / DROP.
-- Must be run before the /api/auth/google OAuth flow can store tokens.

CREATE TABLE IF NOT EXISTS google_auth_tokens (
  id INTEGER PRIMARY KEY DEFAULT 1,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);
