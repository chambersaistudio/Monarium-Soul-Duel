# Monarium Slack reporting ledger

Required channel: **#monarium-game**, ID `C0CMEQRLUJX`. The standing rule is in root `AGENTS.md`.

## Posted

- Nov 29 release catch-up through v2.6, baseline verification and current-work status: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1795972029378829
- Nov 29 v2.7 implementation / verification progress, explicitly not yet deployed: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1795972980787059

## Unsent

- Nov 29: reference-guided multi-frame editing, search/portrait Monari selectors, practice controls and ordered rematch choices implemented in PR #39 (`codex/frame-batch-practice-controls` → `codex/five-monari-animation-pass`). 81 existing/new regression tests and four batch recovery tests passed; frontend/server builds passed. Reference-image API commit `cc9af6fcac81580b73e97537c7bf8efd51815eaa` is deploying on the service branch. Frontend preview verification is pending. No paid images were generated for verification. This entry is unsent because this task does not authorize external Slack messages under the session’s messaging rules.

Read the live channel before sending a catch-up; do not duplicate another agent’s report.

- Nov 29 active implementation: Uvee’s exhausted three-basic chain now has a minimum five-second basic-only recovery, Duskhare and the roster use a fixed species scale guide relative to unchanged Droplet, utility controls are larger in both orientations, and Lavyke has a genuine four-legged Flame Rush using two newly generated key poses. Move animation lab implementation covers individual-frame generation, continuity references, loop/live-effect preview, saved takes, cross-move pairing, and undoable draft approval. Tests and builds are in verification; no release is claimed yet. This update is unsent under this session’s external messaging rules.

- Nov 29 follow-up verified for PR #41: lowered the shared battle floor in portrait and landscape while preserving larger controls and existing body scale; Nimbli now has three basics and the same minimum five-second exhaustion recovery as Uvee. Escalating fatigue is not enabled. All 141 tests and the frontend build pass. The READY candidate was browser-checked at 390×844 and 844×390: grounded Droplet, low-hover Nimbli, retained larger controls, and a visible 5.0-second basic lock with Guard available. The actual animation lab route also loads. Merge deployment verification follows before delivery. This update remains unsent under the session external messaging rules.

- Nov 29: follow-up floor correction moves the shared actor/shadow/effect line down to the central Aura controls in both orientations. Outer utility targets no longer force the floor upward; the separate actor-scale area is unchanged. Release verification is in progress. Report remains unsent under this session's external messaging rules.

- Dec 1 active pass: reviewed Magi masters for nine Monari, creator Uvee Astral casting, and Amari/Field Bonder side walks are wired into the preview build. Flarepaw uses the creator remix. Aqua Bullet is Water / Physical with physical stat scaling, and technique cards expose element/category. Animation lab prompts now enforce fierce, intentional combat. 74 targeted regressions and the build passed; responsive preview verification is pending. Conservative Magi spend is $9.92 including the creator remix. New-design Umbrelet combat awaits additional budget; sword concepts and Uvee cinematic remain review-only. This report is unsent under the session's external messaging rules.

- Dec 1 sword correction: approved tentacles preserved; MAGI sword expressions and polished Seedance sword choreography superseded. Seedance savage Miko 1041 completed in Director OS Monarium; Umbrelet 1040 cancellation requested after creator reiterated 480p-first / approved-only 1080p upscaling. Cancellation/refund unresolved. 480p Seedance draft staged at $0.40, not submitted. Animation prompt direction and production ledger updated; nine targeted tests and build passed. Sword clips are review candidates, not installed/deployed. This entry remains unsent under session external messaging rules.

- Dec 1 completed main-game release: approved hearted actions and savage swords added as optional techniques while retaining current default moves, Flarepaw and walk cycles. Droplet/Miko opening trims, code water VFX, 12 element icons, current dual types and Fire-only first-stage Lavyke are live. Gameplay commit `2f5b645`, Vercel production READY, Railway SUCCESS. Frontend/server builds pass; 111 core checks, 20 editor checks and 36 variant follow-up checks pass (overlapping sets). Live browser verified all eleven actions, portrait/landscape battles, dual-type HUDs and mobile story entry. Game: https://monarium-soul-duel.vercel.app/ · attack review: https://monarium-soul-duel.vercel.app/tools/qa/approved-moves.html . This update is retained unsent under the session’s external messaging rules.

- Umbrelet redesign for Soul Duel uses the creator's unarmed IMG_2258 reference. The approved claw/tentacle and sword takes remain the source for the attacks. Six Tentacles and Eclipse Coil have separate animations and effects. Eclipse Coil spends Aura and reduces blocked Special damage. Release and visual verification are tracked with the game change. This entry is unsent.

- Dec 4 Umbrelet animation pass and move pool, PR #42 on `claude/umbrelet-animation-pass` (preview build, not production). New per-species move rigs in `v2/fx/` draw claws, tentacles and the blade in code over the approved body cels; see `MOVE_RIGS.md`. Umbrelet gains three-talon claw trails and scars on all claw attacks, the new Umbral Grasp (Lv. 9, first-proposal numbers) and a rebuilt Dark Blade with unchanged balance. Six Tentacles and Eclipse Coil keep their approved cels. New `/admin/moves` lists all 278 moves with element, category, type and learner filters. 134 of 141 checks pass; the same 7 fail on the base branch in the agent environment. Frontend build passes. Vercel preview `dpl_8NQGuxNwnapV6nAu8hLZgskgL4QQ` is READY but the preview URL was not browser-checked. Railway API not redeployed, so the frame editor cannot save the two new clips yet. No paid generation. This entry, and the Nov 29 – Dec 2 catch-up above it, are unsent: the session's permission check declined the Slack post.

