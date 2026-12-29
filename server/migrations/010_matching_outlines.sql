-- Every Monari wears the same black line now (3.1). Applied once, and only where the
-- published value is still 0, so a width set by hand in the editor is kept.
WITH first_application AS (
  INSERT INTO game_art_applied_updates(id) VALUES ('matching-black-outlines')
  ON CONFLICT DO NOTHING RETURNING id
)
UPDATE game_art_settings
SET outlines = outlines || COALESCE((
      SELECT jsonb_object_agg(wanted.key, wanted.value)
      FROM jsonb_each('{"uvee":3,"uvee-astral":3,"nimbli":3,"pufflet":2,"voltkit":2,"bloomfawn":2,"budzap":2,"glintcub":2,"lavyke":2}'::jsonb) AS wanted
      WHERE COALESCE((outlines ->> wanted.key)::int, 0) = 0), '{}'::jsonb),
    revision = revision + 1, updated_at = NOW()
WHERE scope = 'first-rift-test' AND EXISTS (SELECT 1 FROM first_application);
