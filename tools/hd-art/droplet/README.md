# Droplet HD animation

The model in `keys/model.webp` was newly illustrated from Droplet’s official design and the arena art direction. The ten action sheets are original pose sequences commissioned against that same model. Each has two rows of four isolated full-body drawings in reading order. The three walking sheets have side, rear and front views.

To export the runtime frames with Python, install Pillow, NumPy and SciPy and run:

```sh
python tools/hd-art/droplet/export.py
```

An action name limits the export to one clip, for example `python tools/hd-art/droplet/export.py signature`. The full export also updates the portrait. All game images are individual WebP files. The build locates the eight silhouettes in each sheet, scales the sequence as a unit and places the fighter against a 512 × 512 frame with a foot anchor at (256, 450). For new source drawings, keep equal head scale, actual clear gaps between adjacent poses and fully transparent space behind each character. Both the first and final drawings of a combat sequence should be a neutral-height pose. The airborne keys use explicit lift offsets so the roll and uppercut visibly leave the ground.

For another move, draw the anticipation, contact, follow-through and recovery as eight ordered poses. Keep the body movement in the drawing. The game supplies arena travel, water effects and collision timing separately. Inspect the export against both a light and a dark background and check the transition back to idle.
