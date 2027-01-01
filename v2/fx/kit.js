// Shared drawing kit for authored move choreography ("rigs").
//
// A rig keeps the approved body cels as key poses and draws everything that
// has to move smoothly — slash trails, limbs, weapons, debris — in code at
// the display frame rate. All drawing is a pure function of the action clock,
// so the same move always plays the same way and replays cost nothing.
//
// Units: the caller translates to the fighter's feet and scales so that
// 1 unit = the fighter's on-screen size, +x = facing direction, -y = up.
export const TAU = Math.PI * 2;
export const clamp01 = n => Math.max(0, Math.min(1, n));
export const mix = (a, b, k) => a + (b - a) * k;
export const phase = (t, a, b) => clamp01((t - a) / (b - a));
export const smooth = n => n * n * (3 - 2 * n);
export const easeOut = n => 1 - (1 - n) ** 3;
export const easeIn = n => n * n * n;
export const easeOutBack = n => 1 + 2.2 * (n - 1) ** 3 + 1.2 * (n - 1) ** 2;
export const pulse = n => Math.sin(Math.PI * clamp01(n));
// Deterministic scatter; never Math.random, so replays and tests are stable.
export const rand = (i, seed = 0) => {
  const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export function bezier(p0, p1, p2, p3, s) {
  const u = 1 - s, a = u * u * u, b = 3 * u * u * s, c = 3 * u * s * s, d = s * s * s;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}
export const lerpPoint = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export const lerpPose = (a, b, k) => a.map((point, i) => lerpPoint(point, b[i], k));

// Sample the first `grow` share of a cubic, with a travelling wave along its
// normal. `anchorTip` pins the far end (a limb that is holding something).
export function limbPath(pose, { grow = 1, samples = 22, amp = 0, waves = 1.5, shift = 0, anchorTip = false } = {}) {
  const points = [];
  for (let i = 0; i <= samples; i++) {
    const s = i / samples * grow;
    const [x, y] = bezier(pose[0], pose[1], pose[2], pose[3], s);
    const [nx, ny] = bezier(pose[0], pose[1], pose[2], pose[3], Math.min(1, s + .01));
    const dx = nx - x, dy = ny - y, length = Math.hypot(dx, dy) || 1;
    const envelope = anchorTip ? Math.sin(Math.PI * s) : Math.min(1, s * 2.2);
    const offset = amp * envelope * Math.sin(waves * TAU * s - shift);
    points.push([x - dy / length * offset, y + dx / length * offset]);
  }
  return points;
}

function ribbon(c, points, width, taper) {
  const left = [], right = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy) || 1;
    const half = width * taper(i / (points.length - 1)) / 2;
    left.push([points[i][0] - dy / length * half, points[i][1] + dx / length * half]);
    right.push([points[i][0] + dy / length * half, points[i][1] - dx / length * half]);
  }
  c.beginPath();
  c.moveTo(left[0][0], left[0][1]);
  for (const point of left) c.lineTo(point[0], point[1]);
  for (let i = right.length - 1; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
}

// A shadow limb: soft aura, bright rim, near-black body, faint inner flecks.
export function drawLimb(c, points, width, ink, { seed = 0, alpha = 1, flecks = 5, taper: shape = null } = {}) {
  if (points.length < 3) return;
  const taper = shape || (s => Math.max(0, (1 - s) ** .72) * (.72 + .28 * Math.min(1, s * 6)));
  c.save();
  c.globalAlpha *= alpha;
  c.lineCap = "round"; c.lineJoin = "round";
  c.save();
  c.globalAlpha *= .2;
  ribbon(c, points, width * 2.5, taper); c.fillStyle = ink.glow; c.fill();
  c.restore();
  ribbon(c, points, width * 1.34 + .008, taper); c.fillStyle = ink.rim; c.fill();
  ribbon(c, points, width, taper); c.fillStyle = ink.body; c.fill();
  for (let i = 0; i < flecks; i++) {
    const at = Math.floor(mix(2, points.length * .8, rand(i, seed)));
    const point = points[Math.min(points.length - 1, at)];
    c.fillStyle = i % 2 ? ink.light : ink.rim;
    c.globalAlpha *= .9;
    c.beginPath(); c.arc(point[0], point[1], width * .07, 0, TAU); c.fill();
  }
  c.restore();
}

