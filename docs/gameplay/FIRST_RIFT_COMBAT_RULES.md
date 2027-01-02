# First Rift combat rules — test build, November 28, 2026

This revision applies to the live 2D First Rift engine in `v2/`. It supersedes the legacy accuracy-roll and timer-only-hit behavior. These are beta balance values, not a claim that competitive balance is finished.

## Actions and contact

- Every action has wind-up, active contact and animation recovery. Techniques become actionable immediately after their animation ends; only the used slot cools down. Inputs during an action or lock are rejected, not queued or restarted. Charging cannot skip recovery.
- Basic attacks cost no Aura and have no added lock between the first three attacks (Droplet, Sproutodon, Umbrelette, Pangnor) or four attacks (Flarepaw, Miko, Voltkit, Pufflet). After that chain finishes, only basics recover for 0.8 seconds, adjusted by Speed. Uvee is the exception: exhausting his three-basic ranged chain causes at least five seconds of basic-only recovery (`max(5, 5 × Speed recovery factor)`). The same rule applies to enemies, charged basics and an interrupted final basic; defense and techniques remain available. The explicit practice No cooldowns option can bypass fatigue for animation testing. Non-basic actions remain usable. Charged basics share that limit. A 0.9-second pause from basics resets a partial chain.
- Technique animations include their recovery; there is no additional shared lock. Burst retains 0.90 seconds, guard nothing (3.23.2), and step nothing (3.43).
- Combat runs at 120 fixed simulation steps per second. Rendering reads the same fighter positions. All earned contacts in a tick resolve before checking knockout; simultaneous lethal hits can trade.
- Melee tests the forward reach at each contact. Multi-hit combinations divide one move's damage budget among contacts; missed contacts lose their share. Progression and Soul charge are awarded once per move.
- Projectiles aim at the opponent's position on release and then travel without homing. Swept collision includes target movement. A miss never produces delayed damage at a home position. Projectile body radii are 0.045 for Seed Shot, 0.060 for Ember Shot, 0.075 for other Fire/Water casts, and 0.065 for other casts in arena units. Rendering and collision use that same radius; trails are decorative. Existing clips and element-specific visual motifs remain.
- Area attacks telegraph a fixed ground footprint. Leaving it avoids damage. Seed Shot is a projectile; Vine Snare and Root Pulse are area attacks.
- Confirmed spatial contact has no hidden accuracy roll or guaranteed-hit-after-two-misses override. Sync still influences strength, critical chance and disruption resistance. Technique accuracy metadata remains for the legacy engine / future systems, not this collision calculation.
- How hard an attack is to stop (`poiseOf` / `holdsFirm` in `v2/combat-rules.js`): a basic stops for any clean hit; a charged attack and the four moves stop only for something heavy (a charged attack, a heavy move, a Soul Burst) or a timed counter; a Soul Burst stops for nothing. The hit still does its damage and the word shown is HELD FIRM. Guarding and stepping are the answers. Healing and other support moves stop for any clean hit. Released projectiles persist.
- A committed run-up strikes on arrival: 0.07 seconds for a charged attack or Soul Burst, 0.10 for a move (`COMBAT.arrival`). A tapped basic keeps its short beat so it can be read. Ground strikes keep their full warning time.
- Armor on selected moves works as before inside its active window; heavy impact breaks it. A 1.25-second stagger immunity prevents repeated interruptions.

## Defense and resources

