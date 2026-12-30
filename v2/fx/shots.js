// Blasts in flight, shared by the whole roster: Fire Breath is Fire Breath
// whoever breathes it. Each element has its own look, and a bolt, a pair, a
// wave and a breath of the same element never look alike. What makes a move
// personal is the body that throws it (choreo-tracks.js), not the effect.
// Drawn at the collision-owned position; 1 unit is the blast's own radius and
// +x is the way it flies.
import { fromLines } from "../new-lines.js";
import { ELEMENTS, zigzag as bolts } from "./elements.js";
import { drawWebShot } from "./webs.js";
import { TAU, mix, rand, diamond, ringStroke, softDisc } from "./kit.js";

// A native move wears its species' flavour of the element; a learned move uses
// the element's common look.
const STYLE = { flarepaw: "lava", sproutodon: "leaf", droplet: "water",  voltkit: "thunder", pangnor: "thunder", pufflet: "wind", uvee: "cosmic", nimbli: "cosmic", glintcub: "light", sparail: "steel", zapolotl: "storm", budzap: "petal", bloomfawn: "flower", duskhare: "shadow", lavyke: "lava", ...fromLines(line => line.look.style) };
// The element each Monari's own palette and shot style belong to.
export const HOME = {uvee:'cosmic',umbrelette:'dark',miko:'neutral',voltkit:'thunder',pangnor:'steel',pufflet:'wind',flarepaw:'fire',droplet:'water',sproutodon:'flora',sparail:'steel',budzap:'flora',bloomfawn:'flora',duskhare:'dark',chipcub:'stone',glintcub:'light',lavyke:'fire',nimbli:'cosmic',zapolotl:'water',lambeau:'water',...fromLines(line=>line.look.home)};
// Living crystal: their Stone and home moves are cut gems, never rocks.
export const GEM = new Set(Object.keys(fromLines(line => line)).filter(id => fromLines(line => line.look.style)[id] === "crystal"));
const ELEMENT = { fire: "lava", water: "water", flora: "leaf", wind: "wind", thunder: "thunder", stone: "stone", steel: "steel", light: "light", dark: "shadow", cosmic: "cosmic", ice: "ice", neutral: "aura" };
// Which big effects (elements.js) a style draws with, for the motions it has there.
const FAMILY = { lava: "fire", water: "water", thunder: "thunder", ice: "ice", wind: "wind", light: "light", shadow: "dark", cosmic: "cosmic", leaf: "flora", flower: "flora", petal: "flora", storm: "water", aura: "neutral", stone: "stone", steel: "steel" };
export const hasShotArt = id => Object.hasOwn(STYLE, id);

function star(c, points, outer, inner, color, turn = 0) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) { const r = i % 2 ? inner : outer, a = turn + i * Math.PI / points; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fillStyle = color; c.fill();
}
function disc(c, x, y, rx, ry, color) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = color; c.fill(); }
// A crescent wall pushing forward: the shape every "wave" move shares.
function crest(c, x, height, depth, color) {
  c.beginPath(); c.moveTo(x - depth * .9, -height); c.quadraticCurveTo(x + depth * 1.5, 0, x - depth * .9, height); c.quadraticCurveTo(x + depth * .35, 0, x - depth * .9, -height); c.fillStyle = color; c.fill();
}
function zigzag(c, x0, y0, x1, y1, seed, width, color, sway = .28) {
  const dx = x1 - x0, dy = y1 - y0, length = Math.hypot(dx, dy) || 1;
  c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i < 6; i++) { const off = (rand(i, seed) - .5) * 2 * sway * (i % 2 ? 1 : -1); c.lineTo(mix(x0, x1, i / 6) - dy / length * off, mix(y0, y1, i / 6) + dx / length * off); }
  c.lineTo(x1, y1); c.strokeStyle = color; c.lineWidth = width; c.lineJoin = "round"; c.lineCap = "round"; c.stroke();
}
function trail(c, p, time, count, draw) { for (let i = count; i >= 1; i--) { c.save(); c.globalAlpha *= 1 - i / (count + 1.5); c.translate(-i * .62, Math.sin(time * 13 + i * 1.7) * .22); draw(i); c.restore(); } }