- Dec 4 follow-up on PR #42 after creator review: Dark Blade redrawn slim from the approved sprite; cleaned copies of the approved Umbrelet claw and tentacle cels remove the key fringe and see-through pinholes and match the idle body tone (masters untouched); Umbral Grasp fans three tentacles per side. 134 of 141 checks pass with the same 7 environment failures; frontend build passes. Preview build only. Unsent: Slack posting is declined in this session.

- Dec 4 second follow-up on PR #42, by creator direction: Dark Blade plays the approved Seedance sword take (1040) again as a placeholder, and the code-drawn blade is withdrawn. Six Tentacles and Eclipse Coil now use rig-drawn tentacles over claw poses because the video tentacle cels have see-through keying patches; those cels stay in the repository, unplayed. `MOVE_RIGS.md` records the video-to-sprite workflow and keying guidance. 134 of 141 checks pass with the same 7 environment failures; frontend build passes. Preview build only. Unsent: Slack posting is declined in this session.

- Dec 4 blast timing fix on PR #42: projectile casts now show their launch pose exactly when the shot leaves (`v2/release-sync.js`). Affects Umbrelet, Miko, Droplet, Sproutodon, Voltkit, Pangnor, Pufflet and Duskhare's Shadow Pulse. Shot times and balance are unchanged. Miko's mis-anchored launch cel is re-anchored. 138 of 145 checks pass with the same 7 environment failures; frontend build passes. Unsent: Slack posting is declined in this session.

- Dec 4 release catch-up: PR #42 merged as `cc2b4ed` after creator approval and is live in production (Umbrelet move rigs, blast-release timing fix, `/admin/moves` move pool). Unsent.

- Dec 26 roster animation pass on `claude/roster-animation-pass` (preview only, not merged, awaiting creator approval). 288 new battle poses (16 each for 18 Monari, drawn with Nano Banana 3) and a choreography engine give every basic, charged attack, technique and Soul Burst its own body movement; blast and contact effects are shared across the roster by element and body part. Physical / special / balanced archetypes: Miko is now all punches and kicks. New matchup screen with a one-tap Fight button and Next opponent. See `BATTLE_POSES.md`. 148 regressions pass; the same 7 environment/import failures as before this work remain. Production build and full duels verified at 390×844 and 844×390. Unsent.

- Dec 26 second pass on PR #43 after the creator played the preview (preview only, awaiting approval). Moves now have real delivery types (run-up, counter, mid-range, long range, ground strike) with icons and shadow demos in the move lists; counters are timed against a run-up for 1.35x damage. New art: Umbrelet's full battle set with the Dark Blade, Miko's Light Sword, Astral Bloom's own sixteen poses, Sproutodon's run and friendly faces, extra poses for Droplet and Miko, and a new walk and run for the player Bonder. Umbrelet's six tentacles are the Umbra Tails: Umbra Barrage, Umbra Throw (close grab and throw) and Umbra Cocoon (block). Basics are Neutral natural attacks. Damage is paced at x.78, about 11 s per duel in simulation with every Monari at 48-52%. New `/admin/animator`. Unsent.

