> Current integration decisions are in [Approved techniques](APPROVED_TECHNIQUES_DEC01.md). The creator’s later approvals and exclusions supersede the initial batch plan below.

# December 1 combat animation pass

Nine Monari receive reviewed individual combat cels: Flarepaw (creator remix), Droplet, Sproutodon, Lavyke, Nimbli, Duskhare, Miko, Voltkit and Uvee. Uvee's existing creator-generated Astral Bloom casting take is reused only for that form. Amari and the playable Field Bonder receive 26-frame left/right walks.

The source ledger, selected source frame numbers and transparent PNG masters are in `tools/hd-art/magi-dec01/`. Native 1080p Magi sources remain in the Director OS Monarium project. There is no upscale or runtime sheet slicing. `apply.mjs` installs the reviewed cels after the existing art generators during dev/build. Generated runtime WebPs are build outputs; commit the PNG masters and selection metadata, not those derived outputs.

Animation direction is fierce, focused anime combat: a braced stance, weight transfer, hip/shoulder drive, explosive contact and committed follow-through. The animation lab includes this direction in future requests. Preserve the species' anatomy, including paws, tails and natural hovering. Existing moves without a suitable new pose keep their prior distinct animations. Published creator frame overrides retain precedence.

Aqua Bullet keeps the saved `aqua-splash` ID but is displayed as Water / Physical. Its fist-led projectile uses Attack against Defense, a compact .028 collision radius and 1.3 travel speed. Technique controls display the move element and an accessible Physical, Special or Status icon.

## Held assets

- Umbrelet's new right-facing sprite is creator-approved. The old-design combat and blade videos are superseded and are not installed. Complete the new-design combat set before switching its in-game body, to avoid the design changing during attacks. Keep the legacy `umbrelette` save/asset ID; visible text uses Umbrelet.
- Both longer sword concepts and closed-fist reference poses are creator-approved. MAGI sword jobs 1032/1033 are superseded for exaggerated expressions. Seedance 2 job 1039 is superseded for overly polished samurai-like movement. Seedance 2 jobs 1040 (Umbrelet; cancellation requested, not confirmed) and 1041 (Miko; completed and saved for review) use savage creature choreography: low crouches, pouncing cleaves, shoulder-led hacks and raking cuts. Preserve the determined reference faces; do not force grimaces or theatrical facial changes. Umbrelet is heavy and ferocious; Miko is quick and scrappy. Retakes require completed-video inspection before sprite integration.
- The creator approved Umbrelet's tentacles in job 1034 as perfect. Preserve this take. The approved new-body set still needs complete matching runtime states before replacing the old body.
- Signature swords unlock late before evolution. The mentioned levels 17/20/22 were examples, not locked thresholds. The mechanics Bible does not specify these species' evolution levels; do not invent them. Light Sword remains unavailable in the current playable move catalog despite the shared catalog's old level-8 value.
- Uvee's opponent-POV cinematic is review-only and is not a battle cutscene yet.

## Budget

The creator authorized going over the original $10 budget and specifically requested Seedance 2 retakes. Completed MAGI work including the creator's Flarepaw remix totals $11.20. Completed Seedance job 1039 costs $2.728; savage retakes 1040/1041 were each quoted at $2.728. Confirmed completed plus reserved total is $19.384. A prior PiAPI Miko submission returned without a receipt and has no matching library asset; its $2 quoted charge remains unconfirmed and is tracked separately. Do not retry that superseded polished direction. See `production.json` for per-job state and exact cost reconciliation.

## Verification

Build, combat/physical-damage checks, animation completeness, player locomotion, practice controls and responsive preview verification are tracked in the release entry. `tools/qa/battle-layout.html` presents the actual game at portrait 390 × 844 and landscape 844 × 390 for manual verification.

## Creator correction: 480p first

Generate all review takes at **480p**, then **upscale only creator-approved takes to 1080p**. Do not regenerate an approved motion at higher resolution. The Seedance 2 fal route exposes only 720p/1080p; Seedance 2 (Omni) exposes 480p and quoted $0.40 for a four-second reference take. A corrected draft is staged but not submitted, to avoid a duplicate while job 1040 cancellation settles. Miko 1041 already completed at 1080p; retain it for review without spending again merely to produce a lower-resolution copy. No refund is confirmed.

The savage retake still needs creator selection before integration: Miko has a larger-than-requested first slash glow and a turning sweep. Keep the approved tentacles intact. Build and nine targeted animation/combat checks pass for the prompt update; this does not mean the new sword clips are installed or deployed.
