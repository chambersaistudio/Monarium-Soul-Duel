# Approved technique integration · December 1, 2026

The creator approved the savage Seedance sword takes for Miko (1041) and Umbrelet (1040), then authorized adding hearted takes with precise trims while retaining existing attacks. Director OS favorites observed: Sproutodon 1018, Duskhare 1022, Umbrelet 1034. A heart is not required for the two sword clips explicitly approved in chat.

- Eight individual transparent cels per new action; no runtime sprite-sheet slicing.
- Miko Light Sword and Umbrelet Dark Sword: 1.05-second action cadence, two damage contacts, level 17. This is adjustable beta balance from the creator's example, not a documented evolution threshold. Clipped source poses and idle holds are excluded.
- Umbrelet: additional Six Tentacles and Savage Claw Combination actions. The shell recovery grants no free invulnerability.
- Droplet Tidal Fists: opening punches only, 0.85-second action cadence. Existing Water projectile body sprites remain; water effects are rendered in code.
- Miko Quickstep Combination: opening punches and kick only, 0.9-second action cadence. The later two-fist ending is omitted. Aura Combination and Aura Roundhouse remain.
- Hearted Sproutodon and Duskhare actions are optional variants with the original move's cost, power and cooldown. All existing default loadouts remain intact.
- Flarepaw and unhearted new takes do not overwrite live art. Original Amari and Field Bonder walk cycles remain. New approved artwork only targets separate `move-*` action folders.
- Twelve element SVG assets appear in partner cards, Codex, selection, battle HUD and technique badges. Current dual types show both. Lavyke is Fire-only in its current first stage; no later evolution is invented.

Techniques are equipped from Start → Your Monari → Summary → Techniques. `/tools/qa/approved-moves.html` previews every added action with the real renderer/contact timing and does not alter player saves. `/tools/qa/battle-layout.html` exercises the real game at portrait and landscape sizes.

Production ledger: known completed generation total $19.384, including the creator's Flarepaw remix. A separate earlier $2 PiAPI submission has no receipt and remains unconfirmed. Job 1040 completed despite a cancellation request; no refund is claimed. No further paid generation or upscale was submitted for this integration. Future generations: 480p first; upscale the same take to1080p only after creator approval.

## Verified release

Gameplay commit `2f5b645b5f165667aeeb4f593ba2b9b447138552` is live on the main game. Vercel production `dpl_4gqNcA9AKAtWdfhyBZpdBuW43NgL` is READY; Railway `f039e600-351f-4be8-8704-312171efd53e` is SUCCESS. Production and test branches contain the same gameplay tree and preserve the existing backend changes.

- 111 gameplay/art/progression checks passed; 20 approved-art/frame-editor/AI checks passed; after the variant identity correction, all 36 affected combat/effect/approved-art checks passed. These sets overlap.
- Frontend and server production builds passed. The variant follow-up frontend build also passed.
- Live browser: all eleven new actions complete and deal damage. Droplet 29, Miko combination 25, Light Sword 41, Dark Sword 40, tentacles 31, claw combination 24, Sproutodon variants 47/64, Duskhare variants 21/29/35 damage in the controlled preview fixture.
- Real game: portrait 390×844 and landscape 844×390 battles render with grounded fighters, accessible controls and correct icons. Miko retains its original four equipped techniques. Miko/Pangnor display both types; Lavyke displays one Fire icon. Mobile story → starter selection → Starter Town renders successfully.
- Variant identity resolves back to the original move for physics and effects: Seed Shot stays a projectile with its original collision radius, Root Pulse keeps its area hitbox, and native effect motifs remain intact.
- No additional generation or upscaling spend during integration.

The protected preview was not shared: automatic approval review rejected creating a public preview link. Verification used the explicitly authorized public main-game release instead. An attempted cancellation of the initial production build was also rejected; it completed and was superseded by the normal variant-correction deployment. No protection settings changed.
