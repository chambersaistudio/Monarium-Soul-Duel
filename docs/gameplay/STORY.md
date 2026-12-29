# Story mode

**Spoilers live in `v2/story/chapters.js`. The creator wants to play it unspoiled, so do not summarise the plot in messages to him.**

- `chapters.js`: eight chapters as a list of beats. Each beat has a place, a goal, lines, and one thing to do: a duel, things to find, a tune to repeat, or somebody to follow. The format is described at the top of the file.
- `cast.js`: speakers and the five Pillars' teams. To swap in a Pillar's real partner, change their row in `PILLARS`.
- `engine.js`: the player's place in the story, saved as `save.story`. Opponents keep pace with the player's active partner within a range per chapter. Losing restores the team and lets the player try again on the spot.
- `view.js`: dialogue, choices, seals and chapter cards.

Character art: everyone is redrawn from the creator's own pictures (his Drive folder "Characters") with GPT Image 2.6 Sunburst, solo, as WebP. `tools/hd-art/portraits/cut.py people <masters>` makes `portrait.webp` (768 x 768) and `down/00.webp` (480 x 720, the same proportions as 320 x 480). Darcel is now called Marcel. The Pillars' own partners (Aquari, Tidelash, Seraphox, Ignirith, Cubrillion and the rest) and Luminox have no game art yet; existing Monari stand in for them.

Names (Dec 29): Dwayne is Dwayne "Wayne" Holloway, no relation to Marina Vale. Vaela's little brother is Kit Soren (id `windbro`). The boy in black is Riven (id `nibbleguy`) and his ghost partner is Nebul, who has no game art yet, so Riven says he is sitting out. The ids stay as they are for saves.

Undecided, so left open in the game: how Amir and Amari are connected.

A new beat in the middle of the list moves every saved place after it. Add it to `migrateStory` with a new version number, the way `dwayne` (v2) is.
