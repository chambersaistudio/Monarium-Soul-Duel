# Monari database: names, reviews and evolution line

`/admin/database`, code in `v2/admin/evolution.js`, `v2/monari-names.js`, `server/src/monariDesign.ts` and `server/src/routes/monariDesign.ts`.

- **Rename** changes the name people read (list, battles, menus). Ids, saves and asset paths never change. Story dialogue keeps the old name until it is rewritten. Suggestions come from the AI service when connected and from `makeNames` otherwise.
- **Review** marks a stage approved, needs work or placeholder. It is a note for the team and changes nothing in the game.
- **Draw** makes one picture for a stage from an existing stage, an earlier drawing or an uploaded picture. The recipes (grow, younger form, try again, clean up an old design) fill in a complete prompt that can be edited. Models are listed in `DESIGN_MODELS` and run on the studio's OpenAI key.
- **Choose** records which drawing is the design. The game keeps its art until battle poses are made from it (see `docs/gameplay/BATTLE_POSES.md`).

Without a connection, names and reviews are kept in that browser only. `GET /api/game-art/monari/names` is public and holds nothing but names; everything else needs the admin password. Tables: `game_monari_profiles`, `game_monari_designs` (migration 009). Migration 010 brings the published outline widths in line with 3.1 once and keeps any width set by hand.
