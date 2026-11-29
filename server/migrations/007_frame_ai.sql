CREATE TABLE IF NOT EXISTS game_art_ai_settings (
 scope TEXT PRIMARY KEY, encrypted_key TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS game_art_ai_jobs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), request_id UUID NOT NULL UNIQUE,
 scope TEXT NOT NULL, monari_id TEXT NOT NULL, clip TEXT NOT NULL, frame SMALLINT NOT NULL,
 prompt TEXT NOT NULL, source_sha TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'running',
 result BYTEA, error TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS game_art_ai_jobs_recent ON game_art_ai_jobs(scope,created_at);
