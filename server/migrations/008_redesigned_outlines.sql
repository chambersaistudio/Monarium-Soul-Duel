-- Migrations run at each startup. Apply this artwork change once so that
-- later edits in the appearance editor survive subsequent deployments.
CREATE TABLE IF NOT EXISTS game_art_applied_updates (id TEXT PRIMARY KEY);
WITH first_application AS (
  INSERT INTO game_art_applied_updates(id) VALUES ('umbrelet-miko-natural-outline')
  ON CONFLICT DO NOTHING RETURNING id
)
UPDATE game_art_settings
SET outlines = outlines || '{"umbrelette":0,"miko":0}'::jsonb,
    revision = revision + 1, updated_at = NOW()
WHERE scope = 'first-rift-test' AND EXISTS (SELECT 1 FROM first_application);
