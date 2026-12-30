-- One row for every duel somebody played (v2/battle-log.js). No names and no addresses:
-- `device` is a random number the game made up. Safe to run again.
CREATE TABLE IF NOT EXISTS battle_logs (
  id UUID PRIMARY KEY,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  device UUID NOT NULL,
  app TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL,
  result TEXT NOT NULL,
  seconds REAL NOT NULL,
  mine TEXT NOT NULL,
  foe TEXT NOT NULL,
  flag_count INTEGER NOT NULL DEFAULT 0,
  log JSONB NOT NULL
);
CREATE INDEX IF NOT EXISTS battle_logs_received ON battle_logs (received_at DESC);
CREATE INDEX IF NOT EXISTS battle_logs_flagged ON battle_logs (received_at DESC) WHERE flag_count > 0;
