# Cinematics

Scenes are drawn key frames moved by code on the game canvas. No video files.

- `v2/cinema/shots.js` shared shots: eyes, the bonder's call (split screen), titles, breaking the picture open
- `v2/cinema/bursts.js` one entry per Monari: colours, title words, hero shot, finisher, and how it opens onto the battle
- `v2/cinema/summit.js` the terrace scene, as beats; a beat with a line waits for a tap
- `v2/cinema/face.js` lip-sync, blinks and expression patches; `warp.js` wind for hair, coats and tails
- `v2/cinema/talk.js` dialogue box, microphone and answers; `player.js` loading, clock, sound and taps
- `tools/hd-art/cinema/` picture and sound preparation. `sound.py` rewrites `voices.js`, so a new voice brings its own lip-sync.

Rules: movies stay under six seconds and can always be skipped. A device set to reduced motion skips them.
Hits do not flash the whole screen; keep full-screen light and dark changes to three a second at most.
Bonders with a call drawing: player, Amari, Erix. Others cut straight from the eyes to the Monari.
Voices are placeholders until the creator picks them. Amari's voice is the creator's pick, "Amari Chill B" (Dec 27): a designed adult voice, chill and low-key, raised to about 203 Hz (`pitch 203, formant 1.05` in Praat's Change gender). New lines need the same raise.
