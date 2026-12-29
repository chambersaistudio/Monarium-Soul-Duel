# Maps

Every field map is drawn in code. There is no map picture and no hand-traced collision shape.

- `v2/maps/plans.js` is the layout: land, water, paths, raised ground, bridges, tall grass and objects, in world units (a Bonder is about 49 tall).
- `v2/maps/build.js` turns a plan into outlines, planted growth and the grid of ground a foot can stand on. The grid is worked out from the same outlines and footprints that are drawn, so nothing invisible blocks the way. `FEET`, `BOXES` and `OVALS` hold how much ground each object takes.
- `v2/maps/ground.js` paints the still ground once, in squares, as they come into view.
- `v2/maps/scene.js` draws what moves: water, falls, trees, grass that parts, fire, cloth, weather, and the things the story adds.
- `v2/maps/ink.js` holds the colours of each region and paints trees, buildings, rocks and crystals.

To move or add something, edit `plans.js` and run `node --import tsx --test tools/maps.test.ts tools/story.test.ts`. The tests fail if anything drawn can be stood in, if open ground is closed with nothing on it, or if a landmark cannot be reached. Walking off the end of a path travels to the next region.

The old map pictures in `v2/assets/hd/world` are kept but no longer loaded in the field.
