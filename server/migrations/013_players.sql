-- Player accounts and cloud saves. The account itself (e-mail, password, Google) lives at
-- the sign-in service (Clerk); here is only its number, the name somebody chose to show
-- other players, and their games. Safe to run again.
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cloud_saves (
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  slot SMALLINT NOT NULL CHECK (slot BETWEEN 1 AND 4),
  rev INTEGER NOT NULL DEFAULT 1,
  data JSONB NOT NULL,
  played INTEGER NOT NULL DEFAULT 0,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- The game before the last one saved here, in case somebody needs it back.
  previous JSONB,
  PRIMARY KEY (player_id, slot)
);
