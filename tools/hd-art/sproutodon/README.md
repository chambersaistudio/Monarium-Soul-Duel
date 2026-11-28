# Sproutodon animation

The six painted action drawings from the First Rift 2.0 release are the combat masters. The exporter samples their original resolution, registers stance and skull width in a 512 × 512 cell and uses the original anticipation, contact and recovery choreography. The standing ground anchor is (256, 450).

The three sets under `walk-keys/` contain four registered follower drawings each. The eight-exposure cycle alternates contact and passing with a short weight transfer. Right-facing side cels also supply the mirrored left-facing cycle.

Run `node tools/hd-art/sproutodon/export.mjs` with Python 3, Pillow, NumPy and SciPy installed. Pass `--sheet /tmp/sproutodon.webp` for the ten-row sheet and its layout JSON. The separately illustrated front-view portrait lives alongside the runtime clips in `v2/assets/hd/sproutodon/portrait.webp`.
