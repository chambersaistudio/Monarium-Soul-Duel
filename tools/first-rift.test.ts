import assert from "node:assert/strict";
import test from "node:test";

Object.assign(globalThis, {
  Image: class {},
  Audio: class { play() { return Promise.resolve(); } pause() {} },
  document: { addEventListener() {} },
});

test("the Bonder reaches each landmark in both directions on a touch-selected route", async () => {
  const { Field } = await import("../v2/field.js");
  const { LANDMARKS, canWalk } = await import("../v2/world-art.js");
  for (const fps of [30, 60, 120]) {
    for (const origin of Object.values(LANDMARKS)) {
      for (const destination of ["camp", "shrine", "arena"]) {
        let reached = "";
        const field = new Field(
          { ...origin, stage: 1 },
          {
            interact(name: string) {
              reached = name;
            },
            save() {},
          },
        );
        field.goto(destination);
        for (let tick = 0; tick < fps * 30 && !reached; tick++) {
          field.update(1 / fps, 0, 0);
          assert.ok(canWalk(field.pos.x, field.pos.y), "walked into scenery");
        }
        assert.equal(reached, destination);
      }
    }
  }
});

test("all starters finish a duel using their live moves, including a charged basic", async () => {
  const { Duel } = await import("../v2/duel.js");
  for (const [player, enemy] of [
    ["flarepaw", "droplet"],
    ["droplet", "sproutodon"],
    ["sproutodon", "flarepaw"],
  ]) {
    let result = "";
    const d = new Duel(player, enemy, "practice", {
      hint() {},
      finish(value: string) {
        result = value;
      },
    });
    const advance = (seconds: number) => {
      for (let i = 0; i < seconds * 60; i++) d.update(1 / 60);
    };
    d.beginCharge();
    advance(0.5);
    d.release();
    assert.equal(d.p.act.move, "heavy");
    advance(1.5);
    assert.ok(d.e.hp < d.e.max);
    assert.ok(d.move("cast"));
    assert.ok(d.aura < 85);
    advance(1.5);
    for (let n = 0; n < 16 && !result; n++) {
      d.move("strike");
      advance(0.95);
    }
    assert.equal(result, "win");
  }
});

test("an incoming telegraph can be guarded, a borrowed partner retains its own HP, and interrupted charges cancel", async () => {
  const { Duel } = await import("../v2/duel.js");
  const d = new Duel(
    "sproutodon",
    "droplet",
    "rival",
    { hint() {}, finish() {} },
    ["sproutodon", "flarepaw"],
  );
  d.beginCharge();
  d.cancelCharge();
  d.release();
  assert.equal(d.p.act, null);
  d.move("guard");
  d.guardHeld = true;
  for (let i = 0; i < 360; i++) d.update(1 / 60);
  assert.ok(d.p.hp < d.p.max && d.p.hp >= d.p.max - 3);
  assert.ok(d.sync > 38);
  d.guardHeld = false;
  for (let i = 0; i < 70; i++) d.update(1 / 60);
  const originalHP = d.p.hp;
  assert.ok(d.relay());
  assert.equal(d.p.id, "flarepaw");
  assert.equal(d.bench[0].hp, originalHP);
  assert.equal(d.relay(), false);
});

test("every HD animation ships complete, distinct cels on its registered transparent canvas", async () => {
  const { readFile } = await import("node:fs/promises");
  const { createHash } = await import("node:crypto");
  const { default: sharp } = await import("sharp");
  const {
    starters,
    playableBonders,
    bonderFrameCount,
    combatClips,
    followerClips,
    directions,
    MONARI_FRAME,
    BONDER_FRAME,
    celNumber,
  } = await import("../v2/cel-format.mjs");
  for (const id of [...starters, ...playableBonders]) {
    const human = playableBonders.includes(id);
    const { width, height } = human ? BONDER_FRAME : MONARI_FRAME;
    const root = "v2/assets/hd/" + (human ? "bonders/" : "") + id;
    for (const action of human
      ? directions
      : [...combatClips, ...followerClips]) {
      const hashes = new Set();
      for (let i = human ? 0 : 1; i <= (human ? bonderFrameCount(id, action) - 1 : 8); i++) {
        const bytes = await readFile(
          root + "/" + action + "/" + celNumber(i) + ".webp",
        );
        const metadata = await sharp(bytes).metadata();
        assert.deepEqual(
          [metadata.width, metadata.height, metadata.hasAlpha],
          [width, height, true],
          id + "/" + action,
        );
        hashes.add(createHash("sha256").update(bytes).digest("hex"));
      }
      assert.ok(
        hashes.size >= 4,
        id + "/" + action + " should contain a full motion",
      );
    }
  }
});

