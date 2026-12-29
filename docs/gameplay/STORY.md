# Story mode

**Spoilers live in `v2/story/chapters.js`. The creator wants to play it unspoiled, so do not summarise the plot in messages to him.**

- `chapters.js`: eight chapters as a list of beats. Each beat has a place, a goal, lines, and one thing to do: a duel, things to find, a tune to repeat, or somebody to follow. The format is described at the top of the file.
- `cast.js`: speakers and the five Pillars' teams. To swap in a Pillar's real partner, change their row in `PILLARS`.
- `engine.js`: the player's place in the story, saved as `save.story`. Opponents keep pace with the player's active partner within a range per chapter. Losing restores the team and lets the player try again on the spot.
- `view.js`: dialogue, choices, seals and chapter cards.

Stand-in art: Marina, Cade, Zyren, Taren, Vaela, Lucian, Darcel and Moon were drawn from the Bible's descriptions (Nano Banana 3) until the creator sends their designs. Replace `v2/assets/hd/bonders/<name>/portrait.webp` (512 x 512) and `down/00.webp` (320 x 480, feet at y 456). The Pillars' own partners (Aquari, Tidelash, Seraphox, Ignirith, Cubrillion and the rest) and Luminox have no game art yet; existing Monari stand in for them.
