# Playing online

Two signed-in players duel each other with the team from their story. Title screen → **Play online**:
invite a friend (a code of four letters, or a link `…/?duel=ABCD`), join with a code, or find a duel.
Somebody without a team borrows Droplet, Flarepaw and Sproutodon.

- **Even match** (the usual choice, always used by "Find a duel"): everybody gets the highest level and
  bond of all Monari in the duel, and both sides bring equally many. **Real levels**: as they are.
- Everyone starts at full health. No items, no Soul Burst movies, no pause. Nothing in the story changes:
  no EXP, no fainting, no rewards.
- You are always on the left of your own screen; the other side sees the same duel mirrored.

## How it works

| Part | File |
|---|---|
| The duel for two, and what the screen reads | `v2/net-duel.js` (`NetDuel`) |
| Arithmetic that is the same on every phone | `v2/exact.js` |
| Connection, coming back, invitations | `v2/online.js` |
| Screens | `v2/online-view.js`, "Playing online" in `v2/main.js` |
| Rooms and passing on presses | `server/src/duelHall.ts`, `server/src/duelSocket.ts` (`/api/duels`) |

Both games work out the **same duel** from the same seed, the same teams and the same presses; only the
presses travel. Each keeps `sure` (confirmed by both, never drawn) and `shown` (`sure` + my newest taps, up
to now). My taps show at once. When a press from the other side belongs a few ticks back, `shown` is
worked out again from `sure`. Without news for .45 s everything waits.

**Calm to look at:** a correction is never jumped. What is left of it lives in `slip` and is glided over within
a tenth of a second, only in the picture (`NetDuel.draw`, `combatPose`). A tap takes its place 33 ms later on a
quick connection and up to 75 ms later on a slow one (`delay`), so it is on the other screen in time more often.
`node --import tsx tools/net-smooth.ts 70 40` measures how far corrections still move anybody in one frame.
On a wide screen the ground added between the two closes once and stays closed: a dodge, or the other one
setting off as well, must not throw a runner back over it (`v2/arena-space.js`).

**So, for anybody changing the duel:** whatever `stepSimulation` reads must be the same on both phones.
Use `this.random()`, never `Math.random`; `v2/exact.js` instead of `Math.sin`, `Math.pow`, `**` and
`Math.hypot`; `this.far`, never the size of the screen; no clock but `dt`. Things that belong to a side's
fingers live in `this.hands[side]`. Cards that never change (moves, abilities) are shared by both copies
(`CARDS` in `net-duel.js`); everything else is copied. Two games must have the same version (`__RULES__`).

Every two seconds both compare a number made from the whole duel. A difference is written to the service
log as `online-apart`; finished duels as `online-duel` with `agree`; a press that came too late as
`online-late`. The one who invited also sends the ordinary battle record (`kind: "online"`).

**A lost connection:** the seat is kept for 45 seconds (5 minutes while waiting for a friend) and taken
again by itself, also after the page was reloaded. The server keeps all presses of a running duel; missed
ones are sent first, before anything new (`flow` in `online.js`). Rooms live in memory, so a new release of
the server ends running duels.

The server trusts the games: it checks who somebody is, not whether a team is honest. Fine between
friends. Before there is a ranking, the server has to know the team from the cloud save.

Tests: `tools/net-duel.test.ts`, `tools/duel-hall.test.ts`.