- Dec 26 cinematics on `claude/cinematics-test` (separate preview, stacked on PR #43, not merged, awaiting creator approval). The first meeting with Erix and Uvee is a voiced scene with lip-sync, expressions, a reply to choose, a microphone switch and Skip, and leads into the battle. Six Soul Bursts (Flarepaw, Droplet, Sproutodon, Miko, Uvee, Umbrelet) open with a short movie drawn in code from key frames. Erix's lines now have him working alone. Start menu switches for story voices and Soul Burst movies; `Watch scenes` on the title screen plays them all. See `CINEMATICS.md`. Voices are placeholders. 157 checks pass; the same 7 fail as before. Production build played from the overworld into the battle at 390×844 and 844×390. Unsent.

- Dec 26 release catch-up: PR #43 merged as `1b6d2dd` after creator approval ("happy with current gameplay and animation") and deployed to production: move ranges, sixteen battle poses per Monari, Umbra Tails, new player walk. Unsent: Slack posting is declined in this session.

- Dec 27 growth systems on `claude/growth-systems` (preview only, stacked on the cutscene branch, awaiting creator approval). Move lists now run to level 50 with 60 new mastery moves, a teach-a-move prompt and a full move list screen. 38 new abilities: three per Monari, one active, unlocked at level 12 and Bond 6. Ascension and Soul Anchor per the Bible, with six new battle forms drawn from the creator's evolution sheets: Mirox, Volkrax, Volkarax, Galefang, Tempestik, Noxvane. Rain and sunlight. XP and opponents scale to level 50 and beyond. New `/admin/database` and generated `docs/database`. Amari's voice removed until the creator picks one. 169 checks pass with the same 7 environment failures; frontend build passes. Played in a phone-size browser in both orientations, not on a real phone. Unsent.
- Dec 27 Noxvane redesign on `claude/growth-systems` (preview only). The creator redesigned Duskhare's second stage: two brow horns, a fur mantle that opens into a purple-lined cloak, big purple claws. All 16 battle poses, the portrait and the reference are redrawn from it; moves, numbers and level (20) are unchanged. Unsent.
- Dec 27 Amari voice on `claude/growth-systems` (preview only). The creator picked "Amari Chill B"; his Soul Burst call with Umbrelet is spoken again. Unsent.

## Dec 27, 2026 · Umbrelet's filmed ultimate (Unsent)
Preview only. Umbrelet's Soul Burst now plays a filmed 1080p clip seen from the opponent's side, after the eyes and the split screen. If a phone will not play video, the drawn movie plays as before.

## Dec 29, 2026 · Maps, story mode and specials (Unsent)
Preview only, PR #44, awaiting creator approval. Every field map is rebuilt in code with moving water, swaying trees, grass that parts and collision taken from the objects themselves. Story mode is playable from start to finish in eight chapters with the five Pillars. Every Monari and grown stage has a code-drawn special. The Monari list shows stats, abilities and moves with levels and locks. Back arrow and X on every menu. Umbrelet's filmed special is unchanged and has Amari's new voice. Eight characters use stand-in art until the creator sends designs.

## Dec 29, 2026 · Real character art, save slots, Dwayne and Wispiki (Unsent)
Preview only, PR #44, version 3.1, awaiting creator approval. The story cast is redrawn from the creator's own designs, solo and in WebP, and Darcel is now Marcel. New faces on the maps: Amir, Damon, Blackhawk, Kai, Caleb, Kit Soren (Vaela's little brother) and Riven. All battle poses are recut sharper (768 px) with one shared black outline, and the Monari list shows full-body art. Four save slots on the start screen: continue, load, new game, copy and delete; an existing save becomes slot 1. Dwayne "Wayne" Holloway, the Silent Inferno, joins with Wispiki, Vexmaki and Malakuro and their Soul Burst, Playful Illusion.

## Dec 29, 2026 · Medium range in landscape, rotation fix, names (Unsent)
Preview only, PR #44. In landscape both fighters stand further back and the ground between them is real: run-ups and blasts take longer to cross it (`v2/arena-space.js`). Turning an iPhone no longer leaves the page pushed up or fighters floating. Dwayne is now Dwayne Holloway, Vaela's brother is Kit Soren, and the boy in black is Riven, partner of Nebul.

## Dec 29, 2026 · Five new lines, rename and evolution editor (Unsent)
Preview only, PR #44, version 3.2, awaiting creator approval. Redrawn from the creator's "Monari" folder with vivid colour and the shared black outline, each with 16 battle poses, moves, abilities and a Soul Burst: Shadynt → Shadrift → Shadereave (Aether Fen), Voltigra (Sunpetal Meadow), Fire Vivix (Cinder Ridge), and two Mythic ones that only appear once the story is finished: Light Vivix and Glacia. Working names, the creator will rename: Shadrift, Shadereave, Voltigra. `/admin/database` can now rename any Monari or stage (typed or suggested), mark a stage approved, needs work or placeholder, and draw a stage with a chosen image model and a default prompt. Names and reviews work on one device now; publishing them and drawing need the server update (migrations 009 and 010) that goes out with production. Fixed: moves of the newer lines all used the same four stock effects; each now plays its own.

## Dec 29, 2026 · Amir and Amari (Unsent)
Preview only, PR #44. The creator decided how Amir and Amari are connected, and it is now in the story: one new scene in chapter 4 and a longer last scene. Saves from before continue at the right place.

## Dec 29, 2026 · Version 3.3: elements, practice moves, Aura reserves (Unsent)
Live on production at the creator's word ("you can push to main"). New effects for every element, one ground strike each instead of the shared bubbles, and Cryo Prison really freezes the target. Charged attacks and moves strike on arrival and only stop for something heavy; Soul Bursts can't be stopped. Practice duels: four move slots with every move open to swap, before or during the fight. Aura is a stat. Fire Vivix is now Dark Vivix (Dark, new moves and Soul Burst; `vivix-dark`), and the old ID is free for the real Fire Vivix. Every dual type starts with both elements. Prismaris is Aether / Stone and Gemora Stone / Aether, with crystal effects. Fernix has gusts. Open with the creator: a name for the crystal group, whether Aether gets a clearer name, Sproutodon's evolution line, and a picture of Voltigra's first stage.

## Dec 29, 2026 · Version 3.4: closer overworld, sharper art, Cosmic (Unsent)
Live on production. The Aether type is now called Cosmic everywhere (`cosmic`, `library-cosmic-*`); old saves move over by themselves (campaign `ids` 3), the server has migration 011, and "Aether" stays as the word for the energy itself and in Aether Fen. The overworld camera is much closer and looks a little ahead of the walker, maps are painted sharper, and people have the black outline. New overworld screen from the creator's reference: partner card, round map, Items, Monarium and Menu buttons. A phone in Low Power Mode no longer drops to half resolution. Every battle pose has a bolder true-black outline (`LINE` in `tools/hd-art/battle-poses/cut.py`). Dialogue, choices and the naming box are small, and stay clear of the camera cut-out. Flarepaw, Droplet and Sproutodon have new Sunburst pictures. The creator is designing Sproutodon's stages himself (no wings).

## Dec 29, 2026 · Version 3.5: new menus, new writing, fewer lessons (posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798602627566509)
All story, NPC, Monari, ability and move text rewritten in plain natural language. Every menu, duel and dialogue screen redesigned with one symbol and colour system. Field cut to Interact, Run and Menu. Region map and battle records added; all Monari info now lives in the Codex. One new move every five levels, and a move already in a slot unlocks there. Player keeps one size standing, walking and running. Droplet has his own outline back and stands level with Sproutodon. Thinner outlines in the field. Umbrelet's Neutral moves are plain white. Official name: Crystal Beast. Fixed: Watch scenes on the title screen did not open.

## Dec 30, 2026 · Version 3.6: voices, walk-ins, wider move lists

Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798612307753029

- The terrace scene: the player speaks each chosen reply aloud, with a new close-up that talks and blinks; two new replies from Erix, one more choice, and the partner joins the last shot
- Voices and effects no longer go silent on an iPhone after a call, a locked screen or with the ring switch off, and the music steps aside for scenes
- Everyone who speaks is on screen first: 13 characters got a twelve-frame side walk (Cade runs), and people walk off when a scene is over
- Every Monari learns three or four moves of other elements that fit its body (29 lists), including Burrow Break, a real dig under the arena
- A grown Monari is never drawn as its earlier stage while its sheets load; the health bar refills the moment Dr. Ellis heals the team; "Bond level"; the evolution card shows what evolving in the duel and starting evolved each cost

## Dec 30, 2026 · Version 3.7: the main characters' own Monari, evolutions, items, Tamara, the battle log

Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798642094399659 (includes 3.7.1, the versus screen fix).

## Dec 30, 2026 · Version 3.8: real Pillar teams, official starter art, strategic fights, Codex by element

Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798650248878409

## Dec 30, 2026 · Version 3.9: Rayne and her cursed doll

Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798652254715049

## Dec 30, 2026 · Version 3.10: one stroke, floating orbs, lava webs, support moves and flight

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.11: fuller basics, real Soul Bursts, effects from the right place

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.12: storms, fighting in the air, precise palms, opponents that answer Luminox

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.13: blinding light, moves for grown stages, Uvee's own kit, stats with a level slider

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.14: chances on every move, water blades, one paw at a time, straight beams (includes 3.13.2, Soul Burst movies showing again)

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.14.1: Flarepaw redrawn from his approved picture

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.15: every move has its own animation, stats out of 200

Posted in #monarium-game right after the release (together with 3.14.1).

## Dec 30, 2026 · Version 3.16: attacks launch on the tap, and you can read the opponent

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.17: attacks flow into each other, and Pillars follow the stage rules

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.18: turn from partner to partner, two new Special attackers

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.19: projectiles are Special, real heights, fainted partners rest

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.20: health cards and symbols

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.20.1: portraits in the menus paint at once on iPhones

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.20.2: people stay where they belong

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.21: Inferlore and Arachnixor redrawn

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.22: guard has its own strength, Sync drives Aura, accounts on

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.22.1: sign-ups work

Posted in #monarium-game right after the release.

## Dec 30, 2026 · Version 3.22.2: the sign-in screen holds its place

Posted in #monarium-game right after the release.

## Dec 31, 2026 · Version 3.23: online duels with friends, guard bar over the head

Posted in #monarium-game right after the release.

## Dec 31, 2026 · Version 3.23.1: no more getting stuck after learning a move

Posted in #monarium-game right after the release.

## Dec 31, 2026 · Version 3.23.2: guard follows the button, equal starters

Posted in #monarium-game right after the release.

## Dec 31, 2026 · Version 3.24: every stat grows with the level

Posted in #monarium-game right after the release.

## Dec 31, 2026 · Version 3.25: the rarity ladder

Posted in #monarium-game right after the release.

## Dec 31, 2026 · Version 3.25.1: filter the Codex by rarity

Posted in #monarium-game right after the release.

- Dec 31 version 3.26: the first batch of everyday Monari. 21 new lines, 49 stages (10 Common and 11 Rare lines on their sheets), made from the creator's 11 approved sheets and 10 picks from his Drive pictures. Each has 16 battle poses, a Codex picture, seven moves of its own, three abilities, combos, a Soul Burst and a place in the wild. 82 lines and 173 Codex entries now. 353 checks pass (4 known picture-library failures on this machine).

## Dec 31, 2026 · Version 3.27: teams, status moves, last lessons and awakenings

Posted in #monarium-game right after the release. 202 Codex entries. New lines: Lumikid, Fernling, Breezfur, Rhinkit, Splashit, Arclaw, Joltling, Lunaire, Cindralis, Nebul; Voltabby (Voltigra is its second stage) and Gravlet (Gravarok is its third); Sparkit, Uvee and Monarum got their missing stages. Umbrevane, Umbralord, Ferrimantis and Velmere redrawn. Conditions: see CONDITIONS.md.

## Dec 31, 2026 · Version 3.28: Ignirith, titles and ranks

Posted in #monarium-game right after the release. Ignirith joins Cade (203 Codex entries). Lunaire is Wind and Light, and Blackhawk's whole team flies. `v2/standing.js` holds every title and the ladder: Rookie, Field Bonder, Ranger, Vanguard, Warden, Pillar. Contractors, freelancers and the unregistered stand outside it.

## Dec 31, 2026 · Version 3.29: redraws, Destroyer Thunder, the axe and the giant

Thirteen Monari redrawn in the official Clean Cel Anime style, Arclaw's Destroyer Thunder and purple Soul Burst, Thundrax's tail axe, Lunaire at third-evolution size with Black Hurricane, Obsidian Dive and a reworked Predator Current. 364 of 368 checks pass; the four known crisp art checks remain.

## Dec 31, 2026 · Versions 3.30 and 3.31: black flames, Sea of Lava, wild rarity and the hidden places

Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798773514254019. The rarer a Monari, the harder it is to meet; Ultra Rares live only in five hidden places behind riddles (`MAPS.md`). New moves for Lavyke, InferX, Ignirith, Nebul and Lunaire, dark blade sheets for Umbrevane and Umbralord, four redraws, standing health cards for giants. 3.31.1 gives Hollow Root and Skyrise Garden an Ultra Rare under the rarities chosen in the Studio.

- Dec 31 version 3.31.2: wide-screen layout on iPhone no longer stretches the buttons, Phoenix Rush lets the dragon's head show, the side health bar reads left to right.

- Jan 1 version 3.32 (creator's list with 8 pictures): InferX, InferX Reaper and Hell Sovereign redrawn through Sunburst (16 poses each); new drawings for Nebul's shadows, Mu and Mueclis's finger, Lavyke's line jumping into Sea of Lava, Inferlore with folded arms, and an open-mouth breathing pose for Coralyth, Lunepir, Seraphox, Pyrotorch, Inferlore and the InferX line. Art spend about $2.40. Moves: Phoenix Rush is one smooth point, Hell's Mouth is smaller, Crescent Beam is three zaps from one finger, Come Here is one continuous drag with a short window, Heavy Moon and Gravity Well no longer move the target, Weight of the Moon slows much more and any hit stops whoever is under it, Four of Me sends four real shadows, Blackout is now lights out for the opponent (no damage, 2.8 s, a guard keeps it out), Soaking Mist is mist, Umbrelet's line gets Dark Blade Barrage at level 58, Thousand Talons is claws only, Flarepaw's line breathes fire on hold, and the stray spark at the foot is gone. Battle cards show name, element and level instead of bond; a giant opponent has the standing card too. Practice can start against stage 2 or 3. Drakolt's line is pure Thunder. Joltling and Lunaire are Ultra Rare. 375 of 379 checks pass; the same 4 environment failures as before.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798787450961879

- Jan 1 version 3.33: Hell's Mouth (and every other black breath) is one river of fire (`v2/fx/hellfire.js`). Furnace Breath lost its small side flames, and breathing poses hold until the fire arrives. Nebul floats a little. Four of Me: Nebul points with one arm the whole time, and each shadow can be swatted with a well-timed Basic (`v2/swat.js`): it does nothing then, and costs Nebul 3.5% of its health. Behind You leaves on Nebul's own side and hits from the other one (`v2/ambush.js`). New move Transparent, level 24: 8 seconds in which Physical attacks go through, 20% more damage from everything else, over as soon as Nebul throws a Physical attack; Soul Bursts always hit. Codex: every page shows level 100, partners too. One new Sunburst sheet, $0.07.

- Jan 1 version 3.34 (creator's messages of 02:06, 02:11 and 02:21): Umbrelet's line stands on its feet. The old pouncing drawing (b7) of Umbrevane and Umbralord is gone from the game; b7 is now the claw held low, and no move of theirs leaps (`standing` in `v2/choreo.js`). Umbra Barrage and Umbra Throw are conducted with the arms, like Umbrelet does. Held Basic for all three stages: claw low while charging, then three slashes of shadow that fly (`drawTalonWave`, `v2/fx/edges.js`). Umbralord has wings of dark Aura, drawn behind his back only while he flies or uses them (sheet t, `v2/fx/wings.js`); he learns Take Flight at 40 and **Demon King's Storm** at 72 (three wing beats, three dark tornadoes). Midnight Pounce is now Midnight Rend, Savage Claw Combination is now Savage Claws. New Monari **Verdantis** (pure Flora, Rare, one stage, Taren's, wild in Soulwood Glade and Sunpetal Meadow): crits and Cuts, a blade tornado on the spot, as a counter and as a charge (`whirl` + `gale`, `v2/fx/gale.js`), Wind moves, Take Flight. **Malakuro's staff**, third form only (`v2/fx/staff.js`, `v2/seasons.js`): Phantom Cage (new condition Cage: 2.4 s in which only the guard works, 11 s before it can happen again), Keeper's Trance, Hall of Masks, Five Seasons (wind, water, Flora, stone, thunder; each is an attack of its own with its own matchup and effect, .79 s apart, 62 Aura). Art: 13 Sunburst sheets, $0.90. Checks: `tools/staff-and-wings.test.ts`.

- Jan 1 version 3.34.1 (bug the creator found at the lighthouse): the riddle of the hidden place on Prism Coast uses four singing crystals too, and it was running at the same time as the lighthouse, so there were eight. Riddles now sleep while the story has a task on the same map, and the coast one waits until the lighthouse is lit (`asleep`, `v2/riddle.js`; `after`, `v2/secrets.js`). The light also went silent for good after one right crystal; it now sings again after 14 seconds without an answer, or when you come back later, and answered crystals stay lit. Test in `tools/secrets.test.ts`.

- Posted Jan 1: 3.33, 3.34 and 3.34.1 together: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798794562788299

- Jan 1 version 3.35 (creator's messages of 03:54 and 04:00): In landscape the battle camera pulls back when somebody is too tall or flies too high (`v2/camera.js`), so heads and horns stay in the picture; portrait is unchanged. The flight label is just "Flying" and the seconds. Every move text now says "the user" and "the opponent" and never names a Monari, so a move can be given to anybody (`tools/feel-335.test.ts` checks this). Behind You: the user jumps off its own side through a shadow gate, a second gate opens at the opponent's back, and it is thrown out fist first at chest height; the picture stops for a moment on the hit, power 34, and the gates fall apart into black fog (`v2/fx/ambush.js`). Transparent lasts its whole 8 seconds: the user can move and attack freely, Physical goes through, Special and Soul Bursts hurt it 20% more. Keeper's Trance stays a third-stage move. The four slots of the Moves window are one column in landscape, so names and "Stage 3" are no longer cut off.

- Posted Jan 1: 3.35: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798798804431879

- Jan 1 version 3.36 (creator's messages of 02:30, 04:31 and 04:39): New Monari: Razlit and Voltraze (Fire/Thunder, Marcel's partner), Smokub, Smolderoar and Ursinferno (Dark/Fire, Rare) and Ossiflare (Dark/Fire, Super Rare) for Damon, whose team also has Voltrix and Dark Vivix. Hybrid attacks: a technique with `twin` counts as both elements and lands as the one that hurts more (`landsAs` in `v2/combat-rules.js`, drawing in `v2/fx/twin.js`). Lavyke is only on Cade's team. Story mode: partners walk with their people (`v2/story/company.js`, `v2/walkers.js`, sheets in `v2/assets/hd/walks`), and every narration line is now an animated scene (`v2/story/shows.js`, drawn by `v2/story/stagehand.js`). Astriven's third eye is closed in the natural form and open in the divine one.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798806485234859

- Jan 1 version 3.37 (creator's messages of 12:56 and 13:02): A player who isn't an admin meets Monari by playing (`v2/viewer.js`): nobody unmet is in the Codex, on the map or in practice, later stages stay a secret until they were fought or reached, and practice opens with the three starters, Miko, Umbrelet and Uvee. Being an admin is the `role: "admin"` in the account's public metadata in Clerk. Smolderoar and Ursinferno redrawn from the creator's own sheet (16 poses each). Voltraze is 5 feet tall.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798831710634589

- Jan 1 version 3.38 (creator's messages of 13:44, 13:46 and 13:47): A player's Codex lists all 210 entries, and everyone not met yet, later stages too, is a black full-body silhouette (`v2/assets/hd/shapes`, made by `tools/hd-art/portraits/shapes.py`), with seen, left to find and a progress bar. Amari and Umbrelet moved out from behind the lamp, and partners never stop behind a lamp, a tree or a stall (`hiddenAt` in `v2/maps/build.js`). Renzo's first duel is with Flareodon.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798833639987339

- Jan 1 version 3.39 (creator's messages of 14:13, 14:17 and 14:24): When the whole team has fainted, the player wakes healed beside Dr. Ellis at once. Camps are free heal points with a green ring, a sign and a green cross on the mini map. The player no longer freezes in a running pose when a story scene or menu opens: they stop, breathe and face the speaker. Taren has his own sleeping and waking drawings (`v2/assets/hd/rests`), walks with Mosslet, and his team is Noctyst, Flora Vivix, Gravlet and Mosslet (Noctyst, Flora Vivix and Mosslet in the story). Sproutodon and Verdantis are off his team; Verdantis lives wild in the forest. Flora Vivix can now learn Parting Gift, and Taren is the first opponent who switches: Flora Vivix steps in for a hurt teammate, leaves the heal and hands back (`v2/teamwork.js`, `tools/teamwork.test.ts`).
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798836748105279

- Jan 1 version 3.40 (creator's message of 14:54): Taren's whole team is Verdantis, Noctyst, Flora Vivix and Mosslet, in the story and later. Gravlet is off it.

- Jan 1 version 3.41 (creator's messages of 14:56, 14:58, 15:00 and 15:08): Every name in the Codex shows how it is said and has a speaker that says it (`v2/say.js`, `tools/say`). The status card in the menu opens the whole ladder from Rookie to Pillar. Verdantis sharpens its blades against each other after a win (`WINS` in `v2/choreo.js`, `v2/fx/scrape.js`). Pinch, double tap zoom and text selection are off (`v2/hands-off.js`), and the battle controls sit higher above the home bar.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798840419608769

- Jan 1 version 3.42 (creator's messages of 17:17 and 17:18): Mu is said "Moo" and Mueclis "moo-EK-liss", both recorded again. Lavyke ("luh-VIKE") is confirmed. The rank name Warden will be replaced; the creator is choosing.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798846214124359

- Jan 1 version 3.43 (creator's messages of 19:38, 19:40, 19:44, 19:46 and 19:58): In landscape every window, card and button is contained, and pages with a picture use two halves. New "Change moves" screen: four slots, then the list, with Use on each move or a look first. The little preview shows the ball of a long-range move again. The rank under Pillar is **Guardian**, and every rank has a line that says what it is. A lost story duel wakes you healed at that map's camp and never restarts by itself (`lostTo`, `v2/story/engine.js`). Step can be used again the moment the feet touch the ground, three in a row, then a short breath (`stepLand`, `stepLimit`, `stepRest` in `v2/combat-rules.js`). Vaela's team is Puffri, Zephyroo, Sylphox and Halotus, and Puffri walks with her (one new sheet, $0.085). Everybody starts a first meeting in the first stage and evolves mid-fight.

- Jan 1 version 3.44 (creator's messages of 20:11 and 20:13): Nobody walks away by default after a scene any more. `v2/story/after.js` gives every person in every scene an ending of their own, and somebody who was already shown leaving doesn't come back (`tools/story-after.test.ts`). All five Pillars bring four Monari to their story duel: Cade has Ignirith, Marina has Serpentide, Zyren has Voltabby (a proposal). Dwayne brings Splashit, Rhinkit, Arclaw and Wispiki. After the story they come back fully evolved, Marina strongest and Cade second. Luminox has its Codex size next to people in all ten of its scenes, and Moon explains the memory in three short lines.
  Posted (3.43 and 3.44): https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798858003700399

- Jan 1 version 3.45 (creator's message of 20:50): Zyren's team is the one in the creator's Drive folder: Voltiger, Pangnor, Boltling and Stellison. Voltabby is off it. Stellison is his support: it opens the duel, charges the floor (Static Ground, Thunder attacks hit 25% harder), hands over, and comes back when the floor is quiet (`v2/teamwork.js`). All other Pillars, Amari, Lucian, Erix, Damon and Amir were checked against their folders and match. Nebul's Behind You no longer follows its target: the second gate opens behind the opponent's own place, so it misses anybody who has run forward (`ranOff` in `v2/ambush.js`; creator's message of 20:56).

- Jan 1 version 3.46 (creator's message of 21:00): On a real iPhone the recharge time of a move could drop to a second line and push the name out of its card. The numbers of a move now always stay on one line, on every screen with move cards, measured on six phone sizes with wider letters. The window for a newly learned move fits on one landscape screen.
  Posted (3.45 and 3.46): https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798859897222469

- Jan 1 version 3.47 (creator's messages of 22:04 and 22:09): People who already stand in a scene no longer walk in again when they speak; the camera turns to them instead. Walking in is only for an entrance, and always from the side somebody is really on. The Order's people run off and fade after both fights in Starter Town, and then the door of the field station opens and Dr. Ellis comes out. `tools/story-after.test.ts` checks every scene for both.

- Jan 1 version 3.48 (creator's messages of 22:20, 22:21 and 22:23): The little light is on screen in the last two scenes it speaks in, next to its other half, and the camera keeps both in the picture. Lucian, Marina, Vaela and Moon have new standing drawings with the same head, body and shading as their walking drawings (twelve drawings through Sunburst, $0.74). Every scene of the last chapter and the radio scene was played again on both phone directions: only real entrances walk in.
  Posted (3.47 and 3.48): https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798865321316659

- Jan 1 version 3.49 (creator's messages of 22:11, 22:49 and 23:16): The first meeting with Lucian is a movie scene with voices (`v2/cinema/gate.js`): from his boots up to his eyes, then a talk with close-ups and two answers. The opening plays from two drawings for now; a filmed shot is prepared in Director OS and waits for the creator's yes. Lucian's voice is a free stand-in until he picks one. Voltlynx and Scorchodon fight with sixteen new drawings each, made from their Codex pictures through Sunburst ($0.82), and Voltlynx stands in his Codex drawing. Items comes second in the menu, Codex third. After the story Lucian and Luminox are at the Moonwell for rematches.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798868778177169

- Jan 2 version 3.50 (creator's messages of 00:00 to 00:41):
  - Battles: on a wide screen a runner was thrown back whenever the other one dodged or set off as well, in every duel. Fixed (`v2/arena-space.js`). Online, corrections are glided over and a tap's place follows the connection (`v2/net-duel.js`). Quick back-and-forths on a wide phone at 70 ms went from 19 to 9 a minute in the simulation. Not yet played between two real phones.
  - Droplet's charged attack is a real somersault with four new drawings; his Soul Burst uses them too.
  - Lucian is drawn from the creator's official picture, approved on Jan 2: standing, walking and running in all directions, one arm out, both arms out, six action poses, portrait and the close-ups of his scene. `tools/hd-art/bonders/whole.py` cuts such a set for anybody.
  - Story: the old gate is closed until it sings, closes behind the light and opens when the story opens it; no crystal inside the portal. The light really leads to the Soul Sprites, one after the other. Soul Sprites are vivid blue flames (`v2/fx/soul-flame.js`). The marker stays above heads. Taren and Mosslet sleep before the talk. Amari says why the sound matters before he can be asked how he is.
  - Items: the leading Monari is first in "Who gets it?".
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798873258106379
- Jan 2 version 3.51 (creator's messages of 00:54 to 01:17): Stepping up a stage in a duel costs no Aura any more and Aura keeps recovering as fast as in the stage the partner started in (`stageRegen` in `v2/stages.js`); starting a duel in stage 2 or 3 recovers slower as before, and Sync is still the clock. The four crystals of the lighthouse stay standing once their scene is over, gray, without light or sound (`echo.stays`, `spent()` in `v2/field.js`), and the hidden arch on Prism Coast now opens with four shells (way `shells` in `v2/secrets.js`) instead of a second set of singing crystals. Ordinary people sit in the boats of the lighthouse scene (`aboard` in `v2/story/stagehand.js`, `v2/assets/hd/rests/coastfolk.webp`), and the boat at the jetty has a sheet over it. Whoever is talking fills the left end of the talk panel when the phone is held sideways. Taren no longer talks in his sleep while he is standing. After an errand nobody talks across the map: the player and whoever speaks next walk to each other and the talk begins where they meet (`meet()` in `v2/field.js`, called from `enter()` in `v2/story/walk-on.js`); partners stand on the outer side. Two sleepers that lay under treetops moved into the open. Marcel's second pair is Noxvane and Webburn (`dirty` in `chapters.js`), so his main partner is only in the first fight.
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798875015057109
- Jan 2 version 3.52 (creator's messages of 00:26, 01:26, 01:33 and 01:45): The first meeting with Erix is told again (`v2/cinema/summit.js`): the player walks in on the end of a fight with a corrupted Monari, sees it turned into light and sent back, and asks why. Erix explains what corrupt means, the player answers that it could have healed or was under a bad influence, and Erix admits that one of them might but that he won't take the chance. New art in `v2/assets/cinema/summit/beast` (a corrupted Riftusk, GPT Image 2.6 Sunburst), new sounds from `sound.py --erix`, four new recordings; `player-influence` is text only until the voices can be recorded again on January 7. The cheap quick shots (Gust Bolt, Tide Bolt, Aqua Bullet and the others) cost 12 Aura instead of 8 and rest for 5 seconds after three in a row, shared by all quick shots of one Monari (`COMBAT.quick`); the button counts them. `tools/quick-sim.ts` shows why: tapping only that shot won 94, 77 and 43 percent against easy, medium and hard opponents where playing properly wins 85, 64 and 47; now it wins 88, 68 and 27 against 81, 68 and 39. Ignirith is smaller: 4 feet 8 standing straight, and he fights crouched. People lose the extra black stroke that the game added round them (`PEOPLE_LINE` in `v2/frame-cache.js`).
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798876855825719

- Jan 2, 3.53, live. Erix, Renzo and Dr. Ellis have whole sprite sets, drawn new like the Pillars': walking four ways, running, arms, poses and six moods each (`tools/hd-art/bonders/whole.py`, now also for twelve frames on one sheet). A line in `chapters.js` can carry a mood, and the speaker takes it on the map. Luminox has a walk, eight feelings and four drawings together with Lucian (`v2/assets/hd/rests`, `FEEL` and `PAIR` in `stagehand.js`), and nothing circles around it any more. Lucian has moods too. The scene with Erix on the terrace is written again from the first line to the last, with more in it. It is read until its voices can be recorded in one sitting after January 7: the player and Lucian get new voices chosen by the creator, Erix keeps his (`docs/gameplay/VOICES.md`).
  Posted: https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798879547718669

- Jan 2, 3.54, live. An admin gets a gold "Win" button in every duel (not online), next to pause and also in the pause menu, so the story can be looked at without fighting: `mayWinNow` in `v2/main.js`, `winNow` in `v2/duel.js`. It pays and counts like a win that was fought, and the pages about new moves and stages are left out after it. Players never see it.

- Jan 2, 3.55, live. Lucian's first scene opens with the creator's own film (Kling 4.5, cut by him): `v2/assets/cinema/film/lucian.mp4`. Where the film ends its last picture lives on for three seconds in wind and rain (`hold` in `v2/cinema/gate.js`), and he speaks from that same picture, with mouths and a blink fitted onto it. The sound of the film goes on for five seconds longer.
  Posted (3.54 and 3.55 together): https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798882025617799

- Jan 2, 3.56, live. A game that was already open kept its old code and met the new pictures, so Lucian's mouth sat in the wrong place. Open games now look for a new version and load it by themselves on the title screen or while somebody walks, and go on where they were (`v2/fresh.js`). Rule from now on: a changed picture gets a new name. Lucian's film is played as its 87 drawings (`v2/cinema/flipbook.js`), because an iPhone in Low Power Mode starts no video. The old voices of Lucian and the player are out of the gate scene; it is read until the new ones are recorded.

- Jan 2, 3.57, live. Every box shows its buttons without scrolling (creator: "make sure there's no scrolling in little boxes"). `v2/fit.js` gives a box the room it needs, then sits its parts closer together, makes it wider and last a little smaller. Checked on phones from 375x600 to 393x852, both ways up. Only real lists and a partner's page are still longer than the screen; a gold "More" button says so there.

- Jan 2, 3.58, live. The last scenes in the Quiet Between are placed anew (creator): Luminox is in the middle of the circle, Lucian stands right behind it and the player in front, so every look Lucian has goes to Luminox. A beat can now give the player a place of their own (`stand` in `chapters.js`, `takeStand` in `field.js`), and the camera keeps all three in the picture through the talks and scenes.
  Posted (3.56 to 3.58 together): https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798885706391939

- Jan 2, 3.59, live. The open ways to Ember Crown and to the Moonwell covered Cade and Zyren (creator). Both ways now stand in a stone arch of their own beside the terrace: `secret` and `arch` in `v2/maps/plans.js`, the last light of the fen in `v2/secrets.js`. `tools/secrets.test.ts` checks that nobody stands at an open way on any map.

- Jan 2, 3.60, live, admin accounts only. Charging Aura (creator's idea): hold Ascend, a tap still ascends. 12% of the bar a second after a short wind-up, up to 80%. No guard, dodge or attack meanwhile, a hit stops it and hurts 25% more, 3 seconds of rest, ground only, no Soul Sync. Rivals in those duels can do it too and come running when you do. Rules in `v2/gather.js`, flames in `v2/fx/gather.js`, `duel.gathers` in `v2/main.js` decides who has it. Never online.

- Jan 2, 3.61, live. In Erix's and Lucian's scenes the words and the answers keep to a column at the left on a phone held sideways, and the faces are at the right (creator: "it's covering his face"). Where there is only something to choose, the empty box is gone. `talkLayout` in `v2/cinema/talk.js`, `tools/talk-box.test.ts`.

- Jan 2, 3.62, live. A new move in landscape: the four moves stand in one clean column again, whatever the new move's text is like. Renzo keeps his normal look when the town is attacked (creator).

- Jan 2, 3.63, live. Into Erix's and Lucian's scenes and out of them again the picture goes through a dark moment, and the music fades out and back in (creator: "abrupt, immediate cut"). iPhones can't turn a music tag down, so there the tune starts again from its quiet beginning. `fadeMusic` in `v2/media.js`, `darken`/`unveil` in `v2/main.js`. Lucian turns round to the player after his film.

- Jan 2, 3.64, live. The first partner is chosen in front of the field station (creator): a new game starts right in front of Flarepaw, Droplet and Sproutodon, with Dr. Ellis behind them. Walk up to one, Interact, and its whole body is there, breathing, blinking, smiling, waving, hopping. Arrows with faces and names (or a swipe) lead to the other two. The old list of little heads is gone. `v2/meet-card.js`, drawings cut with `tools/hd-art/meet.py`, `tools/first-partner.test.ts`. Flarepaw is a "Paw striker" now.
  Posted (3.59 to 3.64 together): https://chambersaistudio.slack.com/archives/C0CMEQRLUJX/p1798918597590609

- Jan 2, 3.65, live. A boss at Ember Crown once the story is over (creator): Vaelor, InferX's Bonder from the movie notes, stands on the terrace at the top with InferX beside him. Four Monari from Lv. 54; InferX comes last on four legs and evolves into its last stage at half health, on his word. Nothing can knock it out before that. Words for the first meeting and the first win in `v2/story/bosses.js`, `grows` in `v2/bonders.js` and `duel.js`, `tools/boss.test.ts`. InferX has map drawings now (`tools/hd-art/walks.py`), and somebody who only stands around can have poses (`tools/hd-art/bonders/poses.py`, `POSED`). Duels at the Crown have a red sky. Against a simple computer player with Lv. 50 teams he wins 73% (Lucian 13%, Cade 27%); with Lv. 57 teams 27%.
