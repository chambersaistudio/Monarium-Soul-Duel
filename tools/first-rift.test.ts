import assert from "node:assert/strict";
import test from "node:test";

Object.assign(globalThis, {
  Image: class {},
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
