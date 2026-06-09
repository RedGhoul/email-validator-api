-- Migration for SaaS authentication (user accounts + account-linked API keys)

-- Users table for registration / login
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

-- Index on email for faster login lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Link API keys to user accounts.
-- Existing email-verified keys keep working; user_id stays NULL until claimed.
ALTER TABLE api_keys ADD COLUMN user_id INTEGER REFERENCES users(id);
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
