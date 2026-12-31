-- How rare a Monari is, where the creator chose something else than its design sheet.
CREATE TABLE IF NOT EXISTS game_monari_rarity (
  scope text NOT NULL,
  monari_id text NOT NULL,
  rarity text NOT NULL CHECK (rarity IN ('Common','Rare','Super Rare','Ultra Rare','Legendary')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (scope, monari_id)
);
