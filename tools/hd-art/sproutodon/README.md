# Sproutodon HD cels

Run `node tools/hd-art/sproutodon/export.mjs` from the Monarium repository after installing its dependencies. The exporter writes 80 transparent 512 × 512 WebP frames and the portrait to `v2/assets/hd/sproutodon/`.

`node tools/hd-art/sproutodon/export.mjs --sheet /tmp/sproutodon.webp` also exports the full transparent 4096 × 5120 sheet and matching JSON row map. The game plays the individual cels. Rows follow the order of `CLIPS` in `model.mjs`.

The model is an original drawing of the two-leaf, amber-eyed Flora starter. The source creates articulated limbs and a two-joint tail from curves, with separate face and rear-view art. Each head and torso is drawn at the same bind-pose dimensions in every action. Pose entries control joint rotation and translation. The world-space pivot for all cels is (256, 450). Airborne poses intentionally lift both feet. The walk cycle uses alternating ground contact with a neutral return on the eighth-to-first transition.
