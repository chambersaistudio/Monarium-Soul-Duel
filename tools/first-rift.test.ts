import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

// Stable non-critical hits for animation regressions; odds are tested separately.
Math.random = () => .5;

Object.assign(globalThis, {
  Image: class {},
  Audio: class { play() { return Promise.resolve(); } pause() {} },
  document: { addEventListener() {} },
});

test("Amari gains Umbrelette without losing an existing team's progress; Field Bonders keep their choice", async () => {
  const { bindAmariPartner } = await import("../v2/bonder-partner.js");
  const { partnerRecord } = await import("../v2/progression.js");
  const original = partnerRecord("droplet", { level: 12, xp: 14, bondLevel: 5, bondXP: 22 });
  const save = { avatar: "amari", team: ["droplet"], active: "droplet", starter: "droplet", stage: 3, partners: { droplet: original } };
  bindAmariPartner(save);
  assert.deepEqual(save.team, ["umbrelette", "droplet"]);
  assert.equal(save.active, "umbrelette");
  assert.equal(save.starter, "umbrelette");
  assert.equal(save.stage, 3);
  assert.deepEqual(save.partners.droplet, original);
  const stable = structuredClone(save);
  bindAmariPartner(save);
  assert.deepEqual(save, stable);
  const player = { avatar: "player", team: [], active: null, starter: null, stage: 0, partners: {} };
  bindAmariPartner(player);
  assert.equal(player.stage, 0);
  assert.deepEqual(player.team, []);
});

test("all expansion fighters can use each equipped technique with finite combat outcomes", async () => {
  const { Duel } = await import("../v2/duel.js");
  const { expansionIds } = await import("../v2/expansion-data.js");
  const { monari, starterIds, rivalPick } = await import("../v2/data.js");
  const { moveType } = await import("../v2/move-type.js");
  assert.deepEqual(starterIds, ["flarepaw", "droplet", "sproutodon"]);
  for (const id of expansionIds) {
    for (let slot = 0; slot < 4; slot++) {
      const duel = new Duel(id, rivalPick(id), "practice", { hint() {}, finish() {} });
      duel.aura = 100; duel.ai = Infinity;
      // A counter is thrown at someone who has come close.
      const type = moveType(monari[id], monari[id].techniques[slot]);
      if (type === "stand") duel.e.x = duel.e.homeX = .46;
      const before = duel.e.hp;
      assert.equal(duel.move("tech" + slot), true, `${id}/${slot}`);
      for (let tick = 0; tick < 180; tick++) duel.update(1 / 60);
      assert.ok(Number.isFinite(duel.e.hp));
      if (type !== "guard") assert.ok(duel.e.hp < before, `${id}/${slot} did not hit`);
      assert.ok(monari[id].techniques[slot].level <= 10);
    }
  }
});

test("Amari source manifest matches the installed walk and run cycles", async () => {
  const { bonderClips, bonderFrameCount } = await import("../v2/cel-format.mjs");
  const source = JSON.parse(await readFile("tools/hd-art/bonders/seedance-locomotion/frames.json", "utf8"));
  const installed = JSON.parse(await readFile("v2/assets/hd/bonders/amari/locomotion.json", "utf8"));
  assert.deepEqual(installed, source);
  for (const clip of bonderClips("amari")) {
    assert.equal(installed.clips[clip].frames + 1, bonderFrameCount("amari", clip), clip);
    assert.equal(installed.clips[clip].source_frames.length, installed.clips[clip].frames, clip);
  }
});

