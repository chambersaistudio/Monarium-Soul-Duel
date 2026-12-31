# Conditions, zones, awakenings and last lessons (3.27)

## What can be on together

One of each group. While one is on, another of the same group can't start.

| Group | Condition | What it does | Longest |
| --- | --- | --- | --- |
| Wounds | Burn | 0.6% HP a second, takes 12% more damage | 4 s |
| Wounds | Poison | 1.1% HP a second, healing does half | 5 s |
| Wounds | Cut | critical hits are 15 points likelier | 6 s |
| Legs | Slow | 22% slower | 5 s |
| Legs | Soaked | 14% slower, Thunder does 25% more | 5 s |
| Eyes | Dazzle, Blind | attacks go wide | see `v2/blind.js` |
| Out of action | Stun | stops it for a moment | 0.6 s |
| Out of action | Sleep | can't act; the next hit wakes it and does 30% more | 2.6 s |
| Out of action | Freeze, Seal | stuck in ice or crystal | 1 s |

- Poison and Slow: yes. Poison and Burn: no. Cut and Burn: no.
- Burn dries a Soaked target and does nothing else; water puts a Burn out and does nothing else.
- After anything in the last group a Monari is safe from it for a while (sleep 11 s, prisons 8 s, stun 4 s).
- A guard stops every condition. Items always heal in full.
- Numbers live in `CONDITION_RULES` (`v2/gives.js`), the rules in `v2/conditions.js`. The practice screen reads its list from there.

## Moves without damage

`v2/status-moves.js`: Lullaby, Dream Shade, Flash Burst, Thunder Snare, Soaking Mist, Toxic Cloud, Slow Burn, Evil Eye. They belong to small Monari (`STATUS_FOR`); nobody gets more than two and Luminox none. A `zone` stays round its owner (`v2/zones.js`), a `hex` is a shot or a spot that only leaves a condition.

## Your own element

A move of an element that isn't yours does 25% less (`BORROWED` in `v2/soul-element.js`). Neutral always does its full damage.

## Last lessons

At level 90 every Monari learns the biggest move of its element (`v2/ultimates.js`), with an ending of its own in `v2/fx/bursts.js`. Power 60, about 58 Aura, 22 s cooldown.

## Awakenings

`v2/awaken.js`. For whoever has nothing left to grow into; the button sits where Ascend is, and lights up when its moment has come. Once a duel, never a permanent stat.