test("attack and walk drawing share the same ground and scale, including when facing left", async () => {
  const { drawCel, MONARI_FRAME } = await import("../v2/cel-format.mjs");
  const calls: unknown[][] = [];
  const ctx = {
    save() {},
    restore() {},
    translate(...a: number[]) {
      calls.push(a);
    },
    scale(...a: number[]) {
      calls.push(a);
    },
    drawImage(_: unknown, ...a: number[]) {
      calls.push(a);
    },
  };
  for (const facing of [-1, 1]) {
    calls.length = 0;
    for (const pose of ["idle", "strike", "signature", "walk"])
      drawCel(ctx, pose, MONARI_FRAME, 75, 120, 256, facing);
    for (let i = 0; i < 4; i++)
      assert.deepEqual(calls.slice(i * 3, i * 3 + 3), [
        [75, 120],
        [facing, 1],
        [-128, -225, 256, 256],
      ]);
  }
});

test("the starter and Bonder selection portraits are available at full resolution", async () => {
  const { default: sharp } = await import("sharp");
  const { starters, playableBonders, npcs } = await import(
    "../v2/cel-format.mjs"
  );
  for (const root of [
    ...starters,
    ...[...playableBonders, ...npcs].map((id) => "bonders/" + id),
  ]) {
    const meta = await sharp(
      "v2/assets/hd/" + root + "/portrait.webp",
    ).metadata();
    assert.deepEqual(
      [meta.width, meta.height, meta.hasAlpha],
      [512, 512, true],
      root,
    );
  }
});

test("old saves resume on walkable ground near their previous landmark", async () => {
  const { savedPosition } = await import("../v2/field.js");
  const { LANDMARKS, canWalk } = await import("../v2/world-art.js");
  assert.deepEqual(savedPosition({ x: 146, y: 352 }), LANDMARKS.spawn);
  for (const [x, y, point] of [
    [363, 316, LANDMARKS.crossing],
    [534, 172, LANDMARKS.shrine],
    [641, 338, LANDMARKS.arena],
  ] as const) {
    const position = savedPosition({ x, y });
    assert.ok(canWalk(position.x, position.y));
    assert.ok(Math.hypot(position.x - point.x, position.y - point.y) < 15);
    assert.deepEqual(
      savedPosition({ ...position, worldRevision: 2 }),
      position,
    );
  }
});

test("four techniques consume Aura, resist repeat inputs, and leave Soul Burst separate", async () => {
  const { Duel } = await import("../v2/duel.js");
  const { monari } = await import("../v2/data.js");
  for (const id of ["flarepaw", "droplet", "sproutodon"]) {
    assert.equal(monari[id].techniques.length, 4);
    for (let slot = 0; slot < 4; slot++) {
      const d = new Duel(id, "droplet", "practice", { hint() {}, finish() {} });
      const t = monari[id].techniques[slot];
      d.aura = t.cost - 1;
      assert.equal(d.move("tech" + slot), false);
      d.aura = 100;
      assert.equal(d.move("tech" + slot), true);
      assert.equal(d.aura, 100 - t.cost);
      assert.equal(d.p.act.technique.name, t.name);
      assert.equal(d.move("tech" + slot), false);
      for (let i = 0; i < 100; i++) d.update(1 / 60);
      assert.ok(d.e.hp < d.e.max);
      assert.equal(d.move("tech" + slot), false, "cooldown survives the animation");
      assert.equal(d.move("signature"), false);
      d.sync = 100;
      assert.equal(d.move("signature"), true);
      assert.equal(d.sync, 0);
    }
  }
});
