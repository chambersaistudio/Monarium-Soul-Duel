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
// What a prison looks like while it holds: the target inside solid ice, which
// cracks and flies apart in the last moment. `left` and `full` are in seconds.
export function drawPrison(c, kind, left, full, time) {
  const age = full - left, shut = out(clamp(age / .10)), crack = 1 - clamp(left / .16), ice = kind === "ice";
  const top = ice ? ["#f4fdff", "#e2f7ff", "#ffffff"] : ["#f4f9ff", "#ffe0f7", "#d8f3ff"], low = ice ? ["#7cc8f0", "#a9e4fb", "#5fb2e6"] : ["#8fb0ff", "#b78cff", "#74d6ff"], line = ice ? "#1d5f94" : "#3a2a72";
  c.save(); c.translate(Math.sin(time * 70) * .008 * crack, 0); c.globalAlpha *= 1 - crack * .65;
  const shards = [[-.27, .74, -.10], [.29, .82, .12], [-.13, 1.02, -.05], [.15, .96, .06], [0, .58, .01]];
  for (const [i, [x, h0, lean]] of shards.entries()) {
    const h = h0 * shut, w = .115, away = crack * .22 * Math.sign(x || .5), front = i === 4 || i < 2;
    c.save(); c.translate(x + away, crack * .06); c.rotate(crack * .5 * Math.sign(x || .5)); c.globalAlpha *= front ? .62 : .55;
    path(c, [[-w - .015, .01], [-w * .85 + lean * .6 - .015, -h * .68], [lean, -h - .03], [w * .85 + lean * .6 + .015, -h * .68], [w + .015, .01]], line);
    path(c, [[-w, 0], [-w * .85 + lean * .6, -h * .67], [lean, -h], [lean * .5, -h * .60], [0, 0]], top[i % 3]); path(c, [[0, 0], [lean * .5, -h * .60], [lean, -h], [w * .85 + lean * .6, -h * .67], [w, 0]], low[i % 3]); c.restore();
  }
  for (let i = 0; i < 7; i++) { const u = (time * .7 + rand(i)) % 1, x = (rand(i + 4) - .5) * .8, y = -.08 - u * .85, s = .016; c.globalAlpha = Math.sin(Math.PI * u); path(c, [[x, y - s * 2], [x + s, y], [x, y + s * 2], [x - s, y]], "#fff"); }
  c.restore();
}
export function drawQuake(c, element, radius, t, hit, time, ink, look = "") {
  const rise = out(phase(t, hit - .03, hit + .07)), fade = 1 - phase(t, hit + .20, hit + .38), warn = phase(t, hit - .28, hit);
  c.save();
  // The ground gives the attack away first.
  if (warn > 0 && fade > 0) {
    c.save(); c.globalAlpha *= .75 * warn * fade; oval(c, radius * warn, radius * .17 * warn, ink.mid); c.globalAlpha *= .8; oval(c, radius * .62 * warn, radius * .10 * warn, ink.light); c.restore();
    if (rise === 0 && element !== "cosmic") for (let i = 0; i < 7; i++) { const u = (time * 1.6 + i * .31) % 1; c.globalAlpha = .8 * warn * (1 - u); path(c, [[(i - 3) * radius * .27, -u * .3 - .06], [(i - 3) * radius * .27 + .02, -u * .3], [(i - 3) * radius * .27, -u * .3 + .06], [(i - 3) * radius * .27 - .02, -u * .3]], ink.light); }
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
  if (look === "hole") {
    // Gravity: a hard black ball with a white rim, white mist bending in round it.
    const open = out(phase(t, hit - .24, hit)) * (1 - phase(t, hit + .16, hit + .36)), r = radius * .62 * open;
    if (r > .001) {
      c.translate(0, -.44); c.lineCap = "round";
      for (let i = 0; i < 26; i++) { const u = (time * .8 + rand(i)) % 1, a = rand(i + 9) * TAU + u * u * 3.2, d = radius * 1.75 * (1 - u) + r, b = a - .22 * (1 - u) - .05; c.globalAlpha = Math.sin(Math.PI * u) * open; c.strokeStyle = i % 4 ? "#dfe5f4" : "#fff"; c.lineWidth = .012 + .014 * rand(i + 4); c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d * .82); c.quadraticCurveTo(Math.cos((a + b) / 2) * d * 1.05, Math.sin((a + b) / 2) * d * .86, Math.cos(b) * d * 1.10, Math.sin(b) * d * .90); c.stroke(); }
      for (let i = 0; i < 7; i++) { const u = (time * .55 + i / 7) % 1, a = i * 2.4 + u * 2.6, d = radius * 1.6 * (1 - u) + r * .5, s = .035 * (1 - u * .7); c.globalAlpha = Math.min(1, u * 4) * open; path(c, [[Math.cos(a) * d - s, Math.sin(a) * d * .8], [Math.cos(a) * d - s * .2, Math.sin(a) * d * .8 - s], [Math.cos(a) * d + s, Math.sin(a) * d * .8 - s * .2], [Math.cos(a) * d + s * .2, Math.sin(a) * d * .8 + s]], i % 2 ? "#5b6072" : "#9aa1b5"); }
      c.globalAlpha = 1; for (const [k, color] of [[1.30, "rgba(255,255,255,.35)"], [1.15, "#ffffff"], [1, "#000000"]]) { c.beginPath(); c.arc(0, 0, r * k, 0, TAU); c.fillStyle = color; c.fill(); }
      c.rotate(-.24); c.beginPath(); c.ellipse(0, 0, r * 1.95, r * .42, 0, Math.PI * .04, Math.PI * .96); c.strokeStyle = "#ffffff"; c.lineWidth = r * .13; c.stroke();
    }
    c.restore(); return;
  }
  if (look === "crystal" || element === "ice") {
    // Spikes of crystal or ice split the ground, the tallest in the middle.
    if (rise > 0 && fade > 0) {
      const gem = look === "crystal", top = gem ? ["#f4f9ff", "#ffe0f7", "#d8f3ff"] : ["#f4fdff", "#e2f7ff", "#ffffff"], low = gem ? ["#8fb0ff", "#b78cff", "#74d6ff"] : ["#7cc8f0", "#a9e4fb", "#5fb2e6"];
      c.globalAlpha = Math.min(1, fade * 1.8);
      for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
        const u = (i - 4) / 4, h = (1.02 - Math.abs(u) * .62) * rise * (i % 2 ? .82 : 1), w = radius * .24, x = u * radius * .92, lean = u * .24, tip = [x + lean, -h], mid = -h * .66;
        path(c, [[x - w - .02, .01], [x - w * .8 + lean * .6 - .02, mid], [tip[0], tip[1] - .04], [x + w * .8 + lean * .6 + .02, mid], [x + w + .02, .01]], ink.deep);
        path(c, [[x - w, 0], [x - w * .8 + lean * .6, mid], tip, [x + lean * .5, mid * .9], [x, 0]], top[i % 3]);
        path(c, [[x, 0], [x + lean * .5, mid * .9], tip, [x + w * .8 + lean * .6, mid], [x + w, 0]], low[i % 3]);
      }
      for (let i = 0; i < 10; i++) { const u = out(phase(t, hit, hit + .3)), x = (rand(i) - .5) * radius * 2.8 * (.5 + u), y = -(.3 + rand(i + 9) * .9) * Math.sin(Math.PI * clamp(u * .9 + .08)), s = .022 + rand(i + 5) * .026; path(c, [[x, y - s * 2.2], [x + s, y], [x, y + s * 2.2], [x - s, y]], i % 2 ? top[i % 3] : low[i % 3]); }
    }
    c.restore(); return;
  }
  if (element === "cosmic") {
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
    if (element === "fire" && look === "tornado") {
      // A fire tornado: burning rings that widen as they climb, tongues torn off the rim.
      c.lineCap = "round"; for (let i = 0; i < 17; i++) { const k = i / 16, y = -.02 - k * Math.min(1.30, radius * 3.6) * rise, r = radius * (.22 + k * .92) * (.6 + .4 * rise), x = Math.sin(time * 8 + k * 4) * .06 * (1 + k), a = time * 15 + i * .8;
        for (const [w, color, lag] of [[.082, ink.deep, 0], [.060, ink.mid, .1], [.028, ink.light, .5], [.010, "#fffbe6", .9]]) { c.beginPath(); c.ellipse(x, y, r, r * .24, 0, a + lag, a + 4.4 - lag); c.strokeStyle = color; c.lineWidth = w * radius * 2.4; c.stroke(); }
        const s = i % 2 ? 1 : -1, tx = x + s * r * .95, long = .15 + .07 * Math.sin(time * 20 + i * 2); for (const [m, color] of [[1, ink.mid], [.55, ink.light]]) path(c, [[tx - s * .05, y + .06 * m], [tx + s * long * .7 * m, y - long * m], [tx - s * .02, y - .05 * m]], color); }
      for (let i = 0; i < 16; i++) { const u = (time * 1.2 + rand(i)) % 1, a = u * 9 + i * 2.4, r = radius * (.5 + u * 1.1); c.globalAlpha = fade * (1 - u); path(c, [[Math.cos(a) * r - .02, -.05 - u * 1.6], [Math.cos(a) * r, -.10 - u * 1.6], [Math.cos(a) * r + .02, -.05 - u * 1.6], [Math.cos(a) * r, -u * 1.6]], i % 2 ? ink.light : "#fffbe6"); }
    } else if (element === "fire") {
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
    } else if (element === "light") {
      // Dawn breaks through the floor: tall shafts of light fan out of a sun on the ground.
      c.save(); c.globalAlpha *= .9; c.scale(1, .22); c.rotate(time * .9); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, long = radius * (i % 2 ? 1.05 : 1.35) * rise; path(c, [[Math.cos(a - .10) * radius * .4, Math.sin(a - .10) * radius * .4], [Math.cos(a) * long, Math.sin(a) * long], [Math.cos(a + .10) * radius * .4, Math.sin(a + .10) * radius * .4]], i % 2 ? ink.light : ink.mid); } c.restore();
      oval(c, radius * .62 * rise, radius * .13 * rise, "#fff", -.01);
      for (const i of [0, 4, 1, 3, 2]) { const u = (i - 2) / 2, h = (1.75 - Math.abs(u) * .55) * rise, foot = u * radius * .55, w = radius * (.17 - Math.abs(u) * .04), lean = u * radius * .85;
        for (const [k, color, alpha] of [[1.7, ink.mid, .38], [1, ink.light, .85], [.42, "#fff", 1]]) { // The shaft thins out toward the top in a few steps.
          for (let n = 0; n < 7; n++) { const a = n ? .5 + n / 14 : 0, b = .5 + (n + 1) / 14, wide = q => w * k * (1 + .7 * q); c.save(); c.globalAlpha *= alpha * (1 - n / 7) ** 1.3; path(c, [[foot + lean * a - wide(a), -h * a], [foot + lean * b - wide(b), -h * b], [foot + lean * b + wide(b), -h * b], [foot + lean * a + wide(a), -h * a]], color); c.restore(); } } }
      for (let i = 0; i < 12; i++) { const u = (time * .9 + rand(i)) % 1, x = (rand(i + 5) - .5) * radius * 2.4, y = -.1 - u * 1.3, s = .022 + .02 * rand(i + 2); c.save(); c.globalAlpha = fade * Math.sin(Math.PI * u); path(c, [[x, y - s * 2.4], [x + s * .5, y - s * .5], [x + s * 2.4, y], [x + s * .5, y + s * .5], [x, y + s * 2.4], [x - s * .5, y + s * .5], [x - s * 2.4, y], [x - s * .5, y - s * .5]], "#fff"); c.restore(); }
    } else if (element === "dark") {
      // Shadow hands: they come up out of a black pool, close, and pull down.
      const close = out(phase(t, hit, hit + .16));
      oval(c, radius * 1.15 * rise, radius * .22 * rise, ink.deep, 0); oval(c, radius * .8 * rise, radius * .13 * rise, "#050208", 0);
      c.lineCap = "round"; c.lineJoin = "round";
      for (const [i, [foot, tall, lean]] of [[-1.05, .78, .30], [1.05, .70, -.30], [-.62, 1.02, .16], [.66, .94, -.18], [.02, .62, .02]].entries()) {
        const h = tall * out(phase(t, hit - .03 + i * .008, hit + .07 + i * .012)) * (1 - close * .10), x = foot * radius, s = lean > 0 ? 1 : -1, sway = Math.sin(time * 6 + i * 2) * .02, wx = x + lean * .55 + sway, wy = -h * .74;
        if (h < .05) continue;
        for (const [grow, color] of [[.034, ink.mid], [0, "#0b0612"]]) {
          c.strokeStyle = c.fillStyle = color;
          // forearm: thick at the ground, thin at the wrist
          c.beginPath(); c.moveTo(x - .055 - grow * .6, .02); c.quadraticCurveTo(x - s * .07 - .030 - grow * .6, -h * .42, wx - .022 - grow * .6, wy); c.lineTo(wx + .022 + grow * .6, wy); c.quadraticCurveTo(x - s * .07 + .030 + grow * .6, -h * .42, x + .055 + grow * .6, .02); c.closePath(); c.fill();
          c.beginPath(); c.ellipse(wx + s * .02, wy - .035, .048 + grow * .6, .058 + grow * .6, s * .4, 0, TAU); c.fill();
          // four long fingers, closing over whoever stands there
          for (let f = 0; f < 4; f++) { const a = -Math.PI / 2 + s * (-.75 + f * .48 + close * (.5 + f * .10)), l = .13 - Math.abs(f - 1.4) * .012, kx = wx + s * .02 + Math.cos(a) * (l + .03), ky = wy - .035 + Math.sin(a) * (l + .03), b = a + s * (.55 + close * .75); c.lineWidth = .026 + grow; c.beginPath(); c.moveTo(wx + s * .02, wy - .035); c.lineTo(kx, ky); c.stroke(); path(c, [[kx - Math.sin(b) * (.014 + grow * .45), ky + Math.cos(b) * (.014 + grow * .45)], [kx + Math.cos(b) * (l * .95 + grow), ky + Math.sin(b) * (l * .95 + grow)], [kx + Math.sin(b) * (.014 + grow * .45), ky - Math.cos(b) * (.014 + grow * .45)]], color); }
        }
      }
      for (let i = 0; i < 12; i++) { const u = (time * .9 + rand(i)) % 1, x = (rand(i + 5) - .5) * radius * 2.2; c.globalAlpha = fade * (1 - u); path(c, [[x - .03 * (1 - u), -.02 - u * .7], [x + Math.sin(u * 9 + i) * .03, -.14 - u * .85], [x + .03 * (1 - u), -.02 - u * .7]], i % 2 ? ink.mid : ink.light); }
    } else if (element === "wind") {
      // A twister touches down, narrow at the foot and wide at the top.
      c.lineCap = "round";
      for (let i = 0; i < 11; i++) { const k = i / 10, y = -.03 - k * Math.min(1.28, radius * 3.6) * rise, r = radius * (.24 + k * .98) * (.6 + .4 * rise), x = Math.sin(time * 7 + k * 4) * .05 * (1 + k), a = time * 17 + i * .75;
        for (const [w, color, from] of [[.085, ink.mid, 0], [.034, "#fff", .5]]) { c.beginPath(); c.ellipse(x, y, r, r * .24, 0, a + from, a + from + 4.1); c.strokeStyle = color; c.lineWidth = w * (.6 + k * .6) * radius * 2.4; c.stroke(); } }
      for (let i = 0; i < 9; i++) { const u = (time * 1.5 + rand(i)) % 1, a = u * 11 + i * 2.4, r = radius * (.35 + u * .95), x = Math.cos(a) * r, y = -.08 - u * 1.2, s = .03; c.save(); c.globalAlpha = fade * (1 - u * .6); path(c, [[x - s * 1.6, y], [x, y - s * .7], [x + s * 1.6, y], [x, y + s * .7]], i % 2 ? ink.light : ink.deep); c.restore(); }
    } else if (element === "water") {
      // A geyser: one thick jet that breaks at the top and falls back as a crown.
      const h = 1.22 * rise; oval(c, radius * 1.05 * rise, radius * .19 * rise, ink.mid, 0); oval(c, radius * .72 * rise, radius * .11 * rise, "#fff", 0);
      for (const [k, color] of [[1, ink.deep], [.84, ink.mid], [.52, ink.light], [.22, "#fff"]]) { const w = radius * .40 * k; c.beginPath(); c.moveTo(-w * 1.25, 0); c.bezierCurveTo(-w * .7, -h * .4, -w * .8, -h * .7, -w * 1.9, -h * (.80 + .10 * k)); c.quadraticCurveTo(-w * 1.1, -h * (1.02 + .05 * k), 0, -h * (.94 + .16 * k)); c.quadraticCurveTo(w * 1.1, -h * (1.02 + .05 * k), w * 1.9, -h * (.80 + .10 * k)); c.bezierCurveTo(w * .8, -h * .7, w * .7, -h * .4, w * 1.25, 0); c.closePath(); c.fillStyle = color; c.fill(); }
      for (let i = 0; i < 16; i++) { const u = (time * 1.4 + rand(i)) % 1, s = i % 2 ? 1 : -1, x = s * radius * (.35 + u * (.6 + rand(i + 3) * .7)), y = -h * (.95 + .25 * Math.sin(Math.PI * u) - u * u * .95), r = .040 * (1 - u * .4); c.save(); c.globalAlpha = fade; c.translate(x, y); c.rotate(s * (u * 2.2 - .7)); c.beginPath(); c.moveTo(0, -r * 2.1); c.quadraticCurveTo(r * 1.1, -r * .1, 0, r); c.quadraticCurveTo(-r * 1.1, -r * .1, 0, -r * 2.1); c.fillStyle = i % 3 ? ink.light : "#fff"; c.fill(); c.restore(); }
    } else {
      // Pure Aura: the ground is struck like a drum and the shock climbs.
      for (let i = 0; i < 4; i++) { const u = (time * 1.7 + i / 4) % 1; c.save(); c.globalAlpha *= 1 - u; c.beginPath(); c.ellipse(0, -u * 1.05, radius * (.45 + .75 * u), radius * (.12 + .10 * u), 0, 0, TAU); c.strokeStyle = i % 2 ? "#fff" : ink.mid; c.lineWidth = .07 * (1 - u) + .015; c.stroke(); c.restore(); }
      // and a clean column with a bright heart in the middle of it.
      for (const [k, color] of [[1, ink.deep], [.82, ink.mid], [.52, ink.light], [.24, "#fff"]]) for (let i = 0; i < 3; i++) { const u = i - 1; tongue(c, u * radius * .34, (1.05 - Math.abs(u) * .3) * k * rise, radius * .36 * k, u * .10 + Math.sin(time * 12 + i) * .02, color); }
    }
  }
  c.restore();
}
