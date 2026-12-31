# First Rift — level, bond and live Sync

Implemented November 28, 2026. This is the current `v2/` contract. The broader
`MONARIUM_GAME_MECHANICS.md` describes the full game; its Soul Rank, Momentum,
True Soul Bond and Ascension milestones are not yet enabled in First Rift.
The approved chapter retains its accessible Soul Burst for playtesting.

## Three independent values

| Value | Meaning | Storage and growth |
| --- | --- | --- |
| Monari level, 1–100 | Combat experience and strength | Per owned partner. Battles grant XP. Adds HP and damage. |
| Bond, 1–10 | Relationship with this Bonder | Separate Bond XP. Does not drop after losses or time away. |
| Live Sync, 0–100 | Current coordination in this fight | Starts from bond; changes through actions. Not permanent XP. |
| Soul charge, 0–100 | Existing Burst resource | Bottom meter; spent on Burst. Separate from live Sync. |

Both battle status cards show level, bond and live Sync. Wild creatures display
**Unbonded**, using a baseline instinct value internally. The Partners menu shows
both XP tracks. Results show each participating partner's rewards.

A captured level-50 creature remains level 50 and starts at Bond 1. Capturing does
not copy an opponent's relationship. The current chapter supports one owned
partner per species; records include instance IDs so duplicate captures can later
have separate relationships. Duplicate capture/trading is not implemented.

Existing saves keep their chapter, location and team. Their starter starts at
level 7/Bond 3; additional partners get level 7/Bond 1 if no progression exists.
Existing saved progression takes precedence. Renzo starts with Bond 6; his level
tracks the selected partner from 7 through 12. Shrine wild level is 6.

## Combat rules

- Starting Sync by Bond 1–10: 70, 74, 77, 80, 83, 86, 89, 92, 96, 100.
- Sync tiers: Locked in ≥80; Steady ≥50; Shaken ≥25; Broken <25.
- Hits restore 4 Sync. Actual guards and dodges restore 5. Ordinary hits disrupt
  the target by 2; heavy/Burst hits by 5; criticals by 9. A miss costs 5.
- Higher bond reduces disruption by 4.5% per bond level above 1, and recovers
  toward starting Sync at `0.3 + bond × 0.12` points/second while active.
- Accuracy = move accuracy + `0.006 × (bond−3)` + `0.0012 × (Sync−77)`
  − `0.001 × max(0, opposing Sync−own Sync)`, bounded to 72–98%.
- Basic attacks use 96% base accuracy; most techniques use 92%. Two consecutive
  accuracy misses guarantee the next contact. An explicit dodge still evades.
- Critical chance = 4% + 1% per bond above 1 + 6% while Locked in, capped at 20%
  including ability bonuses. Critical damage is ×1.4. Guards cannot be critted.
- Earned counters and a fully charged Burst skip the accuracy roll. Guard and
  Aura Step remain reliable responses; low bond never randomly disables them.
- Bond reduces technique cooldowns by up to 10.8%. It does **not** shorten the
  approved visible attack animation.
- Species Speed also adjusts technique and Aura Step cooldowns by up to ±12%,
  without accelerating the visible cels.
- Damage uses physical attack/defense or special attack/special defense according
  to the move. The matchup factor is `sqrt(attack/defense)`, bounded to 0.8–1.2.
  Strength scales by `1 + (level−7) × 0.022`; connection scales by
  `0.88 + bond × 0.02 + Sync × 0.001`. HP gains 3 per level above 7.
- **Every stat grows (3.24).** Defense, Sp. Defense, Speed and Aura used to be at their
  final value from level 1. They now start at 40%, 40%, 55% and 70% of it and reach it at level
  100, quickly at first (`YOUNG`, `shareAt` in `v2/progression.js`). Speed and the Aura tank
  are used as they are; how fast Aura refills stays the Monari's own. For Defense a duel
  compares levels: damage is multiplied by √(attacker's share ÷ defender's share)
  (`levelGap`), which is 1 between equal levels.
- **Rarity (3.25, `v2/rarity.js`).** Common 775, Rare 810, Super Rare 850, Ultra Rare 950,
  Legendary 1000: all stats together, fully grown at level 100, exact for every line. A Monari
  keeps its own spread; `balanced` only gives it more or less of it, and never touches HP or Aura, so an everyday
  Monari can have a deeper tank than a legend. At
  equal skill a Super Rare still beats a Legendary about one time in three, a Common a Super Rare
  two in five. Common ones gain 30% more experience, Rare ones 15%. The rarities are those of the
  design sheets (Ancient and Mythic became Ultra Rare); the creator changes them in the Studio,
  Database → Rarity, saved in `game_monari_rarity`. The game reads them when it opens, and two
  players can only duel with the same set (`rarityMark`).
- Existing tutorial enemy damage adjustment and guard chip rules remain.

For the user's example, equal base stats and neutral type interactions at level
35/Bond 10 can defeat level 50/Bond 2. A 500-seed simulation verifies this is a
viable but non-guaranteed outcome. This is an initial balance model, not a claim
that level 35 always wins or a substitute for player testing.

## XP and learning

A win grants 55 level XP, scaled by the opponent/partner level ratio (0.5–1.5).
A loss grants 18 before that scaling. Next-level cost is `60 + 20 × level`.
Bond grants 24 XP for a win or 10 for a loss, plus up to 16 for actual combat
participation. Bench-only partners receive nothing; practice changes neither
permanent track. Rewards apply once on battle completion.

Bond costs for each next level are 100, 200, 350, 550, 800, 1100, 1500, 2000, 2700.
A fresh Bond 1 partner needs 9,300 Bond XP to reach 10. No inactivity penalty or
real-time grind. Future quests/care/training can add alternative Bond XP sources.

The four equipped chapter techniques unlock at levels 1, 3, 5 and 7. Existing
level-7 starters keep all four. Shared later moves are documented in the Field
guide but need future loadout/animation integration before they become selectable.

## Shared abilities

The catalog has eight reusable passives and 25 shared techniques. Compatibility
requires element **and** anatomy; OR choices are explicit within an anatomy group.
A Flora creature does not automatically get vines; a Fire creature without a mouth
does not learn Flame Vortex. Rarity does not grant extra abilities or inflate stats.

- Flarepaw: Flow State, 8% shorter technique cooldowns; Fire physical/special
  hybrid, with burning open-palm combinations and a mouth-origin flame spiral.
- Droplet: Steady Heart, 15% less incoming Sync disruption; physical Water bruiser.
- Sproutodon: Rooted Resolve, 20% less guard chip; Chitin/Flora guardian.

One passive is active at a time. Shared choices in intake are alternatives, not
stacked abilities. No hidden abilities are assigned. Preserve existing authored
special mechanics, but require explicit anatomy/lore justification for a new
exclusive ability. Soul Burst presentation does not automatically make a move
species-exclusive.

## Verification

`npm run test:rift` covers movement, approved animation timing and frame integrity.
`npm run test:progression` covers save migration, independent XP, bounded accuracy,
miss recovery, guard/dodge, per-partner Sync, the 35/50 matchup, compatibility,
folder idempotency and the asset gate. Build with `VITE_ENABLE_ADMIN=true npm run build`.
