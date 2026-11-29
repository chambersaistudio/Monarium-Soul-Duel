CREATE TABLE IF NOT EXISTS game_art_frame_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sha256 TEXT NOT NULL UNIQUE,
  png BYTEA NOT NULL CHECK (octet_length(png) <= 1100000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS game_art_frames (
  scope TEXT NOT NULL,
  monari_id TEXT NOT NULL,
  clip TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  disabled SMALLINT[] NOT NULL DEFAULT '{}',
  edits JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(scope, monari_id, clip)
);