test("the Bonder reaches each landmark in both directions on an objective route", async () => {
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

test("run changes travel speed without diagonal boosts, stuck input or path overshoot", async () => {
  const { Field } = await import("../v2/field.js");
  const { LANDMARKS, canWalk } = await import("../v2/world-art.js");
  const events = { save() {}, interact() {} };
  for (const fps of [30, 60, 120]) {
    const walk = new Field({ avatar: "amari", stage: 1, ...LANDMARKS.spawn }, events);
    const run = new Field({ avatar: "amari", stage: 1, ...LANDMARKS.spawn }, events);
    for (let n = 0; n < fps / 4; n++) {
      walk.update(1 / fps, 1, 0, false);
      run.update(1 / fps, 1, 0, true);
    }
    assert.ok(run.walked > walk.walked * 1.7);
    const before = run.walked;
    run.update(.01, 1, 0, false);
    assert.ok(Math.abs(run.walked - before - .68) < .001);
    assert.equal(run.gait, "walk");
    const diagonal = new Field({ avatar: "amari", stage: 1, ...LANDMARKS.spawn }, events);
    diagonal.update(.01, 1, 1, true);
    assert.ok(Math.abs(diagonal.walked - 1.16) < .001);
    for (const destination of ["camp", "shrine", "arena"]) {
      let reached = "";
      const f = new Field({ avatar: "amari", stage: 1, ...LANDMARKS.spawn }, {
        save() {}, interact(name: string) { reached = name; },
      });
      f.goto(destination);
      for (let tick = 0; tick < fps * 30 && !reached; tick++) {
        f.update(1 / fps, 0, 0, true);
        assert.ok(canWalk(f.pos.x, f.pos.y));
      }
      assert.equal(reached, destination);
    }
  }
});

test("thumb steering ignores other fingers, clamps the handle and resets on release or interruption", async () => {
  const { Thumbstick } = await import("../v2/joystick.js");
  const stick = new Thumbstick();
  const bounds = { left: 10, top: 20, width: 140, height: 140 };
  assert.ok(stick.begin(1, 80, 90, bounds));
  stick.move(1, 83, 92);
  assert.equal(stick.x, 0, "small center movements must not drift");
  assert.equal(stick.y, 0);
  stick.move(1, 400, 410);
  assert.ok(Math.abs(Math.hypot(stick.x, stick.y) - 1) < 1e-10);
  assert.ok(Math.hypot(stick.offsetX, stick.offsetY) <= 140 * .27 + 1e-10);
  assert.equal(stick.begin(2, 10, 20, bounds), false, "Run finger must not steal steering");
  assert.equal(stick.move(2, 10, 20), false);
  assert.equal(stick.end(2), false);
  assert.ok(stick.x > 0 && stick.y > 0);
  stick.move(1, 30, 90);
  assert.equal(stick.x, -1, "direction can change during one drag");
  assert.equal(stick.y, 0);
  assert.ok(stick.end(1));
  assert.equal(stick.x, 0);
  assert.equal(stick.offsetX, 0);
  stick.begin(3, 30, 90, bounds);
  stick.reset();
  assert.equal(stick.move(3, 30, 90), false, "a canceled touch cannot restart movement");
  assert.equal(stick.id, null);
});

test("manual steering cancels objective travel and stops on release, while objectives can restart", async () => {
  const { Field } = await import("../v2/field.js");
  const { LANDMARKS } = await import("../v2/world-art.js");
  const { Thumbstick } = await import("../v2/joystick.js");
  const field = new Field({ avatar: "amari", stage: 1, ...LANDMARKS.spawn }, { save() {}, interact() {} });
  field.goto("arena");
  assert.ok(field.route.length);
  const stick = new Thumbstick();
  stick.begin(1, 70, 70, { left: 0, top: 0, width: 140, height: 140 });
  field.cancelRoute();
  const before = { ...field.pos };
  field.update(.1, stick.x, stick.y);
  assert.deepEqual(field.pos, before, "touching the neutral stick stops auto travel");
  stick.move(1, 100, 100);
  field.update(.1, stick.x, stick.y);
  assert.ok(Math.abs(field.walked - 6.8) < 1e-8, "diagonal steering keeps walking speed");
  stick.end(1);
  const stopped = { ...field.pos };
  for (let i = 0; i < 60; i++) field.update(1 / 60, stick.x, stick.y);
  assert.deepEqual(field.pos, stopped);
  assert.equal(field.pending, null);
  field.goto("arena");
  assert.ok(field.route.length, "objective navigation remains available");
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
    d.ai = Infinity; // Isolate the animation/cost contract; AI rules have separate tests.
    // Flarepaw's charged palm is a counter: it needs someone to come close.
    d.e.x = d.e.homeX = .46;
    d.beginCharge();
    advance(0.5);
    d.release();
    assert.equal(d.p.act.move, "heavy");
    advance(2);
    assert.ok(d.e.hp < d.e.max);
    assert.ok(d.move("cast"));
    assert.ok(d.aura < d.p.auraMax);
    advance(2.3);
    for (let n = 0; n < 30 && !result; n++) {
      // The same tap over and over does less and less, so mix something in.
      if (n % 3 === 2) { d.move("step"); advance(0.6); }
      d.move("strike");
      advance(1.4);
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
  d.started = true;
  while (!d.tell) d.update(1 / 120);
  d.move("guard");
  d.guardHeld = true;
  for (let i = 0; i < 300 && d.p.hp === d.p.max; i++) d.update(1 / 120);
  assert.ok(d.p.hp < d.p.max && d.p.hp >= d.p.max - 8);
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
    combatMonari,
    combatSkins,
    walkingMonari,
    playableBonders,
    bonderFrameCount,
    combatClips,
    followerClips,
    bonderClips,
    MONARI_FRAME,
    BONDER_FRAME,
    celNumber,
  } = await import("../v2/cel-format.mjs");
  for (const id of [...combatMonari, ...combatSkins, ...playableBonders]) {
    const human = playableBonders.includes(id);
    const { width, height } = human ? BONDER_FRAME : MONARI_FRAME;
    const root = "v2/assets/hd/" + (human ? "bonders/" : "") + id;
    for (const action of human
      ? bonderClips(id)
      : [...combatClips, ...(walkingMonari.includes(id) ? followerClips : [])]) {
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

test("the Monari and Bonder selection portraits are available at full resolution", async () => {
  const { default: sharp } = await import("sharp");
  const { combatMonari, playableBonders, npcs } = await import(
    "../v2/cel-format.mjs"
  );
  for (const root of [
    ...combatMonari,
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
      savedPosition({ ...position, worldRevision: 3 }),
      position,
    );
  }
});

test("four techniques consume Aura, resist repeat inputs, and leave Soul Burst separate", async () => {
  const { Duel } = await import("../v2/duel.js");
  const { moveType } = await import("../v2/move-type.js");
  const { monari } = await import("../v2/data.js");
  for (const id of ["flarepaw", "droplet", "sproutodon"]) {
    assert.equal(monari[id].techniques.length, 4);
    for (let slot = 0; slot < 4; slot++) {
      const d = new Duel(id, "droplet", "practice", { hint() {}, finish() {} });
      const t = monari[id].techniques[slot];
      d.ai = Infinity;
      d.aura = t.cost - 1;
      assert.equal(d.move("tech" + slot), false);
      d.aura = 100;
      assert.equal(d.move("tech" + slot), true);
      assert.equal(d.aura, 100 - t.cost);
      assert.equal(d.p.act.technique.name, t.name);
      assert.equal(d.move("tech" + slot), false);
      for (let i = 0; i < 100; i++) d.update(1 / 60);
      if (moveType(monari[id], t) === "stand") assert.equal(d.e.hp, d.e.max, "a counter cannot hit across the arena");
      else assert.ok(d.e.hp < d.e.max, `${id}/${slot}`);
      assert.equal(d.move("tech" + slot), false, "cooldown survives the animation");
      assert.equal(d.move("signature"), false);
      for (let i = 0; i < 180 && !d.ready(d.p); i++) d.update(1 / 60);
      d.sync = 100;
      assert.equal(d.move("signature"), true);
      assert.equal(d.sync, 0);
    }
  }
});

test("palm combinations distribute one move budget across actual contacts", async () => {
  const { Duel } = await import("../v2/duel.js");
  for (const input of ["strike", "tech0", "tech2", "tech3"]) {
    const d = new Duel("flarepaw", "droplet", "practice", { hint() {}, finish() {} });
    d.ai = Infinity; d.aura = 100;
    assert.ok(d.move(input));
    const act = d.p.act, hp = d.e.hp;
    const cost = act.technique?.cost ?? 0, power = act.technique?.power ?? 11;
    assert.equal(d.aura, 100 - cost);
    for (let i = 0; i < 180; i++) d.update(1 / 60);
    const lost = hp - d.e.hp;
    assert.ok(lost > 0 && lost < power * 1.5, `one damage budget, ${input}: ${lost}`);
    assert.equal(d.p.contribution, 1, "combo cannot multiply progression rewards");
    assert.equal(d.sync, 38 + (input === "strike" ? 8 : 14));
    const after = d.e.hp;
    for (let i = 0; i < 120; i++) d.update(1 / 60);
    assert.equal(d.e.hp, after, "no delayed duplicate damage");
  }
});
