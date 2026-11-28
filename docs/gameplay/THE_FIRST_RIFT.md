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

Walk with the directional pad, tap a destination, or tap the current objective to follow a walkable route. Use Interact near the camp, shrine or arena. On a keyboard, use arrows or WASD to walk and E to interact.

In a duel tap the first move for a basic strike and hold/release it for a charged strike. Spend 28 Aura on the elemental technique. Hold Guard through an impact to earn Soul Sync, or use Aura Step to evade. Soul Burst becomes available at 100 Sync. Keyboard bindings are J (tap/charge), K (technique), L (guard), I (step), U (burst) and Escape (pause).

The HD edition draws starters from 512 × 512 transparent cels and Bonders from 320 × 480 cels. A common ground pivot keeps the body scale stable when the pose changes. Followers retrace the Bonder’s path using directional walk cycles. The [art workshop](../../tools/hd-art/README.md) explains how to produce the cels and export all five master sheets. Damage and effects share a normalized impact time. The original Flarepaw and Droplet cinematic audio plays under the live signature sprites. Sproutodon's signature uses a new synthesized rising tone.

Run `npm ci`, `npm run test:rift`, and `npm run build`. The root opens 2.1, and `/classic.html` opens the earlier game. The Vercel production build also enables the existing admin frontend.
