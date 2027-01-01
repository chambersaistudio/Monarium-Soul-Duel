# How the names are said

- `names.txt` has one line per Codex entry: `key|RE-spelling|sounds`. The sounds are what the voice model reads, so a name is said exactly as written there and never guessed from its spelling.
- `make.py af_heart` makes every recording, `hear.py` lets a speech recogniser listen to them, and `retake.py` tries other takes of the unclear ones and keeps the clearest. The voice is Kokoro v1.0 (Apache 2.0, runs on the machine, free): put `kokoro-v1.0.onnx` and `voices-v1.0.bin` next to the scripts. Never commit those two files.
- The finished recordings are `v2/assets/say/<key>.mp3` (mono, 48 kbit/s), and the re-spelling goes in `v2/say.js`.
- A new Monari or a new name needs its line, its recording and its entry in `v2/say.js`. `tools/say.test.ts` fails until it has all three.
- Changing the voice later means replacing the recordings and nothing else.
