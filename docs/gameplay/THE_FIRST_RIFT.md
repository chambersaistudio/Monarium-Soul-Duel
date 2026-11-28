# Monarium 2.1 · The First Rift

The First Rift is a playable side story on Earth after the Rift opens. Dr. Warren Ellis is studying three starter Monari in Starter Town when a Soul Sprite calls from the old shrine. The player can take the blue-jacketed Bonder or Amari onto the trail. Amari is a playable skin here. The campaign does not retell his canonical first bond with Umbrelette.

## Chapter I

| Place | What the player does | Checkpoint |
| --- | --- | --- |
| Starter Town | Meet Dr. Ellis and choose Flarepaw, Droplet or Sproutodon. | Bonder, starter and position saved. |
| Echo Ridge | Follow the trail across the river and settle a frightened wild Monari in a duel. Accept the offered Soul Bond or let it leave. | The arena opens. An accepted partner joins the team. |
| Training field | Fight Renzo and his counterpick. With two partners, use Soul Relay to switch the active fighter. Each keeps its own HP through switches. | Chapter complete. Explore, practice or rematch Renzo. |

The title screen also offers single-duel practice for each starter and a field guide to its moves. Story checkpoints use a separate local save key. On a device with a Classic starter, the Bonder screen can bring it to this chapter. The Field guide links to Classic modes. The existing private intake and Live Codex remain at their original admin route.

## Directing the next chapter

The original sources for this checkpoint are *MONARIUM Bible 1.2V*, *MONARIUM x SouldDuel -Game*, the branding document, and the repository's story character and starter data. The trail, frightened shrine encounter and Renzo's dialogue are original demo material.

The proposed next checkpoint follows the rescued Soul Sprite into the village. Dr. Ellis asks the player to trace disturbances to a BondTech transport. The first choice is whether to shadow the convoy with Renzo or stay to help the scattered Monari. Keep that fork open for the creator's story direction. Introduce another approved Codex family and its local habitat before expanding the arena to the Bible's four-Monari paired-relay format.

## Controls and production

Drag the thumb joystick to walk, including diagonally, and release it to stop. Map taps do not move the player. Tap the current objective to follow its walkable route; touching the joystick cancels that route. Use Interact near the camp, shrine or arena. On a keyboard, use arrows or WASD to walk and E to interact. Hold Run on touch, or Shift/B on a keyboard, to run. Releasing the modifier returns to walking; pause and focus loss clear held controls. Amari has separate walk/run cycles in all four directions; the blue-jacketed Bonder retains its existing cels until its video pass is approved.

In a duel tap Basic for a basic strike and hold/release it for a charged strike. Four separate techniques spend Aura and each retains its own cooldown. Tap the filled Soul Burst meter to use the ultimate. Hold Guard through an impact to earn Soul Sync, or use Aura Step to evade. Soul Burst becomes available at 100 Sync. Keyboard bindings are J (tap/charge), K (technique), L (guard), I (step), U (burst) and Escape (pause).

The HD edition draws starters from 512 × 512 transparent cels and Bonders from 320 × 480 cels. A common ground pivot keeps the body scale stable when the pose changes. Followers retrace the Bonder’s path using directional walk cycles. The [art workshop](../../tools/hd-art/README.md) explains how to produce the cels and export all five master sheets. Damage and effects share a normalized impact time. The original Flarepaw and Droplet cinematic audio plays under the live signature sprites. Sproutodon's signature uses a new synthesized rising tone.

Amari’s current locomotion comes from the creator-approved Seedance 2 clip, generated at 480p and upscaled with Topaz to 1440p in Director OS. The extraction selection and provenance live in `tools/hd-art/bonders/seedance-locomotion/`; `extract-chroma-cycles.py` keys enclosed green pockets and uses one source scale with stable per-clip ground anchors. Left mirrors right. Runtime still loads individual cels, not sliced sheets. Future playable-character clips should follow the same approval-before-upscale workflow. Monari followers keep their existing image-based animation.

Attacks take 25% longer than the prior preview; Guard, Aura Step, Aura regeneration, damage and cooldown values retain their previous timing/balance. Flarepaw’s two palm-chain techniques have longer readable combinations; their damage is awarded once at the final normalized contact. Flame Vortex breath originates at the mouth, while Ember Shot remains a distinct projectile. Full travel/run battle cels remain future work.

The visual target for this game is vibrant 2D/2.5D, with battles leaning 2D. Use Seedance 2 at 480p for future playable-character locomotion tests; upscale only the approved clip before extracting cels. Keep the current image-based attack workflow unless a specific move needs video. Further Monari follower animation work and a decision on default overworld companions are deferred. Flarepaw is a physical/special hybrid whose core fighting style is close-range flaming palm combinations, with mouth-fired attacks at mid/long range.

Run `npm ci`, `npm run test:rift`, and `npm run build`. The root opens 2.1, and `/classic.html` opens the earlier game. The Vercel production build also enables the existing admin frontend.

## Separate progression and artwork intake — November 28, 2026

The active First Rift build now separates Monari level, permanent Bond and live Sync. Both battle headers show them; partner records persist independently and battle rewards grant separate XP. See [the implemented mechanics](FIRST_RIFT_PROGRESSION.md). Shared abilities and anatomy-aware learnsets power both starter kits and the intake helper. See [artwork to game](../admin/ARTWORK_TO_GAME.md) for verified Drive sources, the 41-entry production queue and current automation limits.