// Ghost fire is always the same hot pink, and every flame has a face.
function wisp(c, x, y, r, time, grin = true) {
  const sway = Math.sin(time * 15 + x) * .16;
  c.save(); c.translate(x, y); c.lineJoin = "round";
  for (const [k, color] of [[1.18, "#3a0a2c"], [1, "#ff2e84"], [.62, "#ff8fc0"]]) {
    c.beginPath(); c.moveTo(r * .95 * k, 0); c.bezierCurveTo(r * .9 * k, -r * .95 * k, -r * .5 * k, -r * k, -r * 1.1 * k, -r * (.45 + sway) * k); c.quadraticCurveTo(-r * 1.7 * k, -r * (.2 - sway) * k, -r * 2.2 * k, r * sway * 2 * k);
    c.quadraticCurveTo(-r * 1.4 * k, r * .15 * k, -r * 1.25 * k, r * .5 * k); c.bezierCurveTo(-r * .5 * k, r * k, r * .9 * k, r * .95 * k, r * .95 * k, 0); c.fillStyle = color; c.fill();
  }
  if (grin) { c.fillStyle = "#fff"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(r * (.05 + s * .12), -r * .42); c.lineTo(r * (.18 + s * .34), -r * .22); c.quadraticCurveTo(r * (.12 + s * .30), r * .10, r * (.10 + s * .14), -r * .06); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(r * .16, r * .12, r * .34, .15, Math.PI - .15); c.closePath(); c.fill(); }
  c.restore();
}
const DRAW = {
  wisp(c, p, m, time) {
    softDisc(c, 0, 0, 2, "#ff2e84", .5);
    if (m === "wave") { crest(c, .30, 1.7, .60, "#3a0a2c"); crest(c, .42, 1.5, .44, "#ff2e84"); for (let i = 0; i < 3; i++) wisp(c, .55 - Math.abs(i - 1) * .35, (i - 1) * .95, .46, time + i); return; }
    for (let i = 3; i >= 1; i--) { c.save(); c.globalAlpha *= .8 - i * .18; wisp(c, -i * .75, Math.sin(time * 13 + i * 1.6) * .28, .5 - i * .10, time + i, false); c.restore(); }
    wisp(c, 0, 0, m === "twins" ? .92 : 1.12, time);
  },
  thunder(c, p, m, time) {
    const beat = Math.floor(time * 24);
    softDisc(c, 0, 0, 2.1, p.mid, .55);
    if (m === "wave") { crest(c, .3, 1.7, .55, p.mid); crest(c, .42, 1.35, .30, p.white); for (let i = 0; i < 3; i++) zigzag(c, .3, -1.4 + i * 1.4, -1.5, -1 + i, beat + i, .12, p.light); return; }
    if (m === "twins") {
      disc(c, 0, 0, .72, .72, p.mid); disc(c, .08, -.08, .46, .46, p.white);
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + time * 5; zigzag(c, Math.cos(a) * .55, Math.sin(a) * .55, Math.cos(a) * 1.35, Math.sin(a) * 1.35, beat + i, .12, i % 2 ? p.light : p.white, .20); }
      return;
    }
    // A thrown lightning bolt, point first.
    zigzag(c, -2.7, .25, -.5, 0, beat, .20, p.light, .45); zigzag(c, -2.2, -.3, -.4, 0, beat + 3, .12, p.white, .4);
    for (const [k, color] of [[1.18, p.dark], [1, p.mid], [.58, p.white]]) { c.beginPath(); for (const [x, y] of [[1.55, 0], [.15, -.62], [.28, -.20], [-1.25, -.42], [-.10, .16], [-.25, .60]]) c.lineTo(x * k, y * k); c.closePath(); c.fillStyle = color; c.fill(); }
  },
  wind(c, p, m, time) {
    if (m === "wave") {
      // A gale front: a tall curved wall, curls rolling off both ends, and long torn streaks behind it.
      softDisc(c, -.3, 0, 2.7, p.light, .40);
      for (let i = 0; i < 9; i++) { const y = -1.9 + i * .475, u = (time * 2.6 + rand(i, 5)) % 1; c.save(); c.globalAlpha *= .85 * (1 - u); diamond(c, -.6 - u * 2.6, y, 0, 1.05, .055, i % 2 ? p.white : p.mid); c.restore(); }
      for (let i = 2; i >= 0; i--) { c.save(); c.globalAlpha *= 1 - i * .25; crest(c, .60 - i * .78, 2.35 - i * .34, .80, i % 2 ? p.light : p.mid); crest(c, .74 - i * .78, 1.8 - i * .30, .34, p.white); c.restore(); }
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) ringStroke(c, -.35 - i * .85, s * (1.75 - i * .45), .46 - i * .10, .46 - i * .10, i ? p.light : p.white, .15, s * time * 13 + i, s * time * 13 + i + 4.3);
      return;
    }
    const small = m === "twins";
    softDisc(c, 0, 0, 1.6, p.light, .5);
    for (let i = 0; i < (small ? 5 : 4); i++) {
      // Little twister for pairs; a corkscrew of breath for the single puff.
      if (small) { const y = -1 + i * .5, r = .95 - i * .17; ringStroke(c, Math.sin(time * 14 + i) * .12, y, r, r * .32, i % 2 ? p.white : p.mid, .20, time * 14 + i, time * 14 + i + 4.6); }
      else { const x = .55 - i * .72, r = .95 - i * .16; ringStroke(c, x, Math.sin(time * 12 + i) * .1, r * .42, r, i % 2 ? p.white : p.mid, .20, time * 15 + i * .9, time * 15 + i * .9 + 4.8); }
    }
  },
  cosmic(c, p, m, time) {
    softDisc(c, 0, 0, 2, p.mid, .55);
    if (m === "wave") { crest(c, .35, 1.75, .66, p.dark); crest(c, .45, 1.55, .48, p.mid); crest(c, .58, 1.15, .22, p.white); for (let i = 0; i < 4; i++) { c.save(); c.translate(-.5 - i * .45, Math.sin(time * 5 + i * 2) * 1); star(c, 4, .30, .08, i % 2 ? p.white : p.light, time * 3); c.restore(); } return; }
    if (m === "twins") {
      // A small moon with a companion mote in orbit.
      disc(c, 0, 0, .66, .66, p.mid); disc(c, .14, -.14, .40, .40, p.light); disc(c, .22, -.22, .16, .16, p.white);
      const a = time * 8; ringStroke(c, 0, 0, 1.15, .42, p.light, .08); disc(c, Math.cos(a) * 1.15, Math.sin(a) * .42, .20, .20, p.white);
      return;
    }
    trail(c, p, time, 4, i => star(c, 4, .52 - i * .07, .13, i % 2 ? p.light : p.mid, time * 2 + i));
    star(c, 4, 1.45, .36, p.mid, Math.sin(time * 5) * .10); star(c, 4, .95, .26, p.white, Math.sin(time * 5) * .10);
  },
  // Cut crystal: long two-tone facets that catch a different colour as they turn.
  crystal(c, p, m, time) {
    const TOP = ["#f4f9ff", "#ffe0f7", "#d8f3ff"], LOW = ["#8fb0ff", "#b78cff", "#74d6ff"];
    const gem = (x, y, l, w, turn, i) => {
      const n = (i + Math.floor(time * 9)) % 3; c.save(); c.translate(x, y); c.rotate(turn); c.lineJoin = "round";
      c.beginPath(); c.moveTo(l, 0); c.lineTo(l * .30, -w); c.lineTo(-l, 0); c.lineTo(l * .30, w); c.closePath(); c.strokeStyle = p.deep; c.lineWidth = .26 * w + .06; c.stroke();
      for (const [side, color] of [[-1, TOP[n]], [1, LOW[n]]]) { c.beginPath(); c.moveTo(l, 0); c.lineTo(l * .30, w * side); c.lineTo(-l, 0); c.closePath(); c.fillStyle = color; c.fill(); }
      c.beginPath(); c.moveTo(l, 0); c.lineTo(l * .22, w * .34); c.lineTo(-l, 0); c.lineTo(l * .22, -w * .40); c.closePath(); c.fillStyle = "#ffffffb8"; c.fill(); c.restore();
    };
    softDisc(c, .1, 0, 1.9, p.mid, .45);
    if (m === "wave") { for (let i = 0; i < 7; i++) gem(-Math.abs(i - 3) * .24, (i - 3) * .52, .95, .22, (i - 3) * .10, i); return; }
    if (m === "twins") { gem(-1.35, Math.sin(time * 12) * .30, .40, .13, 0, 1); gem(.15, 0, 1.15, .42, Math.sin(time * 9) * .08, 0); return; }
    for (let i = 0; i < 4; i++) gem(-1.1 - i * .55, Math.sin(time * 11 + i * 1.9) * .46, .42 - i * .06, .14, Math.sin(time * 8 + i) * .3, i + 1);
    gem(-.35, -.46, .75, .20, .07, 2); gem(-.35, .46, .75, .20, -.07, 1); gem(.35, 0, 1.45, .46, 0, 0);
  },
  light(c, p, m, time) {
    softDisc(c, 0, 0, 2.2, p.light, .65);
    if (m === "twins") { c.save(); c.rotate(Math.sin(time * 6) * .25); for (const [k, color] of [[1.1, p.dark], [.94, p.mid], [.5, p.white]]) { c.beginPath(); c.moveTo(1.15 * k, 0); c.lineTo(0, .72 * k); c.lineTo(-1.15 * k, 0); c.lineTo(0, -.72 * k); c.closePath(); c.fillStyle = color; c.fill(); } c.restore(); for (let i = 0; i < 3; i++) diamond(c, -1.3 - i * .5, (i - 1) * .35, 0, .45, .07, p.light); return; }
    trail(c, p, time, 4, i => star(c, 5, .60 - i * .08, .26 - i * .03, i % 2 ? p.light : p.mid, -time * 6));
    star(c, 5, 1.25, .56, p.dark, time * 7); star(c, 5, 1.08, .50, p.mid, time * 7); star(c, 5, .60, .29, p.white, time * 7);
  },
  steel(c, p, m, time) {
    const quills = m === "twins" ? 1 : 3;
    for (let i = 0; i < quills; i++) {
      c.save(); c.translate(-Math.abs(i - 1) * .5, (i - (quills - 1) / 2) * .78); c.rotate((i - (quills - 1) / 2) * .10 + Math.sin(time * 16 + i) * .05);
      diamond(c, -1.7, 0, 0, .7, .05, p.light);
      c.beginPath(); c.moveTo(1.35, 0); c.quadraticCurveTo(.1, -.46, -1.05, -.20); c.lineTo(-.80, 0); c.lineTo(-1.05, .20); c.quadraticCurveTo(.1, .46, 1.35, 0); c.fillStyle = p.dark; c.fill();
      c.beginPath(); c.moveTo(1.2, 0); c.quadraticCurveTo(.1, -.34, -.86, -.12); c.lineTo(-.7, 0); c.closePath(); c.fillStyle = p.light; c.fill();
      c.beginPath(); c.moveTo(1.1, 0); c.lineTo(-.95, 0); c.strokeStyle = p.white; c.lineWidth = .07; c.stroke(); c.restore();
    }
  },
  storm(c, p, m, time, tools) {
    const beat = Math.floor(time * 22);
    if (m === "wave") {
      crest(c, .35, 1.7, .85, p.dark); crest(c, .45, 1.45, .62, p.mid); crest(c, .66, 1, .28, p.white);
      for (let i = 0; i < 5; i++) tools.bubble(c, -.3 - i * .38, Math.sin(time * 9 + i * 1.9) * 1.1, .24 - i * .02, p);
      zigzag(c, .4, -1.3, .1, 1.3, beat, .12, "#fff7ad", .4); return;
    }
    if (m === "twins") { disc(c, 0, 0, .95, .95, p.dark); disc(c, 0, 0, .80, .80, p.mid); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + time * 6; zigzag(c, 0, 0, Math.cos(a) * 1.25, Math.sin(a) * 1.25, beat + i, .13, i % 2 ? "#fff7ad" : p.white, .25); } disc(c, 0, 0, .28, .28, p.white); return; }
    for (let i = 5; i >= 1; i--) tools.bubble(c, -i * .52, Math.sin(time * 15 + i * 1.3) * .36, .44 - i * .055, p);
    c.beginPath(); c.moveTo(1.35, 0); c.bezierCurveTo(.7, -1, -1, -.9, -1, 0); c.bezierCurveTo(-1, .9, .7, 1, 1.35, 0); c.fillStyle = p.mid; c.fill(); disc(c, .15, -.18, .55, .32, p.white); zigzag(c, -.9, .3, .9, .1, beat, .12, "#fff7ad", .3);
  },
  petal(c, p, m, time, tools) {
    const beat = Math.floor(time * 22);
    if (m === "wave") { for (let i = 0; i < 9; i++) { const a = -1.25 + i * .31; tools.leaf(c, Math.cos(a) * 1.05 - .35, Math.sin(a) * 1.65, .85, a + .9, p); } for (let i = 0; i < 2; i++) zigzag(c, .1, -1.5, .1, 1.5, beat + i, .10, p.white, .5); return; }
    if (m === "twins") { for (let i = 0; i < 4; i++) tools.leaf(c, 0, 0, 1.3, time * 9 + i * TAU / 4, p); disc(c, 0, 0, .30, .30, p.white); zigzag(c, -1.6, .3, -.3, 0, beat, .10, p.white); return; }
    trail(c, p, time, 4, i => tools.leaf(c, 0, 0, .75 - i * .08, time * 6 + i, p));
    disc(c, 0, 0, .74, .62, p.dark); disc(c, .10, -.08, .55, .44, p.light); disc(c, .22, -.14, .22, .16, p.white);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + time * 7; zigzag(c, Math.cos(a) * .5, Math.sin(a) * .5, Math.cos(a) * 1.2, Math.sin(a) * 1.2, beat + i, .10, p.white, .2); }
  },
  leaf(c, p, m, time, tools) {
    if (m === "wave") { for (let i = 0; i < 9; i++) { const a = -1.25 + i * .31; tools.leaf(c, Math.cos(a) * 1.05 - .35, Math.sin(a) * 1.65, .95, a + .9, p); } crest(c, .75, 1.3, .22, p.white); return; }
    if (m === "twins") { for (let i = 0; i < 4; i++) tools.leaf(c, 0, 0, 1.3, time * 9 + i * TAU / 4, p); disc(c, 0, 0, .28, .28, p.light); return; }
    trail(c, p, time, 4, i => tools.leaf(c, 0, 0, .8 - i * .08, time * 6 + i, p));
    disc(c, 0, 0, .80, .66, p.dark); disc(c, .10, -.08, .60, .48, p.mid); disc(c, .22, -.16, .30, .20, p.light);
    tools.leaf(c, -.55, -.42, .8, -.5, p); tools.leaf(c, -.55, .42, .8, .5, p);
  },
  flower(c, p, m, time, tools) {
    const bloom = (size, turn) => { for (let i = 0; i < 5; i++) { const a = turn + i * TAU / 5; disc(c, Math.cos(a) * size * .55, Math.sin(a) * size * .55, size * .42, size * .42, i % 2 ? "#ffb7cf" : "#ff9dbd"); } disc(c, 0, 0, size * .30, size * .30, "#fff3b0"); };
    if (m === "wave") { crest(c, .30, 1.7, .60, p.mid); crest(c, .42, 1.25, .28, p.white); for (let i = 0; i < 5; i++) { c.save(); c.translate(-.15 - Math.abs(i - 2) * .32, (i - 2) * .66); bloom(.50, time * 4 + i); c.restore(); } return; }
    if (m === "twins") { for (let i = 0; i < 6; i++) { const a = time * 8 + i * TAU / 6, r = .55 + i * .11; c.save(); c.translate(Math.cos(a) * r - i * .10, Math.sin(a) * r); c.rotate(a); disc(c, 0, 0, .36, .19, i % 2 ? "#ffb7cf" : "#ffd6e3"); c.restore(); } disc(c, 0, 0, .22, .22, "#fff3b0"); return; }
    trail(c, p, time, 3, i => tools.leaf(c, 0, 0, .7, time * 5 + i, p)); bloom(1.15, time * 4);
  },
  shadow(c, p, m, time) {
    softDisc(c, 0, 0, 2, p.dark, .7);
    if (m === "wave") { crest(c, .3, 1.75, .75, p.deep); crest(c, .42, 1.45, .46, p.mid); crest(c, .56, 1, .18, p.light); return; }
    for (let i = 5; i >= 1; i--) { c.save(); c.globalAlpha *= .75; disc(c, -i * .48, Math.sin(time * 14 + i * 1.4) * .22, .62 - i * .08, .42 - i * .05, i % 2 ? p.dark : p.deep); c.restore(); }
    disc(c, 0, 0, 1.0, .92, p.mid); disc(c, .04, 0, .84, .78, p.deep);
    for (let i = 0; i < 2; i++) ringStroke(c, .04, 0, .55 + i * .55, .30 + i * .42, p.light, .10, time * 11 + i * 2, time * 11 + i * 2 + 2.6);
    disc(c, .24, -.16, .16, .10, p.white);
  },
  water(c, p, m, time, tools) {
    if (m === "wave") { crest(c, .35, 1.7, .85, p.dark); crest(c, .45, 1.45, .62, p.mid); crest(c, .66, 1, .28, p.white); for (let i = 0; i < 6; i++) tools.bubble(c, -.3 - i * .36, Math.sin(time * 9 + i * 1.9) * 1.1, .26 - i * .02, p); return; }
    if (m === "twins") { tools.bubble(c, 0, 0, 1, p); for (let i = 0; i < 3; i++) tools.bubble(c, -.9 - i * .5, Math.sin(time * 12 + i) * .4, .34 - i * .07, p); return; }
    for (let i = 5; i >= 1; i--) tools.bubble(c, -i * .5, Math.sin(time * 15 + i * 1.3) * .34, .44 - i * .055, p);
    c.beginPath(); c.moveTo(1.4, 0); c.bezierCurveTo(.7, -1, -1, -.9, -1, 0); c.bezierCurveTo(-1, .9, .7, 1, 1.4, 0); c.fillStyle = p.mid; c.fill(); disc(c, .15, -.20, .58, .32, p.white);
  },
  stone(c, p, m, time) {
    const rock = (x, y, r, turn) => { c.save(); c.translate(x, y); c.rotate(turn); star(c, 4, r, r * .80, p.dark); star(c, 4, r * .84, r * .66, p.mid); c.translate(-r * .15, -r * .2); star(c, 3, r * .42, r * .26, p.light); c.restore(); };
    if (m === "wave") { for (let i = 0; i < 7; i++) rock(-.2 - Math.abs(i - 3) * .24, (i - 3) * .52, .42 + .10 * rand(i, 3), time * 5 + i); return; }
    if (m === "twins") { rock(0, 0, 1, time * 7); rock(-1.2, .3, .40, time * 9); return; }
    rock(.2, 0, .86, time * 6); rock(-.75, -.45, .52, -time * 8); rock(-1.05, .42, .44, time * 9);
    for (let i = 0; i < 4; i++) disc(c, -1.5 - i * .4, Math.sin(time * 10 + i) * .4, .12, .12, p.light);
  },
  ice(c, p, m, time) {
    const spike = (x, y, l, w, turn) => { c.save(); c.translate(x, y); c.rotate(turn); diamond(c, 0, 0, 0, l, w, p.mid); diamond(c, .06, -w * .15, 0, l * .72, w * .42, p.white); c.restore(); };
    softDisc(c, 0, 0, 1.9, p.light, .45);
    if (m === "wave") { for (let i = 0; i < 7; i++) spike(-.1 - Math.abs(i - 3) * .22, (i - 3) * .50, .95, .22, (i - 3) * .10); return; }
    if (m === "twins") { c.save(); c.rotate(time * 5); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; diamond(c, Math.cos(a) * .55, Math.sin(a) * .55, a, .52, .14, i % 2 ? p.white : p.mid); } c.restore(); disc(c, 0, 0, .28, .28, p.white); return; }
    spike(.2, 0, 1.35, .42, 0); spike(-.7, -.42, .8, .20, .12); spike(-.7, .42, .8, .20, -.12);
  },
  aura(c, p, m, time) {
    softDisc(c, 0, 0, 2, p.light, .55);
    if (m === "wave") { crest(c, .35, 1.7, .60, p.mid); crest(c, .46, 1.35, .32, p.white); return; }
    if (m === "twins") { disc(c, 0, 0, .74, .74, p.mid); disc(c, .10, -.10, .46, .46, p.white); ringStroke(c, 0, 0, 1.05, 1.05, p.light, .10, time * 9, time * 9 + 3.8); return; }
    // A knuckle-first shock: a blunt front with the air folding back around it.
    for (let i = 3; i >= 1; i--) { c.save(); c.globalAlpha *= .8 - i * .18; ringStroke(c, -.35 - i * .55, 0, .26, .92 - i * .16, i % 2 ? p.mid : p.light, .16, -1.5, 1.5); c.restore(); }
    for (const [k, color] of [[1.1, p.dark], [.96, p.mid], [.56, p.white]]) { c.beginPath(); c.moveTo(-.75 * k, -.45 * k); c.quadraticCurveTo(.2 * k, -.95 * k, .75 * k, -.62 * k); c.quadraticCurveTo(1.15 * k, 0, .75 * k, .62 * k); c.quadraticCurveTo(.2 * k, .95 * k, -.75 * k, .45 * k); c.quadraticCurveTo(-.45 * k, 0, -.75 * k, -.45 * k); c.fillStyle = color; c.fill(); }
  },
  lava(c, p, m, time, tools, flown) {
    if (m === "wave") { for (let i = 0; i < 6; i++) tools.flame(c, .3 - Math.abs(i - 2.5) * .22, (i - 2.5) * .60, .95, 0, p, Math.sin(time * 18 + i)); return; }
    // The stream stretches from the jaws and thins back toward them.
    if (m === "breath") { const length = Math.min(3.4, flown + .2); for (let i = 9; i >= 0; i--) { const q = i / 9; tools.flame(c, -q * length, Math.sin(q * 9 - time * 20) * .28 * (1 - q), (1.55 - q * 1.05) * (.55 + .45 * Math.min(1, flown / 2)), 0, p, Math.sin(time * 18 + i)); } return; }
    if (m === "twins") { for (let i = 3; i >= 1; i--) tools.flame(c, -i * .55, Math.sin(time * 16 + i) * .2, .85 - i * .12, 0, p, Math.sin(time * 18 + i)); c.save(); c.rotate(time * 6); star(c, 6, .90, .72, "#4c1f1a"); star(c, 3, .58, .20, p.light); c.restore(); return; }
    for (let i = 4; i >= 0; i--) tools.flame(c, -i * .52, Math.sin(time * 17 + i) * .20, 1.35 - i * .18, 0, p, Math.sin(time * 18 + i));
  },
};
// The edge of a sword, thrown: a slim crescent with a hot inner line. Drawn the
// same for any blade; the ink is the sword's own light or shadow.
function slash(c, p, time) {
  const edge = (r, w, color, k = 1) => {
    c.beginPath(); c.ellipse(-.75, 0, r * 1.02, r * 1.52 * k, 0, -1.12, 1.12); c.ellipse(-.75 - w, 0, r * .98, r * 1.40 * k, 0, 1.02, -1.02, true); c.closePath(); c.fillStyle = color; c.fill();
  };
  softDisc(c, .1, 0, 1.9, p.light, .55);
  for (let i = 2; i >= 1; i--) { c.save(); c.globalAlpha *= .30 / i; c.translate(-i * .55, 0); edge(1.45, .32, p.mid, 1 - i * .10); c.restore(); }
  edge(1.62, .52, p.dark); edge(1.55, .40, p.mid); edge(1.50, .20, p.white);
  for (let i = 0; i < 5; i++) { const y = (i - 2) * .62 + Math.sin(time * 14 + i) * .10; diamond(c, -.6 - Math.abs(i - 2) * .28, y, 0, .55, .05, i % 2 ? p.white : p.light); }
}
// Aqua Bullet: water packed hard by a punch. Round and heavy in front, drawn to
// a stiff ragged point behind, like a bullet leaving a fist.
function bullet(c, p, time) {
  const ripple = Math.sin(time * 26) * .05;
  softDisc(c, .1, 0, 1.75, p.light, .40);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-1.5, (i - 1) * .34); c.lineTo(-3.4 - i % 2 * .7, (i - 1) * .30); c.strokeStyle = p.light; c.lineWidth = .08; c.stroke(); }
  const body = (k, color) => {
    c.beginPath(); c.moveTo(.18 * k, -1.02 * k); c.bezierCurveTo(1.48 * k, -1.02 * k, 1.48 * k, 1.02 * k, .18 * k, 1.02 * k);
    // Stiff steps toward the tail, not a soft teardrop.
    for (const [x, y] of [[-.62, .84], [-.98, .52 + ripple], [-1.42, .50], [-1.72, .22], [-2.55, 0], [-1.72, -.22], [-1.42, -.50], [-.98, -.52 - ripple], [-.62, -.84]]) c.lineTo(x * k, y * k);
    c.closePath(); c.fillStyle = color; c.fill();
  };
  body(1.10, p.deep); body(1, p.dark); body(.80, p.mid);
  c.beginPath(); c.ellipse(.42, -.36, .46, .20, -.35, 0, TAU); c.fillStyle = p.white; c.fill();
  c.beginPath(); c.ellipse(.30, .10, .78, .70, 0, -1.1, 1.1); c.strokeStyle = p.light; c.lineWidth = .11; c.stroke();
}
// A move without its own motion (a Soul Burst) flies as the grandest shape.
const elementOf = action => String(action.element || "neutral").toLowerCase();
const common = (id, action, element) => action.technique?.shared || (HOME[id] && element !== HOME[id] && !(element === "stone" && GEM.has(id)) && !(element === "fire" && STYLE[id] === "wisp"));
const styleOf = (id, action) => { const element = elementOf(action); return common(id, action, element) ? ELEMENT[element] || "aura" : STYLE[id]; };
const motionOf = (id, action) => action.technique?.motion || action.basic?.motion || (action.move === "signature" ? (id === "lavyke" ? "breath" : ["glintcub", "uvee"].includes(id) ? "bolt" : "wave") : "bolt");
// Whether a shot is drawn by elements.js.
export const bigShot = (id, action) => action.motion !== "slash" && Boolean(ELEMENTS[FAMILY[styleOf(id, action)]]?.[motionOf(id, action)]);
// Aura Blast: a small bright ball of Aura with a long thin spear point, and a tight spiral
// drilling round it. Sharp in front, quick streaks behind.
function auraBlast(c, p, time, flown) {
  const long = Math.min(flown + .3, 3.4); softDisc(c, .2, 0, 1.7, p.light, .55);
  for (let i = 0; i < 5; i++) { const y = (i - 2) * .24, s = long * (1 - Math.abs(i - 2) * .22); diamond(c, -s * .5, y * (1 + .1 * Math.sin(time * 30 + i)), 0, s * .55, .055 + (i === 2) * .05, i % 2 ? p.light : "#fff"); }
  for (const [k, color] of [[1.16, p.deep], [1, p.mid], [.62, p.light], [.34, "#fff"]]) { c.beginPath(); c.moveTo(2.15 * (.72 + .28 * k), 0); c.quadraticCurveTo(.62, -.12 * k, .34, -.50 * k); c.arc(0, 0, .60 * k, -.96, .96, true); c.quadraticCurveTo(.62, .12 * k, 2.15 * (.72 + .28 * k), 0); c.closePath(); c.fillStyle = color; c.fill(); }
  c.lineCap = "round"; for (let i = 0; i < 3; i++) { const u = (time * 3.2 + i / 3) % 1, x = 1.45 - u * 1.9, r = .16 + u * .72; ringStroke(c, x, 0, r * .34, r, i % 2 ? "#fff" : p.mid, .085, time * 16 + i, time * 16 + i + 4.2); }
}
export function drawShot(c, id, action, p, time, tools, flown = 9) {
  if (action.motion === "slash") { if (action.move === "signature") c.scale(1.25, 1.25); slash(c, p, time); return true; }
  if (action.technique && (action.technique.variantOf || action.technique.id) === "aqua-splash") { bullet(c, p, time); return true; }
  if (action.technique?.web || action.web) { drawWebShot(c, time, flown, action.fired || 0, action.web); return true; }
  if (action.technique && (action.technique.variantOf || action.technique.id) === "library-neutral-0") { auraBlast(c, p, time, flown); return true; }
  // A move of the second element looks like that element: Fernix throws leaves
  // with Flora and real gusts with Wind.
  const element = elementOf(action), shared = common(id, action, element), style = styleOf(id, action);
  const draw = DRAW[style], big = ELEMENTS[FAMILY[style]]; if (!draw) return false;
  const motion = motionOf(id, action);
  if (action.move === "signature") c.scale(1.45, 1.45);
  if (big?.[motion]) {
    const far = action.move === "signature" ? flown / 1.45 : flown; big[motion](c, p, time, far, tools);
    // Storm water carries a live current.
    if (style === "storm") { const beat = Math.floor(time * 24); for (let i = 0; i < 5; i++) { const x = .9 - rand(i, beat) * 3, y = (rand(i, beat + 2) - .5) * 2.4; bolts(c, x, y, x - .9, y + (rand(i, beat + 4) - .5) * 1.6, beat + i, .13, i % 2 ? "#fff" : "#ffe552", .3, 5); } }
    return true;
  }
  // A breath without its own stream is a run of that element's blasts.
  if (motion === "breath" && style !== "lava") {
    const length = Math.min(3.6, flown + .2);
    for (let i = 5; i >= 0; i--) { const q = i / 5; c.save(); c.globalAlpha *= 1 - q * .45; c.translate(-q * length, Math.sin(q * 8 - time * 18) * .25 * (1 - q)); const size = 1.05 - q * .68; c.scale(size, size); draw(c, p, style === "wind" ? "bolt" : "twins", time + i * .07, tools, flown); c.restore(); }
    return true;
  }
  if (motion === "feather" && shared && style !== "steel") { DRAW.steel(c, p, "bolt", time, tools, flown); return true; }
  draw(c, p, motion === "feather" ? "bolt" : motion, time, tools, action.move === "signature" ? flown / 1.45 : flown);
  return true;
}
// Where a blast visibly leaves the body, as a share of the arena's body unit.
// The path eases onto the collision line, so what you see is what can hit.
export const MUZZLE = { voltkit: .30, pangnor: .24, pufflet: .24, zapolotl: .24, budzap: .27, sparail: .26, glintcub: .30, nimbli: .25, lambeau: .30, chipcub: .30, lavyke: .27, sproutodon: .33, droplet: .345, miko: .28, umbrelette: .30, ...fromLines(line => line.look.muzzle) };
// How far past the body the blast first shows, for a fist held at full stretch.
export const REACH = { droplet: .055 };
