# Story mode

**Spoilers live in `v2/story/chapters.js`. The creator wants to play it unspoiled, so do not summarise the plot in messages to him.**

- `chapters.js`: eight chapters as a list of beats. Each beat has a place, a goal, lines, and one thing to do: a duel, things to find, a tune to repeat, or somebody to follow. The format is described at the top of the file.
- `cast.js`: speakers and the five Pillars' teams. To swap in a Pillar's real partner, change their row in `PILLARS`.
- `engine.js`: the player's place in the story, saved as `save.story`. Opponents keep pace with the player's active partner within a range per chapter. Losing restores the team and lets the player try again on the spot.
- `view.js`: dialogue, choices, seals and chapter cards.
- `walk-on.js`: nobody speaks from outside the picture. Whoever is off camera walks in first, and people no longer needed walk off. `['enter', who]` keeps someone hidden until that line. Side walks are twelve frames in `v2/assets/hd/bonders/<id>/side/`, redrawn from Amari's cycle with Nano Banana 3 and baked by `tools/hd-art/bonders/stroll.py`; add the id to `STROLLERS`.

Character art: everyone is redrawn from the creator's own pictures (his Drive folder "Characters") with GPT Image 2.6 Sunburst, solo, as WebP. `tools/hd-art/portraits/cut.py people <masters>` makes `portrait.webp` (768 x 768) and `down/00.webp` (480 x 720, the same proportions as 320 x 480). Darcel is now called Marcel.

Names (Dec 29): Dwayne is Dwayne "Wayne" Holloway, no relation to Marina Vale. Vaela's little brother is Kit Soren (id `windbro`). The boy in black is Riven (id `nibbleguy`) and his ghost partner is Nebul, who has no game art yet, so Riven says he is sitting out. The ids stay as they are for saves.

