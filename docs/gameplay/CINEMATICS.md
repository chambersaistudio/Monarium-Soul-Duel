# Cinematics

Scenes are drawn key frames moved by code on the game canvas. Ultimates are filmed clips.

- `v2/cinema/shots.js` shared shots: eyes, the bonder's call (split screen), titles, breaking the picture open
- `v2/cinema/bursts.js` one entry per Monari: colours, title words, hero shot, finisher, and how it opens onto the battle
- `v2/cinema/film.js` filmed ultimates, seen through the opponent's eyes. One clip per Monari; plays after the eyes and the bonder's call. If a device will not play it, the drawn movie in `bursts.js` plays instead.
- `v2/cinema/summit.js` the terrace scene, as beats; a beat with a line waits for a tap. A beat with answers shows them when its line is done; the player then says the answer aloud, close up (`YOURS` beats), and Erix replies to that
- `v2/cinema/face.js` lip-sync, blinks and expression patches; `warp.js` wind for hair, coats and tails
- `v2/cinema/talk.js` dialogue box, microphone and answers; `player.js` loading, clock, sound and taps
- `tools/hd-art/cinema/` picture and sound preparation. `sound.py` rewrites `voices.js`, so a new voice brings its own lip-sync.

Making an ultimate: Director OS, project Monarium, the game workflow. Kling 4.5 at 480p from the Monari's Element, then Topaz (Gaia CG) to 1080p. Kling can hold the reference picture at the start: trim it. The game copy is H.264, no sound, under 4 MB in `v2/assets/cinema/film/`; its sound is `sound/film-<id>.mp3`.

Rules: drawn movies stay under six seconds, filmed ultimates under nine with the call, and all can be skipped. A device set to reduced motion skips them.
Hits do not flash the whole screen; keep full-screen light and dark changes to three a second at most.
Bonders with a call drawing: player, Amari, Erix. Others cut straight from the eyes to the Monari.
`sound.py --voices` adds only lines that `voices.js` does not have yet. ElevenLabs voices: Erix `pvz5pZH7zLQiyyZSo8yZ`, the player `P8dns5xtvcolgwsr50mm` (both eleven_v4).
An iPhone mutes the audio context with the ring switch, can leave it "interrupted" after a call or a locked screen, and ignores the volume of an audio tag. `media.js` asks for the media channel, wakes or remakes the context, and pauses the music instead of turning it down.
Voices are placeholders until the creator picks them. Amari's voice is the creator's pick, "Amari Chill B" (Dec 27): a designed adult voice, chill and low-key, raised to about 203 Hz (`pitch 203, formant 1.05` in Praat's Change gender). New lines need the same raise.

## Lucian at the gate (3.49)

`v2/cinema/gate.js`, played by `GateScene` in `player.js`. A story line `['scene', 'lucian', [...]]` in `chapters.js` starts it; the lines inside are read in the field instead where movies are off, and a test keeps both word for word the same. Skipping the scene still asks the question. Drawings: `v2/assets/cinema/gate` (boots, close-up, mouth and eye patches, the gate behind him). Lucian's voice is a free stand-in (Kokoro `am_michael`) until the creator picks one. Director OS: the Element is `@monarium-lucian`; `@lucian` is somebody else from another project.

## Specials for everyone

`v2/cinema/quick.js` draws a special for every line that has no hand-made one: the eyes, the call, the hero shot and a finish chosen per line (rush, drop, rise, beam, storm, bloom, slash or wave). Grown stages use their own pictures in `v2/assets/cinema/quick/<stage>`, made by `tools/hd-art/cinema/quick.py`. These are placeholders until a filmed special is approved.

3.50: his pictures follow the creator's official drawing (approved Jan 2). In Director OS the element `@monarium-lucian` has the approved sheet as its main picture; two older drawings are still attached and must not be used. The mouth patches sit at 656,426 and the eyelids at 560,262 of the 1536 x 864 close-up, with soft edges.

## Erix's first scene (3.52)

Beats: `climb` (the player walks in), `strike`, `fallen`, `release`, `turn`, `stare`, then the talk: `why`/`sorry`, `corrupt`, `rotten`, `door`, `ask`, `heal`/`influence`, `maybe`, `last`, and one of three endings before `position` and `ready`. The corrupted one is drawn by `beast()`: 1 charging, 2 thrown back, 3 beaten, 4 itself again. `python3 tools/hd-art/cinema/sound.py --erix` makes `roar`, `struck` and `unmade`.