- Each fighter owns its Aura, Soul charge, cooldowns, HP and Sync; relay preserves them. Aura regenerates at 4.4/second for a usual reserve (deeper tanks a little faster), times what Sync allows: ×0.35 at 0, ×1 at 77, ×1.3 at the top (`auraFlow`). While attacking and for 0.45 seconds after, only 40% of that comes in (`auraPace` in `v2/aura.js`).
- A player's guard is up exactly as long as the button is down (3.23.2, `lowered` in `v2/guard.js`): up at once, down in the next frame with no recovery, and at least 0.10 seconds for a quick tap. A guard raised within 0.6 seconds of the last one is never a perfect guard, so tapping very fast doesn't pay. Guard moves from a Monari's list run their full course.
- Guard costs no Aura (3.22, the creator's plan against mashing). It has a strength of its own, 100 at the start (`v2/guard.js`): holding it takes 18 a second, a guarded hit 8 plus 72% of its damage, a perfect guard nothing. Below 20 it can't be raised. It comes back 0.6 seconds after letting go, 22 a second. At zero it breaks: one second without any defence, and open. Holding the button brings it back up between attacks, but then never as a perfect guard. Ordinary guard takes 35% chip before ability adjustments; the first 0.16 seconds takes 10% chip. Perfect guard rewards cannot be farmed once per contact of a combo.
- A clean hit costs its target 3 Sync, 8 when heavy, 14 when critical (before Bond). Running an attack chain into a raised guard costs the attacker 4 Sync for every link, up to three.
- Opponents hold their guard while somebody keeps coming (`keepsGuard` in `v2/brain.js`): beginners let go early, masters wait the chain out and hit back.
- Aura Step costs no Aura and has a 1.65-second Speed-adjusted cooldown. Evasion is active only from 0.10 to 0.33 seconds of its 0.57-second animation. Startup and landing are vulnerable.
- Opponents use the same action admission, resource, level, cooldown and recovery checks, and telegraph their moves. Soul Burst requires 100 charge on either side.
- The HUD shows recovery, step cooldown, both fighters' Aura and actual incoming technique names. The Field Guide explains these rules.

## Strategy over mashing (3.8)

The same rules for both sides, all in `COMBAT` (`v2/combat-rules.js`):

- **Predictable.** A plain attack repeated without anything in between does 100%, then 75%, 55% and 45% (`stale`): one step for every full run of taps (3 or 4), or every two charged attacks. A move, a guard, a step, an Ascension or the other plain attack starts the count again.
- **Open.** A move, charged attack or Soul Burst that misses, or never lands cleanly because it was guarded, leaves its owner open until its animation ends and 0.45 seconds more, with 0.28 seconds in which it can't act. The next attack that catches it does 25% more (`punish`), for all of its hits.
- **How opponents think** (`v2/brain.js`). Level 0 for the first duels, 1 for wild Monari, 2 for bonders, 3 for Pillars, bosses and anyone beaten four times. They react only to what is on screen (a run-up, a shot, a mark on the ground) after a human delay, never to a button. Higher levels notice more, dodge or guard at the right moment, punish openings, use the element chart, keep Aura back to guard and wait out a raised guard.

With attacks that flow into each other, a bot that never stops attacking won 81% against bonders and 70% against bosses (3.21). Since 3.22 it wins 57% and 43%, while a bot that guards and picks its moments wins 86% and 58% (`tools/mash-sim.ts`).

Tapping one button at an equal level wins about 40% of first duels and 10 to 20% later. Pressing everything at random won 97% before and wins about 60% against a Pillar now.

## Elements

The shared `src/config/elementEffectivenessConfig.ts` chart remains authoritative: advantage 1.75×, resistance 0.75×, neutral 1×. Fire beats Flora, Water beats Fire, Flora beats Water. Types come from the move, not an assumed species element: Frost Pounce is Ice, Miko's current attacks are Neutral, Pangnor's electrical casts are Thunder. For dual-type defenders First Rift averages both relationships, rather than multiplying them (weakness plus resistance is 1.25×).

## Art

Every decoded transparent Monari animation gets a three-source-pixel near-black outline. Only opaque body pixels seed the outline, leaving translucent aura and shadows soft. The stroke is cached with each clip, covers starters and all five additions, and preserves the shared canvas, scale and foot anchor. Bonder art is unchanged. New transparent Monari clips use the same renderer automatically.

## Verification and remaining beta work

## Speed, range and timed armor revision

- Approach speed is `clamp(0.90 + (Speed - 44) * 0.01, 0.65, 1.15)` arena units/second. Startup advances with the existing bounded Speed factor; active contacts and recovery cels retain their authored cadence. Close attacks spend real time approaching rather than reaching a home anchor on a fixed timer. Both fighters sample the previous tick's positions; approach bodies cannot pass through each other.
- Close moves can travel up to 0.55 arena units, then strike within 0.145 reach plus the target body radius. Approaches stop when in reach and expire after 1.1 seconds rather than chasing forever. Attack/recovery is committed after the approach, so the opponent can evade or punish it.
- Vine Lash is Mid range: 0.32 reach, no approach. It misses a distant stationary opponent but can intercept one entering its reach. AI selects it only when in range. Other equipped casts are Long range or Area, shown in the Field Guide and action label. Long projectiles expire after 0.78 travelled arena units; no invisible hits beyond their travel.
- Light impact is 1; Heavy impact is 2. Heavy classification does not automatically grant armor. Pangnor's heavy bash, Droplet's Breaker Ram and Water Wheel Smash have armor strength 2 between 14% and 68% of the move animation, including approach. Startup before 14% and recovery after 68% have no armor. A gold sprite glow shows the armor window.
- Aura reserve is a stat (`v2/aura.js`): 80 to 150, shown in every stat list. Fighters start at 85% of it and refill at `4 × sqrt(reserve / 100)` a second, so channelers such as Sproutodon (150) can keep using moves while strikers such as Voltigra (80) run dry sooner.
- A prison (Glacia's Cryo Prison) is a visible stun of up to one second; whoever breaks out is immune to stuns for eight seconds.
- Light hits still deal full damage against armor (subject to normal stats and elements). They cannot interrupt it. Heavy impact can break strength-2 armor and interrupt an unspent attack; equal-time earned contacts trade. No additional random clash roll, size-based victory or damage immunity is added. The existing 1.25-second stagger immunity prevents repeated interruption loops.
- Field Guide lists each equipped move's weight, range and timed armor. Speed stats, damage stats, Aura numbers, independent cooldowns, free Step and basic-chain limits remain visible and in force.

Run `node --import tsx --test tools/combat-rules.test.ts tools/first-rift.test.ts tools/progression-codex.test.ts` and `VITE_ENABLE_ADMIN=true npm run build`. Regression coverage includes moving-target misses, swept projectile contact, recovery abuse, timed defense, dual elements, AI resource checks, relay projectiles, combo budgets and 30/60/120 FPS equivalence.

This combat release does not implement the discussed expanded-map campaign, 20-species collection, rival evolution ladder, new player video locomotion, cinematics, cloud saves or online PvP. Those remain subsequent beta milestones; individual rival-team/evolution references are still pending. Keep these mechanics independent of rendering so a later authoritative multiplayer server can run the same rules.

## Live battle effects restoration

Detailed Canvas motifs are restored on top of authoritative combat state. They are procedural effects, separate from painted character cels: shaped flame spirals and burning palms for Flarepaw, braided bubbles/water crests and ice-coated paws for Droplet, leafy vines, seed projectiles and thick root eruptions for Sproutodon. The short basic body strike remains intact. Moves sharing a casting cel have separate effect designs.

`drawLiveActionFX` accepts the actor position, declared reach and fixed area aim; it never receives the opponent's current position. Ground growth stays at the originally aimed region even on a miss. `drawLiveProjectile` decorates the actual simulated projectile center; trails are decorative and do not add damage or increase contact radius. `drawLiveImpact` runs only from collision-earned impact records. No old timer-based damage or presentation-only dash is restored. Guard and Step retain their existing rules and detailed effects follow their actual body positions.

Verification adds per-technique visual differentiation, finite geometry across every action phase, fixed ground aim after target movement, projectile mirroring and render-state immutability to the combat regression suite.

## November 29 creator pass

Droplet’s existing visual size stays fixed. `v2/battle-scale.js` records per-species art-direction estimates using Droplet’s approximate three-foot silhouette as the reference. Duskhare is estimated at three and a half feet (about 17% taller), with a fixed normalization for his smaller source art. Other designs are estimated from their taxonomy and silhouette, including compact quadrupeds, upright fighters, broad armored bodies and floating spirits. These are game-art estimates, not new canonical Codex measurements; no evolution height or design is invented. Scale is fixed for each species/form across all poses and facing directions. Source canvases and ground pivots stay unchanged.

Lavyke starts with Flame Rush in native slot one (`lavyke-0`, `tech-0`): Physical Fire, 23 total power, 18 Aura, five-second slot cooldown, 0.95-second authored action, one contact at 0.52, and a faster shoulder-led melee approach. New low all-fours and airborne gallop keys drive its eight individual frames. Live shoulder/leg fire is separate from body art and deals no independent damage. Breath, wing and shard moves remain separate.

Portrait places three rectangular utility buttons below the four techniques: the larger Basic target carries a permanent Hold to charge hint. Guard and Aura Step remain at least comfortable touch size. Landscape keeps the left-side cluster, with a larger Basic circle and enlarged defensive circles.

The creator’s rough future Duskhare-form estimate of about four and a half feet is retained as art direction pending that form’s design; only the current three-and-a-half-foot estimate is implemented.

Nimbli and Uvee both exhaust a three-basic ranged chain into at least five seconds of basic-only recovery. Repeating a chain does not escalate this to ten seconds. Guard, Aura Step and techniques keep their own availability.

## Curses (3.9)

Rayne's Ragrin is a cursed doll. The creator's rule: punching it does very little and it doesn't flinch, but the longer you fight it the weaker you get, and then it transforms and attacks. The code is `v2/curse.js`; the ability is data: `{ curse: true }`.

- In the doll form (stage 1), close-up hits do 40% less and never interrupt it. Hits that don't touch it (long range and ground) do 30% more.
- Each attack that touches it puts one curse on the attacker. One curse is 6% less damage, and five is the most (30%). Combos count once.
- Pin Prick, Puppet Strings and Last Laugh (`curse: 1` on a move) also add a curse.
- Curses wear off one at a time: the first after 6 seconds, then every 3.5. They stay with the Monari that has them, so a Soul Relay leaves them behind.
- Five curses on one Monari wake the doll. It becomes Harlegrin for the rest of the duel (Maligrin from level 40), for free, even below level 20, and is 10% stronger and 20% faster for 8 seconds.
- As an opponent it mostly stands still until it wakes. Skilled opponents try not to touch the player's doll.

## Neutral basics (3.10)

A basic attack is Neutral in damage and looks, unless it is a shot. The element comes with the moves and the charged attack (`v2/data.js`).

## Team support and flight (3.10)

`v2/support.js` holds the moves, `v2/coverage.js` hands them out, and healers get more of them.

- **Charged ground** (Static Ground, Garden Ground and so on): one element hits 25% harder for 15 seconds, for both sides. It stays when a partner is switched.
- **Parting Gift:** the next partner to step in heals 35% HP.
- **Second Dawn:** the user faints, and a fainted partner returns with half its HP. Once a duel for each side.
- **Rally Song:** the whole team, bench included, hits 12% harder for 14 seconds.
- **Take Flight:** everyone with wings can learn it. Five seconds in the air: close-up and ground attacks miss, attacks hit 15% harder, and a close-up attack swoops down and climbs back. Shots still hit, and one that interrupts knocks the flier down.

## Six Orbs of Judgment (3.10)

Luminox floats for up to ten seconds with six orbs (`v2/hover.js`). Each tap fires one beam. A beam does 24% of a Soul Burst, so all six do 144%. Each one can be stepped, guarded or missed on its own, and shots can hit him while he floats. An opponent's orb swells for 0.4 seconds before it fires.

## Growing basics (3.11)

`v2/combos.js` holds three combinations for every body and stage. No hand hits twice in a row unless a real fighter would (a double jab).

| Stage | Hits | Worth of the whole combination | Last hit |
| --- | --- | --- | --- |
| First | 1 to 2, fighters 3 | .92 / 1.00 / 1.08 | Neutral |
| Second | 3 | 1.08 | A 25 to 30% chance of its gift, or +10% Critical |
| Final | 3 to 4 | 1.08 / 1.16 | The same gift, and it carries the Monari's element |

Gifts: Fire burns, Water and Ice slow, Flora poisons, Thunder and Cosmic drain 6 Aura, Light shakes Sync by 5, Dark lowers power, Stone lowers defense, Wind, Steel and Neutral are Critical more often. Practice mode writes each one out under Tap.

## Soul Bursts in three acts (3.11)

`v2/bursts.js`: a rush, blasts of its element, then a grand ending drawn only for Soul Bursts (`v2/fx/bursts.js`). The whole Burst shares one damage budget; more acts do not add damage. A warning circle shows where the ending lands. Umbrelet, Miko, Luminox, Tidelet and Tidelash keep their approved ones.

## Where an effect starts (3.11)

`v2/anchors.js` has the mouth, front and height of every pose (made by `tools/hd-art/anchors/measure.py`; mouths read by hand in `mouths.json`). Breath leaves the mouth and aims at the target, down at a smaller one. Run `measure.py` again after changing a pose. Ground moves leap at once, with no charge pose first. Tidelet's Tide Whip stretches to the target at any distance.

## Fighting in the air (3.12)

`v2/support.js` holds the numbers (`SKY`, `flightHeight`, `leapHeight`).

- A flier attacks from the air: it flies over, hovers just off the ground for a close-up attack with a gust under its feet, and flies back up. It does not land.
- **Skyborne** (bond level 6 ability: Fernix, Boltling, Puffri): starts every duel in the air. Four hits, or 20% of its health, knock it down ("Landed" for 9 seconds). Then it takes off again.
- A run-up attack can jump at a flier for 75% damage. Shots do full damage. Ground attacks miss.
- Opponents facing Luminox's orbs guard, step, shoot back or run up. Every beam is a new threat to them.

## Storms, grabs and growing things (3.12)

- Rain: Water +25% and Thunder +15%.
- New move shapes in `v2/line-kit.js`: `grab` (coil, squeeze, throw), `smash` (leap, both fists), `spikes` (rock spikes run along the ground), `gale` (wing gusts).
- A move with `grand` plays a Soul Burst ending at a smaller size (typhoon, tsunami, thunderhead, vines, petals).
- Voltrikane's fireballs are drawn in code under his feet and roll (`v2/wheels.js`; measure with `tools/hd-art/wheels/measure.py`).

## Moves that need a grown body (3.13)

A technique with `needs: 2` or `needs: 3` can sit in a slot from the start, but only works in that stage or higher (`needsStage` in `v2/stages.js`). The button and the move show "Stage 2". It is never learned before the level that opens the stage, never a starting move, and an opponent only brings it if it starts in that stage. Such moves are about a fifth stronger for their price, because a higher stage gets Aura back slowly. Tidelash: Twin Tide Blades, Tide Whip, Seven Seas Cut. Arachnixor: Take Flight, Ashwing Gale, Skyfall Talon, Cinder Cyclone.

## Blinded (3.13)

`v2/blind.js`. **Dazzled** lasts 5 seconds, **Blinded** 2.5 (3.14; it was 4 and 1.8). Light Special attacks dazzle 15% of the time. Dazzle Field blinds 30% and dazzles 45%, a Light Soul Burst 35% and 35%. Eyes are safe for 6 seconds afterwards. In sunlight every one of these chances is 10 points higher and it lasts 1 second longer (`SUNLIT`).

- A player sees a hazy or nearly white arena. Buttons, health bars and names stay sharp. It fades in and out once and never flickers.
- An opponent notices attacks less often and later.
- A blinded attacker aims beside the target (16% or 50% of attacks), so the attack really goes past. Anything that touches still counts.

## Uvee (3.13)

He learns twelve moves nobody else has, in nine elements, with two heals and a timed counter (Gravity Snap). In Astral Bloom he either hits 15% harder (Cosmic Resonance) or pays no Aura for moves (Boundless Sky, level 12). To pay for it his body is weaker: 70 HP, 26 Defense, 46 Sp. Defense.

## Stats before a practice duel (3.13)

`levelStats` in `v2/practice-view.js` shows every stat now and at level 100, for each stage. Every stat grows with the level, see FIRST_RIFT_PROGRESSION.md.

## Conditions and their chances on screen (3.14)

`v2/gives.js` is the one place that says what a move can leave behind: which condition, how likely, how long, and what it means. The duel, the chips on every move, the move sheet, the practice list and the "What conditions do" guide all read it. Give a move its own flash with `flash: [blind, dazzle]`.

## Staging of grown bodies (3.14)

Lessons are looked up as `line-lesson` (`tidelet-twin-tide-blades`). `STAGE_TRACKS` and `mix()` use that key for every move, so a grown body plays the staging written for it. Flarepaw strikes with one paw at a time (`reach` for the head, `dip` under the guard). Tidelash never kicks: b2 is replaced everywhere.

## Beams and the shield stones (3.14)

A beam is drawn from its orb to the aimed spot (`rayTip` in `v2/orbs.js`), never from the body to the moving shot. A boost with `stones: true` keeps six stones circling until it runs out.

## No two moves look the same (3.15)

The creator's rule: moves with different names have different animations. `v2/fx/looks.js` gives each shot, breath, wave, ground attack, blessing and ward its pattern; `v2/fx/patterns.js` draws the patterns, and has whole drawings for moves whose name promises something of its own (Magnet Field, World Breaker, Whirlpool, Fault Field and others). `another()`, `TWIST` and `GATHER` in `v2/choreo.js` keep the body different too. `tools/move-looks.test.ts` fails when two moves match, so a new move needs its line in `looks.js`.

## Stats out of 200 (3.15)

Players see seven stats, each out of 200, 1400 in total (`rated()` in `v2/rpg-views.js`). The duel keeps its own numbers. Each stat's ceiling is the last number in `STATS`; `tools/stat-caps.test.ts` checks that nobody goes past it. The best total today is 1001.

## A move launches when its button is pressed (3.16)

The creator's rule: no charging or thinking pose between the tap and the attack. `COMBAT.launch` in `v2/combat-rules.js` holds the seconds until a move leaves the body (shots .12, supports .20, strikes on the spot .16, the first step of a run .06, ground attacks erupt after .40 while the body hits at once and a streak races along the floor). `launchRate()` runs the action's clock at that pace whatever its drawings were timed for, and the time saved goes into the follow-through, so nobody attacks more often than before. `actionPose()` shows the attack pose from the first moment; only a jump or spin that is part of the move comes first. Holding Basic to charge is a choice and stays. `tools/launch.test.ts` checks every move.

Opponents still show their warning before they act, so the player can react.

## The opponent's Aura and Soul Burst (3.16)

Both are under its health. Aura turns red when it can't pay for any of its moves, and the Soul Burst bar glows and says "Burst ready" when it is full.

## Attacks flow into each other (3.17)

The creator's idea: a duel is not turn-based. `v2/flow.js` says when something can come out of an action, for both sides.

- **After**: once a shot has left, a heal has worked or the last hit has landed (plus a tenth of a second), any other move, Guard or Step can follow. The new move starts from wherever the body is.
- **Run**: a run-up can turn into another move, a Guard or a Step at any point before it arrives. Half of the run's Aura comes back and that move rests at most 1.5 seconds.
- Plain attacks still wait for each other, and nothing comes out of a Soul Burst.
- Whoever missed or hit a guard can press on with a move, but not hide behind a Guard or a Step.
- Each link of a chain hits for 85% of the one before it, never under 55%.
- A tap that comes too early waits up to .45 seconds for its turn, and its button glows.
- Opponents do it too (`flow()` in `v2/brain.js`): beginners almost never, Pillars often, most of all right after the player has spent a Step.

Aura and each move's cooldown are the limits. `tools/flow.test.ts` covers all of this.

## Stages open at the same level for everyone (3.17)

Level 20 for the second stage, 40 for the third, Pillars and bosses included. `storyFight()` caps the stage by level, and `tools/story.test.ts` checks every story fight.

## Who fights with what (3.18)

Lavyke and Flareodon are Special attackers now (the creator's call: the fire does the work, not the claws). Their totals are unchanged; Attack and Special Attack changed places, and their moves count as Special. The roster: 19 Physical, 25 Special, 17 Balanced. A partner's page says which one it is.

## Projectiles are Special (3.19)

The creator's rule: whatever flies at the opponent hits with Special Attack, whoever throws it. Droplet's Aqua Bullet is the one exception and stays Physical. `tools/shots-special.test.ts` checks every move.

## Real heights and fainted partners in the world (3.19)

`feet` in `v2/battle-scale.js` decides a Monari's height both in a duel and on the map (`fieldHeight()`), beside a player of about 5'3". Bigger partners keep more distance (`room()` in `v2/field.js`). Voltigra is 4.7 feet.

A fainted partner never leads and never walks along. `restFainted()` in `v2/campaign.js` moves it to the bottom of the team, and the next one awake takes the lead. It runs after every duel, after team changes and healing items, and when a save is opened.

## The duel cards (3.20)

Inside the health bar: Sync on the left, HP on the right, for both sides, upright and sideways. The opponent's Aura shows what is left out of its maximum; its Soul Burst has a bar and no number. Conditions and boosts have a line of their own (sideways they hang under the card). Experience is purple everywhere.

Don't put `filter` or `opacity` on boxes inside scrolling lists: iPhones can leave them blank until they are touched. Dim with colours instead.

## The step (3.43)

A step takes .34 seconds from the ground to the ground and slips every hit between .05 and .29. The next one can start the moment the feet are down, also when the button was tapped in the air, so a combo can be dodged hit by hit. After three in a row (`COMBAT.stepLimit`) it needs 1.3 seconds of breath; .8 seconds without a step brings all three back. The button counts them, like Basic does. Opponents follow the same rule.
- **Quick shots (3.52).** The one small shot of every element costs 12 Aura and comes in threes: after the third, every quick shot of that Monari rests for 5 seconds. Two seconds without one starts the count again (`COMBAT.quick`). The button shows how many are left. Check changes with `tools/quick-sim.ts`.