Amir (the creator's decision, Dec 29): he is the son of Dr. Kaelen Voss, the partner of Amari's father. Both boys were marked the same night. Amari's anger came out as fights and drew Umbrelet to him; Amir knows part of the truth and turned it into helping people home. The beat `amir` (chapter 4) and the end of `home` carry this. What exactly happened that night is left for Dr. Voss to tell in the series. Erix is an Aurelin, so nobody else is called Voss.

A new beat in the middle of the list moves every saved place after it. Add it to `ADDED` in `engine.js` with the next version number, the way `dwayne` (v2) and `amir` (v3) are.

## How lines are written

- Whole, natural sentences. Someone should be able to say the line out loud without stopping to work it out.
- Say who, what and where. Never point at "it", "that" or "them" unless the last line already named it.
- One idea per sentence, correct grammar, words a ten-year-old knows.
- Each person sounds like themselves, but nobody talks in riddles. Jokes are welcome once the facts are clear.
- Card text (Monari, abilities, moves) lives in `v2/words.js` and follows the same rules. `tools/records.test.ts` fails on rulebook words such as "technique" or "cooldown" there.

Teams (Dec 30): the Pillars and main characters fight with their own Monari from the creator's Drive folder where the art is in the game. Rows are in `PILLARS`, in the `fight` of a beat and in `v2/bonders.js`. Marina, Taren, Vaela, Erix, Damon, Dwayne, Marcel and Blackhawk still use stand-ins until theirs are drawn.

Tamara and Vivix (`v2/training.js`) teach at the field next to Dr. Ellis: five short steps, a gift the first time, a normal duel after that. After the last beat the gate opens both ways (`GATES` in `engine.js`), and everyone in `PILLAR_POSTS` can be fought again.

Still to write: the stone-armoured boy and Gravarok. It has to be playable on a finished save, so it needs its own small story line beside the main one, not a beat in the middle.

## Animated scenes instead of narration (3.36)

- A beat never describes in text what the map can show. A line with `show: "<id>"` plays a scene from `v2/story/shows.js` on the map itself; a tap ends it early.
- `v2/story/stagehand.js` has the drawing blocks the scenes are made of. `NEED` in `shows.js` lists the walk sheets a scene loads first.
- `v2/story/company.js` says whose partner walks with whom. A new person with a partner gets a line there and a sheet in `v2/assets/hd/walks`.
- Somebody who sits or sleeps has drawings in `v2/assets/hd/rests/<id>.webp`: four cells of 360 px side by side, feet on y 352 (asleep, asleep with the mouth open, waking, awake). `resting()` in `stagehand.js` draws them and `NEED` lists them as `rest:<id>`. Never squash a walking drawing to make somebody sit.
- While any scene, talk or menu is open the player settles into a standing pose and turns to whoever speaks (`settle`, `idle` and `face` in `v2/field.js`).

## Losing and healing (3.39)

- When the whole team has fainted, `recover()` in `v2/main.js` heals everyone and the player wakes beside Dr. Ellis in Starter Town (before the town is open: at the last camp). Nobody has to walk there.
- Every camp is a free heal point with a green ring and sign on the map and a green cross on the mini map (`drawHealRing`, `drawHealSign` in `v2/maps/scene.js`). `tools/heal-points.test.ts` checks it.

- `tools/story.test.ts` fails when a scene is missing or never played.

- A lost story duel (3.43): `lostTo` in `v2/story/engine.js` remembers it, the player wakes healed at the camp of that map (in town, beside Dr. Ellis), and the scene no longer starts by walking near it. It waits until the player talks to the person. So a duel never restarts by itself. `tools/story-losses.test.ts` checks it.

## First meetings start in the first stage (3.43)

- The first time the player fights somebody in the story, every Monari of theirs starts in its first stage and evolves during the fight, as far as its level allows. Rematches may be anchored in a later stage.
- Vaela's partner is Puffri, who walks with her.

## How a scene ends (3.44)

- Nobody walks off by default. `v2/story/after.js` says what every person does when their scene is over: go home, be there for the next beat, walk, run, already gone, or stay where they are with a line of their own. A new beat needs a line there; `tools/story-after.test.ts` fails without it.
- A show with `off: true` has shown somebody leaving. They stay gone when the talk closes, whether the scene was watched or skipped (`vanish` in `v2/story/walk-on.js`).
- Taren falls asleep again under the great tree once the player has walked off.
- In every scene a Monari has its Codex size next to people. Move the camera closer instead of drawing it bigger.

## Who walks in (3.47)

- Whoever already stands there never walks in. The camera turns to them when they speak (`frame` in `v2/field.js`), and shows the player too if that fits. Only an `['enter', who]` line or somebody more than 320 units away walks in, from the side they are really on.
- `late` in a beat is somebody who turns up after the fight. A show with `brings: true` lets them in (Dr. Ellis comes out of the station in `ellisOut`).
- Nobody talks without standing on the map. Beaten people of the Order run and fade (`gruntsRun`).
- That goes for the little light too (3.48): `lightAt` in a beat says where it floats (`'me'`: with the player), and `half: true` draws its other half at `BED`. The camera keeps both in the picture (`gather` in `v2/field.js`).

## The Pillars' teams (3.44)

- All five bring four Monari to their story duel (`PILLARS`, the last one is the ace), in the first stage and close to the player's level, so they can only evolve as far as that level allows.
- After the story they are strongest first: Marina 48, Cade 46, Zyren 44, Vaela 43, Taren 42, all four fully evolved (`post` in `v2/bonders.js`). Dwayne (45) has four as well: Splashit, Rhinkit, Arclaw and Wispiki.
- Every team is the one in the creator's Drive folder of that person. Look there before filling a gap. Zyren: Voltiger, Pangnor, Boltling, Stellison.

- Lucian waits at the Moonwell with Luminox next to him (3.49, the creator's call), not in the Quiet Between any more: level 50, Quartzen, Gemora, Prismaris and Luminox, as often as the player likes.

## Opponents who play as a team (3.39)

- `v2/teamwork.js` lists who brings chosen moves and switches partners in a duel. Only Taren so far: Flora Vivix is his healer. Zyren's Stellison opens the duel, charges the floor with thunder (25% more for Thunder attacks) and hands over (3.45). Everybody else still sends the next Monari when one faints.

## People, lights and the gate (3.50)

- `gateOpen` in `engine.js` says whether the portal in town is open between scenes; a scene moves it with `gate: t => 0..1`. Nothing is ever drawn inside a portal.
- A line can say how somebody feels: `['ellis', words, 'think']`, or `'plead right'` for somebody who turns. Whoever is in `WHOLE` takes that pose on the map until they speak again. Moods: smile, shock, angry, sad, think, talk (Lucian: smile, shock, plead, cry, sit, lean), and every pose of `tools/hd-art/bonders/whole.py`.
- Luminox never has anything circling around it. Its feelings are `FEEL` and its pictures with Lucian are `PAIR`, both in `stagehand.js`.
- Who speaks with which voice, and what is still to be recorded: `VOICES.md`.
- `poses: { lucian: [say, doing, won] }` in a beat is how somebody from `WHOLE` (`walk-on.js`) stands. `nap` is somebody asleep until the talk begins.
- `seek.lead` makes the light fly ahead to one spot after the other. `look: 'sleeper'` with `who` draws sleeping Monari at the spots.

## After an errand (3.51)

When a beat with a `seek` or an `echo` ends in a talk, whoever speaks first may be far from the player. `Field.meet()` finds a place on the way between the two, in the open, and both walk there before the first line. Skip puts them there at once. Put the spots of an errand where no treetop covers them: `hiddenAt()` in `v2/maps/build.js` tells. An `echo` with `stays: true` leaves its crystals standing, gray and silent.

## Bosses in the hidden places

- `v2/story/bosses.js` has their words for the first meeting and the first time they lose, and where the player stands for it. They look away until somebody speaks to them.
- Vaelor (Ember Crown) is open once the story is over. His name and manner come from the creator's movie notes: calm, proud, gives orders. The three Monari that fight before InferX (Kryss, Shadowkit, Noctolin) are our choice; the notes don't name them.
- `grows` in `v2/bonders.js` makes a Monari evolve in the middle of that duel.
