# The battle log

Every duel is written down by `v2/battle-log.js` and sent to the game's server when it ends. The creator asked for it so that bugs in the math are found by reading, not by noticing them while playing. **It is for whoever maintains the game, and it is reviewed once a week.**

## What is in a record

- Both teams (id, level, bond, stage, health, ability, moves), the kind of duel, the result, how long it took and the version of the game.
- `events`, in order, as `[milliseconds, what, side, …]`. Side 0 is the player, 1 the opponent.
  - `in` a button: move, accepted or not, and why it was refused. `act` an attack starting: move, Aura before and after.
  - `hit`: move, element, Physical or Special, base power, share of the attack, attack, defense, ability and item bonus, stage factor, weather, what the target's own ability or guard boost lets through, element match, Sync, critical, counter, guarded (1) or perfectly guarded (2), the damage it should be before rounding, the damage shown, the target's health and maximum, how stale a repeated plain attack was (0 to 3) and whether it caught someone who was open (1).
  - `fx` effects, `help` healing and support moves, `hp` health that changed another way, `ability`, `stage`, `relay`, `sky`, `miss`, `dodge`, `illusion`, `next`.
- `tally`: every move with uses, hits, guards, misses, damage and the damage it should have done. `crit`: critical hits, and how many there should have been.
- `flags`: what did not add up. A clean duel has none.

There are no names, no story choices and no addresses. `device` is a random number. Settings has a switch, "Send battle records".

## The second opinion

`RULES` in `battle-log.js` is a deliberate second copy of the damage rules, and it reads ability data by itself. When a hit is calculated, both are compared. **Changing a rule of the game means changing `RULES` too**, and `tools/battle-log.test.ts` fails until both agree over hundreds of random duels.

| Flag | Meaning |
| --- | --- |
| `damage-off`, `rounding-off`, `guard-off` | the damage is not what the rules say |
| `bonus-off`, `boost-missing`, `effect-missing` | an ability, item or effect did not do its job |
| `stats-off` | a fighter does not have the numbers of its species and stage |
| `aura-cost`, `aura-gain`, `heal-off`, `item-not-used-up` | the price or the gain is wrong |
| `health-moved`, `health-broken`, `bar-broken` | a bar changed for no reason, or left its limits |
| `button-ignored`, `button-should-fail` | a tap did nothing and should have, or the other way round |
| `no-damage`, `huge-hit`, `very-long` | allowed, but worth a look for balance |
| `page-error` | the page itself had an error during the duel |

The log found its first bug before it shipped: Droplet's bonus for basic attacks was also added to three of his moves.

## Where it goes

`POST /api/battle-logs` on the Railway service (`server/src/routes/battleLogs.ts`), table `battle_logs`, kept for 180 days. A phone without a connection keeps the last six and sends them later. Reading needs the admin password: `GET /api/battle-logs?flagged=1`, `/api/battle-logs/<id>`, `/api/battle-logs/digest?days=7`.

The same facts are printed to the service log as JSON lines (kept 30 days), so a review needs no password. In RailQL, with the service `Monarium-Soul-Duel`:

- `logs{"battle-digest"}` one summary a day of the last seven days, with `battle-digest-flag`, `battle-digest-fighter` and `battle-digest-move` lines after it
- `logs{"battle-flag"}` every flag with its numbers, `logs{"battle-log"}` one line a duel

## The weekly review

1. Read the newest digest and every flag since the last review. Fix what is wrong, with a test that would have caught it.
2. Compare `crit.got` with `crit.expected`, and each move's `dmg` with `want`.
3. Look at win rates, moves nobody uses, moves that nearly always miss, and very short or very long duels. Clear mistakes in numbers can be fixed. A real change of balance is the creator's decision: suggest it.
4. Report in `#monarium-game`: how many duels, what was found, what was changed. No story spoilers, and no passwords, keys or player data.

Curses (3.9) are boosts named `Cursed` with a power below 1, so the damage check already counts them. Each new one is also written down as a `curse` word with the number of curses.

Practice against somebody who stands still says nothing about balance (3.13). A record now carries `rival` (normal, idle or guard) and `helped` (infinite HP, Aura or Soul Burst, no cooldowns). `counts()` in `battleLogs.ts` keeps those duels, and older ones where the rival never attacked, out of the move numbers; `standingStill` in the digest says how many there were. Their rule checks still count. Win rates never used practice duels.

Since 3.17 an attack may come out of another one (`v2/flow.js`). The log has its own copy of when that is allowed, of the Aura that comes back from a dropped run (half), and of what each link of a chain is worth (`.85` for each one before it, never under `.55`).
