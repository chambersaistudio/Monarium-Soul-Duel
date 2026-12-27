// The big ground attacks (mastery moves of kind "area"): what comes up out of
// the marked ground, by element. Drawn in units of the fighter's own size with
// the ground at y = 0, inside the radius that actually hits. Presentation only.
const TAU = Math.PI * 2, clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const phase = (t, a, b) => clamp((t - a) / (b - a)), out = n => 1 - (1 - n) ** 3;
const rand = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const path = (c, points, color) => { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = color; c.fill(); };
const oval = (c, rx, ry, color, y = 0) => { c.beginPath(); c.ellipse(0, y, rx, ry, 0, 0, TAU); c.fillStyle = color; c.fill(); };
function tongue(c, x, h, w, lean, color) {
  c.beginPath(); c.moveTo(x - w, 0); c.bezierCurveTo(x - w * 1.25, -h * .42, x - w * .15 + lean * .4, -h * .55, x + lean, -h);
  c.bezierCurveTo(x + w * .45 + lean * .4, -h * .62, x + w * 1.25, -h * .38, x + w, 0); c.closePath(); c.fillStyle = color; c.fill();
}
const slab = (c, x, h, w, lean, ink) => { path(c, [[x - w, 0], [x - w * .7 + lean * .5, -h * .7], [x + lean, -h], [x + w * .8 + lean * .5, -h * .62], [x + w, 0]], ink.deep); path(c, [[x - w * .72, 0], [x - w * .45 + lean * .5, -h * .66], [x + lean, -h * .93], [x + w * .1 + lean * .4, -h * .5], [x + w * .12, 0]], ink.mid); path(c, [[x - w * .5, -h * .12], [x - w * .3 + lean * .5, -h * .62], [x + lean * .95, -h * .86], [x - w * .1 + lean * .4, -h * .45]], ink.light); };
function bolt(c, x0, x1, top, seed, width, color) {
  c.beginPath(); c.moveTo(x0, -top);
  for (let i = 1; i < 8; i++) c.lineTo(x0 + (x1 - x0) * i / 8 + (rand(seed + i) - .5) * .26, -top * (1 - i / 8));
  c.lineTo(x1, 0); c.lineWidth = width; c.strokeStyle = color; c.lineJoin = "miter"; c.stroke();
}
export function drawQuake(c, element, radius, t, hit, time, ink, look = "") {
  const rise = out(phase(t, hit - .03, hit + .07)), fade = 1 - phase(t, hit + .20, hit + .38), warn = phase(t, hit - .28, hit);
  c.save();
  // The ground gives the attack away first.
  if (warn > 0 && fade > 0) {
    c.save(); c.globalAlpha *= .75 * warn * fade; oval(c, radius * warn, radius * .17 * warn, ink.mid); c.globalAlpha *= .8; oval(c, radius * .62 * warn, radius * .10 * warn, ink.light); c.restore();
    if (rise === 0 && element !== "aether") for (let i = 0; i < 7; i++) { const u = (time * 1.6 + i * .31) % 1; c.globalAlpha = .8 * warn * (1 - u); path(c, [[(i - 3) * radius * .27, -u * .3 - .06], [(i - 3) * radius * .27 + .02, -u * .3], [(i - 3) * radius * .27, -u * .3 + .06], [(i - 3) * radius * .27 - .02, -u * .3]], ink.light); }
    c.globalAlpha = 1;
  }
  if (look === "cloud") {
    // Pollen or dream dust: soft puffs that swell, drift and glitter.
    const swell = out(phase(t, hit - .12, hit + .12)), gone = 1 - phase(t, hit + .18, hit + .40);
    for (const [k, color] of [[1.12, ink.mid], [.92, ink.light]]) for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + time * .5, d = radius * (.25 + .62 * rand(i)), r = radius * (.30 + .18 * rand(i + 7)) * swell * k;
      c.globalAlpha = (k > 1 ? .55 : .62) * gone; c.beginPath(); c.arc(Math.cos(a) * d * 1.15, -.30 - Math.sin(a) * d * .75 - .10 * swell, r, 0, TAU); c.fillStyle = color; c.fill();
    }
    for (let i = 0; i < 16; i++) { const u = (time * .8 + rand(i)) % 1, x = (rand(i + 3) - .5) * radius * 2.3, y = -.02 - u * .75, s = .016 + .014 * rand(i + 11); c.globalAlpha = gone * swell * Math.sin(Math.PI * u); path(c, [[x, y - s * 2], [x + s * .5, y - s * .5], [x + s * 2, y], [x + s * .5, y + s * .5], [x, y + s * 2], [x - s * .5, y + s * .5], [x - s * 2, y], [x - s * .5, y - s * .5]], "#fff"); }
    c.restore(); return;
  }
  if (element === "aether") {
    // A small black hole: it opens, everything leans in, it closes.
    const open = out(phase(t, hit - .20, hit)) * (1 - phase(t, hit + .16, hit + .36)), r = radius * .52 * open;
    if (r > .001) {
      c.translate(0, -.36);
      for (let i = 0; i < 14; i++) { const u = (time * .9 + i / 14) % 1, a = i * 2.4 + u * 4, d = radius * 1.5 * (1 - u) + r * .7; c.globalAlpha = u * open; path(c, [[Math.cos(a) * d, Math.sin(a) * d * .8 - .03], [Math.cos(a) * d + .014, Math.sin(a) * d * .8], [Math.cos(a) * d, Math.sin(a) * d * .8 + .03], [Math.cos(a) * d - .014, Math.sin(a) * d * .8]], i % 3 ? ink.light : "#fff"); }
      c.globalAlpha = 1; c.rotate(-.28);
      c.beginPath(); c.ellipse(0, 0, r * 2.0, r * .52, 0, Math.PI, TAU); c.strokeStyle = ink.mid; c.lineWidth = r * .34; c.stroke(); c.strokeStyle = ink.light; c.lineWidth = r * .12; c.stroke();
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = "#0b0618"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = r * .09; c.stroke();
      c.beginPath(); c.ellipse(0, 0, r * 2.0, r * .52, 0, 0, Math.PI); c.strokeStyle = ink.mid; c.lineWidth = r * .34; c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = r * .10; c.stroke();
    }
    c.restore(); return;
  }
  if (rise > 0 && fade > 0) {
    c.globalAlpha = Math.min(1, fade * 1.8);
    if (element === "fire") {
      for (const [k, color] of [[1, ink.deep], [.86, ink.mid], [.58, ink.light], [.30, "#fff8dc"]]) for (let i = 0; i < 5; i++) {
        const u = (i - 2) / 2, flick = Math.sin(time * 19 + i * 2.1) * .5 + Math.sin(time * 31 + i) * .3;
        tongue(c, u * radius * .62, (1.12 - Math.abs(u) * .52) * k * rise * (1 + flick * .10) * (.55 + .45 * fade), radius * .30 * k, u * .05 + flick * .05, color);
      }
      for (let i = 0; i < 12; i++) { const u = (time * 1.3 + rand(i)) % 1; c.globalAlpha = fade * (1 - u); path(c, [[(rand(i + 40) - .5) * radius * 2.1, -.1 - u * 1.25], [(rand(i + 40) - .5) * radius * 2.1 + .022, -.06 - u * 1.25], [(rand(i + 40) - .5) * radius * 2.1, .0 - u * 1.25 - .03]], i % 2 ? ink.light : ink.mid); }
    } else if (element === "thunder") {
      const beat = Math.floor(time * 22);
      for (const [w, color] of [[.16, ink.deep], [.10, ink.mid], [.045, "#fff"]]) bolt(c, .22, 0, 2.6, beat, w * fade, color);
      for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 1.5; bolt(c, u * radius * 1.15, u * radius * .5, .5 * rise, beat + i * 9, .035 * fade, i % 2 ? ink.light : ink.mid); }
      c.globalAlpha = .7 * fade; oval(c, radius * .9 * rise, radius * .3 * rise, "#fff", -.04);
    } else if (element === "stone" || element === "steel") {
      for (const i of [0, 6, 1, 5, 2, 4, 3]) { const u = (i - 3) / 3; slab(c, u * radius * .92, (.80 - Math.abs(u) * .42) * rise, radius * .40, u * .20, ink); }
      for (let i = 0; i < 9; i++) { const u = out(phase(t, hit, hit + .3)), x = (rand(i) - .5) * radius * 2.6 * (.5 + u), y = -(.25 + rand(i + 9) * .8) * Math.sin(Math.PI * clamp(u * .9 + .08)), s = .03 + rand(i + 5) * .03; path(c, [[x - s, y], [x, y - s * 1.2], [x + s, y - s * .1], [x + s * .3, y + s]], i % 2 ? ink.mid : ink.light); }
    } else if (element === "flora") {
      for (let i = 0; i < 6; i++) {
        const u = (i - 2.5) / 2.5, h = (.84 - Math.abs(u) * .22) * rise, x = u * radius * .95, tip = u * radius * .18;
        for (const [w, color] of [[.075, ink.deep], [.045, ink.mid]]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + u * .16, -h * .62, tip, -h); c.strokeStyle = color; c.lineWidth = w * (1 - Math.abs(u) * .2); c.lineCap = "round"; c.stroke(); }
        for (let n = 1; n < 4; n++) { const k = n / 4, px = x + (tip - x) * k * k + u * .10 * Math.sin(Math.PI * k), py = -h * k, s = n % 2 ? 1 : -1; path(c, [[px, py - .03], [px + s * .085, py - .02], [px, py + .03]], ink.light); }
      }
      for (let i = 0; i < 10; i++) { const u = (time * .7 + rand(i)) % 1, x = Math.sin(i * 2.4 + u * 3) * radius, y = -.1 - u * .95; c.save(); c.globalAlpha = fade * (1 - u); c.translate(x, y); c.rotate(time * 3 + i); c.beginPath(); c.ellipse(0, 0, .036, .017, 0, 0, TAU); c.fillStyle = i % 3 ? ink.light : "#ffc9dc"; c.fill(); c.restore(); }
    } else {
      // Water, light and the rest: a clean column with a bright heart.
      for (const [k, color] of [[1, ink.deep], [.82, ink.mid], [.52, ink.light], [.24, "#fff"]]) for (let i = 0; i < 3; i++) { const u = i - 1; tongue(c, u * radius * .34, (1.05 - Math.abs(u) * .3) * k * rise, radius * .36 * k, u * .10 + Math.sin(time * 12 + i) * .02, color); }
    }
  }
  c.restore();
}
