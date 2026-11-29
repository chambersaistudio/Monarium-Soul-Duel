# Monarium · The First Rift

The current field beta is documented in [FIELD_BETA.md](FIELD_BETA.md). It makes Amari an NPC, introduces forest/coast exploration, wild partnerships, a four-partner team with reserves, persistent field HP and escalating rival rematches. The Start menu, Monarium Codex, detailed partner summaries and equipped techniques are documented in [RPG_MENUS.md](RPG_MENUS.md). The checkpoint notes below describe the earlier 2.1 build.

The First Rift is a playable side story on Earth after the Rift opens. Dr. Warren Ellis is studying three starter Monari in Starter Town when a Soul Sprite calls from the old shrine. The player can take the blue-jacketed Bonder or Amari onto the trail. Amari remains playable for this checkpoint and automatically starts with Umbrelette; the Field Bonder chooses one of the three starters. The campaign does not retell Amari’s canonical first bond. The creator prefers a future story where Amari is a recurring NPC ally; that transition is not implemented here.

## Chapter I

| Place | What the player does | Checkpoint |
| --- | --- | --- |
| Starter Town | Field Bonders choose Flarepaw, Droplet or Sproutodon; Amari already has Umbrelette. | Bonder, starter and position saved. |
| Echo Ridge | Follow the trail across the river and settle a frightened wild Monari in a duel. Accept the offered Soul Bond or let it leave. | The arena opens. An accepted partner joins the team. |
| Training field | Fight Renzo and his counterpick. With two partners, use Soul Relay to switch the active fighter. Each keeps its own HP through switches. | Chapter complete. Explore, practice or rematch Renzo. |

The title screen also offers single-duel practice for all eight implemented Monari and a field guide to its moves. Story checkpoints use a separate local save key. On a device with a Classic starter, the Bonder screen can bring it to this chapter. The Field guide links to Classic modes. The existing private intake and Live Codex remain at their original admin route.

## Directing the next chapter

The original sources for this checkpoint are *MONARIUM Bible 1.2V*, *MONARIUM x SouldDuel -Game*, the branding document, and the repository's story character and starter data. The trail, frightened shrine encounter and Renzo's dialogue are original demo material.

The proposed next checkpoint follows the rescued Soul Sprite into the village. Dr. Ellis asks the player to trace disturbances to a BondTech transport. The first choice is whether to shadow the convoy with Renzo or stay to help the scattered Monari. Keep that fork open for the creator's story direction. Introduce another approved Codex family and its local habitat before expanding the arena to the Bible's four-Monari paired-relay format.

## Controls and production

Drag the thumb joystick to walk, including diagonally, and release it to stop. Map taps do not move the player. Tap the current objective to follow its walkable route; touching the joystick cancels that route. Use Interact near the camp, shrine or arena. On a keyboard, use arrows or WASD to walk and E to interact. Hold Run on touch, or Shift/B on a keyboard, to run. Releasing the modifier returns to walking; pause and focus loss clear held controls. Amari has separate walk/run cycles in all four directions; the blue-jacketed Bonder retains its existing cels until its video pass is approved.

In a duel tap Basic for a basic strike and hold/release it for a charged strike. Four separate techniques spend Aura and each retains its own cooldown. Tap the filled Soul Burst meter to use the ultimate. Hold Guard through an impact to earn Soul Sync, or use Aura Step to evade. Soul Burst becomes available at 100 Sync. Keyboard bindings are J (tap/charge), K (technique), L (guard), I (step), U (burst) and Escape (pause).

The HD edition draws Monari from 512 × 512 transparent cels and Bonders from 320 × 480 cels. A common ground pivot keeps the body scale stable when the pose changes. Followers retrace the Bonder’s path using directional walk cycles. The [art workshop](../../tools/hd-art/README.md) explains how to produce the cels and export master sheets. Damage and effects share a normalized impact time. The original Flarepaw and Droplet cinematic audio plays under the live signature sprites. Sproutodon's signature uses a new synthesized rising tone.

