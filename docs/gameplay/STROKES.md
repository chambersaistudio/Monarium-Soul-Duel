# Strokes: one outline for every Monari (3.10)

The creator picked the ruler on Dec 30, 2026: **Droplet's line in a duel is Stroke 1.** Every other number is a multiple of it.

| Stroke | Verdict |
|---|---|
| 0.5 | Too thin |
| 1 | Our standard, for duels and for Codex pictures |
| 1.5 | Passable |
| 2 and up | Too thick |

- Measure: `python3 tools/hd-art/stroke/measure.py`. It writes `tools/hd-art/stroke/strokes.json`. Stroke 1 is 0.68 points on a phone screen, about 2 pixels on an iPhone.
- Fix: `python3 tools/hd-art/stroke/apply.py [ids]`, then `apply.py --each [ids]` for sheets whose poses don't match each other. It trims or adds ink on the finished cels, so it needs no new drawings and no credits.
- Run both after installing any new pose sheet or Codex picture (after `cut.py` and `portraits/cut.py`, before `installBattlePoses`).
- A Monari that needs a number of its own goes in `OWN` in `apply.py`.
- Droplet's own duel art is never touched. A nearly black coat (Mu, dark Vivix, Maligrin, InferX) can't be measured and is left alone.

## Drawing detail

Pose sheets are drawn from the approved 1024 px Codex picture, never from a crop of a design sheet. A small reference is why Flarepaw and Sproutodon came out soft in 3.8.
