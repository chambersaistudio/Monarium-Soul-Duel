CREATE TABLE IF NOT EXISTS game_art_settings (
  scope TEXT PRIMARY KEY,
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  outlines JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO game_art_settings(scope, outlines) VALUES ('first-rift-test',
  '{"flarepaw":0,"droplet":0,"sproutodon":3,"umbrelette":3,"miko":3,"voltkit":0,"pangnor":3,"pufflet":0,"uvee":0,"uvee-astral":0}'::jsonb)
ON CONFLICT(scope) DO NOTHING;