// A claw or blade trail: a crescent whose head races ahead of its tail.
// Angles are canvas angles around (0, 0); callers position with a transform.
export function crescent(c, radius, tail, head, width, samples = 18) {
  const shape = s => Math.sin(Math.PI * s ** .62);
  c.beginPath();
  for (let i = 0; i <= samples; i++) {
    const angle = mix(tail, head, i / samples);
    c.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  for (let i = samples; i >= 0; i--) {
    const s = i / samples, angle = mix(tail, head, s), r = radius - width * shape(s);
    c.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  c.closePath();
}

// q runs 0→1 across the whole swing-and-linger window.
export function drawSlash(c, { radius, from, to, width, q, ink, alpha = 1 }) {
  if (q <= 0 || q >= 1) return;
  const head = mix(from, to, easeOut(phase(q, 0, .34)));
  const tail = mix(from, to, smooth(phase(q, .10, .82)));
  if (Math.abs(head - tail) < .02) return;
  const fade = (1 - phase(q, .5, 1)) * alpha;
  c.save();
  c.globalAlpha *= fade * .26;
  crescent(c, radius + width * .35, tail, head, width * 2.2); c.fillStyle = ink.glow; c.fill();
  c.globalAlpha = c.globalAlpha / .26;
  crescent(c, radius + width * .12, tail, head, width * 1.32); c.fillStyle = ink.rim; c.fill();
  crescent(c, radius, tail, head, width); c.fillStyle = ink.body; c.fill();
  c.globalAlpha *= 1 - phase(q, .2, .6);
  crescent(c, radius - width * .12, mix(tail, head, .45), head, width * .3); c.fillStyle = ink.white; c.fill();
  c.restore();
}

export function diamond(c, x, y, angle, length, width, color) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.beginPath(); c.moveTo(length, 0); c.lineTo(0, width); c.lineTo(-length * .55, 0); c.lineTo(0, -width); c.closePath();
  c.fillStyle = color; c.fill(); c.restore();
}

// Debris thrown from a point. u runs 0→1 over the burst's life.
export function drawBurst(c, x, y, u, ink, { count = 10, reach = .3, seed = 0, spread = TAU, aim = 0, gravity = .1, size = .03 } = {}) {
  if (u <= 0 || u >= 1) return;
  const out = easeOut(u);
  for (let i = 0; i < count; i++) {
    const angle = aim + (rand(i, seed) - .5) * spread, speed = reach * mix(.45, 1, rand(i, seed + 1));
    const px = x + Math.cos(angle) * speed * out, py = y + Math.sin(angle) * speed * out + gravity * u * u;
    const scale = size * mix(.5, 1, rand(i, seed + 2)) * (1 - u);
    diamond(c, px, py, angle, scale * 1.9, scale * .55, i % 3 === 0 ? ink.light : i % 3 === 1 ? ink.rim : ink.body);
  }
}

export function ringStroke(c, x, y, rx, ry, color, width, start = 0, end = TAU) {
  c.beginPath(); c.ellipse(x, y, Math.max(.0001, rx), Math.max(.0001, ry), 0, start, end);
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}
// One flame that looks like a flame: a fat belly, a tip that curls over, and a smaller lick at its side.
export function lick(c, x, y, w, h, bend, color, side = 1) {
  c.beginPath(); c.moveTo(x - w, y);
  c.bezierCurveTo(x - w * 1.55, y - h * .30, x - w * .55 + bend * .2, y - h * .46, x - w * .50 + bend * .5, y - h * .66);
  c.quadraticCurveTo(x - w * .40 + bend * .8, y - h * .86, x + bend * 1.5, y - h);
  c.quadraticCurveTo(x + w * .10 + bend * 1.1, y - h * .80, x + w * .52 + bend * .6, y - h * .62);
  c.quadraticCurveTo(x + w * .70 + bend * .4, y - h * .50, x + w * (.72 + .25 * side), y - h * .58);
  c.bezierCurveTo(x + w * 1.05, y - h * .36, x + w * 1.45, y - h * .26, x + w, y); c.closePath(); c.fillStyle = color; c.fill();
}
export function softDisc(c, x, y, radius, color, alpha = 1) {
  if (radius <= 0 || alpha <= 0) return;
  const paint = c.createRadialGradient(x, y, 0, x, y, radius);
  if (!paint) return;
  // Fades to its own colour, not to black: a glow must never leave a grey smudge round itself.
  const plain = /^#[0-9a-f]{6}/i.test(color) ? color.slice(0, 7) + "00" : /^#[0-9a-f]{3}$/i.test(color) ? "#" + [...color.slice(1)].map(v => v + v).join("") + "00" : "rgba(0,0,0,0)";
  paint.addColorStop(0, color); paint.addColorStop(1, plain);
  c.save(); c.globalAlpha *= alpha; c.fillStyle = paint;
  c.beginPath(); c.arc(x, y, radius, 0, TAU); c.fill(); c.restore();
}
