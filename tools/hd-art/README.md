# Monarium HD sprite workshop

Start with an approved character design and establish its silhouette, proportions, costume or markings, and one neutral pose. Keep that model at one scale through every action. Animate the character within a fixed transparent cell. An extended tail, raised fist or compressed landing can change the visible bounds while the model and camera stay the same size.

| Cast | Cell | Ground origin | Layout |
| --- | --- | --- | --- |
| Flarepaw, Droplet, Sproutodon | 512 × 512 | (256, 450) | Eight cels per row, ten rows |
| Amari, player Bonder | 320 × 480 | (160, 456) | Idle and six walk cels per row, four directions |
| Renzo, Dr. Warren Ellis, Erix | 320 × 480 | (160, 456) | Standing pose, plus separate 512 × 512 portrait |

The character directories under this workshop hold source drawings or rigs and the exporter for each model. Use the artist's README beside each exporter. Keep directional views of asymmetric details consistent. Flarepaw walks upright with the front paws clear of the ground. Review the action beside idle at the size used in battle, and review walk cycles on the map. Check the foot at contact and the relative size of the face and torso at anticipation, impact and recovery. Keep localized fire, water and plant effects in the combat renderer so their reach can change independently of the actor.

The runtime takes individual transparent WebP cels from `v2/assets/hd/<character>/<clip>/`. Each starter has idle, strike, heavy, cast, hurt, guard, signature, walk, walk-up and walk-down. The Bonder directions are down, left, right and up. `v2/cel-format.mjs` contains shared dimensions, anchors and clip names.

Run `npm ci`, `npm run test:rift` and `npm run build` from the repository root. The build creates eleven compact activity packs for the game and a separate `dist/v2/art/monarium-hd-sprite-sheets.zip` for artists. That ZIP contains five transparent master sheets and a JSON layout with row names and pivots. The three creature sheets each measure 4096 × 5120. The two Bonder sheets each measure 2240 × 1920.

Use `/sprite-review.html` to compare the numbered game cels. The preview remembers frame cuts on the reviewer's device. Copy frame notes to identify the character, clip and source frame numbers for an art revision. To export the same cels as review GIFs, run `python tools/hd-art/review-gifs.py <output-directory>`.