Amari’s current locomotion comes from the creator-approved Seedance 2 clip, generated at 480p and upscaled with Topaz to 1440p in Director OS. The extraction selection and provenance live in `tools/hd-art/bonders/seedance-locomotion/`; `extract-chroma-cycles.py` keys enclosed green pockets and uses one source scale with stable per-clip ground anchors. Left mirrors right. Runtime still loads individual cels, not sliced sheets. Future playable-character clips should follow the same approval-before-upscale workflow. The original starter followers keep their existing image-based animation; Umbrelette has its own Seedance directional walk take.

Attacks take 25% longer than the prior preview; Guard, Aura Step, Aura regeneration, damage and cooldown values retain their previous timing/balance. Flarepaw’s two palm-chain techniques have longer readable combinations; their damage is awarded once at the final normalized contact. Flame Vortex breath originates at the mouth, while Ember Shot remains a distinct projectile. Full travel/run battle cels remain future work.

The visual target for this game is vibrant 2D/2.5D, with battles leaning 2D. Use Seedance 2 at 480p for future playable-character locomotion tests; upscale only the approved clip before extracting cels. The five expansion Monari use Seedance combat takes at 480p, reviewed before Topaz Gaia CG upscaling to 1440p. Other expansion follower cycles remain future work; their existing idle cels are used if they join the field team. Flarepaw is a physical/special hybrid whose core fighting style is close-range flaming palm combinations, with mouth-fired attacks at mid/long range.

Run `npm ci`, `npm run test:rift`, and `npm run build`. The root opens 2.1, and `/classic.html` opens the earlier game. The Vercel production build also enables the existing admin frontend.

## Separate progression and artwork intake — November 28, 2026

The active First Rift build now separates Monari level, permanent Bond and live Sync. Both battle headers show them; partner records persist independently and battle rewards grant separate XP. See [the implemented mechanics](FIRST_RIFT_PROGRESSION.md). Shared abilities and anatomy-aware learnsets power both starter kits and the intake helper. See [artwork to game](../admin/ARTWORK_TO_GAME.md) for verified Drive sources, the 41-entry production queue and current automation limits.

## Five-Monari expansion — November 28, 2026

Umbrelette, Miko, Voltkit, Pangnor and Pufflet join practice and the field guide with seven eight-cel combat clips: idle, strike, heavy, cast, guard, hurt and signature. Each has four equipped techniques, chapter-balanced stats, element-colored effects and synthesized signature audio. These chapter stats and new move names are gameplay proposals, not changes to the franchise Bible. Amari saves gain Umbrelette while retaining their previous partners and progression. Custom Field Bonder starter selection remains the original three.

Miko uses rapid closed-fist punches and kicks with white Neutral Aura on both fists and feet. Light Sword belongs to his later learnset: a held sword-shaped construct made entirely from Light Aura, without metal, hilt or physical handle. The guide previews that later move; this checkpoint does not add a move-equipping/unlock screen.

Creator clarification for the next animation pass: Umbrelette's primary close-range attacks are claw slashes. His defining starting signature ability is six dark tentacles emerging from his back, three arching around each side. They are moderately thick, tail-like, roughly six feet long at rest and extend to approximately ten feet. Their mid-range applications include combination strikes, grabs, throws, slams, blocks and a defensive shell around his body. This ability is distinctive to Umbrelette, not a general Dark-element template. The current claw-based Soul Burst is a preview move, not a replacement for that signature. Dark Blade is a pure-energy manifested blade learned much later, shortly before evolution. **First ship this five-Monari batch for the creator to play and approve; only then animate the tentacles. Dark Blade animation comes last.**

Production settings: Director OS, Seedance 2.0 through Higgsfield, 15 seconds, 480p, 4:3, Continuous Take, No background music. The approved starting references leave generous empty space around each body. Frame manifests under `tools/hd-art/expansion/manifests/` identify Director OS source/upscale jobs and exact source indices. Source takes remain in Director OS Assets; individual transparent PNG/WebP cels are checked into the game. One fixed scale per fighter preserves body size; explicit root registration removes forward drift where game movement already supplies it. Two black encoder padding columns from the 1934-pixel Topaz output are excluded, with the remaining source border and final cel boundaries validated.
