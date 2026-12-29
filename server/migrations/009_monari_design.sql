-- Names and review status the creator sets in the Database, per Monari or stage.
CREATE TABLE IF NOT EXISTS game_monari_profiles (
 scope TEXT NOT NULL, monari_key TEXT NOT NULL, name TEXT, status TEXT,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(scope,monari_key)
);
-- Drawings made from the evolution editor. They are proposals: nothing here changes the game by itself.
CREATE TABLE IF NOT EXISTS game_monari_designs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), request_id UUID NOT NULL UNIQUE,
 scope TEXT NOT NULL, line_id TEXT NOT NULL, stage SMALLINT NOT NULL, model TEXT NOT NULL,
 prompt TEXT NOT NULL, source_sha TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'running',
 chosen BOOLEAN NOT NULL DEFAULT FALSE, result BYTEA, error TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS game_monari_designs_line ON game_monari_designs(scope,line_id,created_at);
