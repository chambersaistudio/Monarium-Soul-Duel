// Voltrikane's skates: two balls of fire that really roll. The drawing has them painted in one
// position; here the same fire is painted over them again, turned by how far he has skated, with
// sparks and a low trail thrown out behind while he is moving. Presentation only.
import { WHEELS } from "./wheels-data.js";
import { TAU, rand } from "./fx/kit.js";
let art = null;
const ball = () => { if (!art && typeof Image !== "undefined") { art = new Image(); art.src = "/v2/assets/hd/voltrikane/wheel.webp"; } return art?.complete && art.naturalWidth ? art : null; };
export const wheelsOf = (skin, pose) => pose ? WHEELS[skin]?.[pose.clip.slice(-1) + (pose.frame + 1)] : null;
if (typeof window !== "undefined") ball();
// Drawn in the body's own transform: feet at 0,0, one unit is the fighter's size, +x is forward.
// `run` is how fast he goes: 0 standing on them, 1 at full speed.
export function drawWheels(c, skin, pose, time, run, layer) {
  const wheels = wheelsOf(skin, pose); if (!wheels) return;
  for (const [i, [px, up, r]] of wheels.entries()) {
    const x = px - .5, cy = (1 - up) - 450 / 512;
    if (layer === 0) {
      if (run < .2) continue;
      // Fire left on the floor, and sparks off the back of the ball.
      for (let n = 0; n < 7; n++) { const u = (time * 3.4 + n / 7 + i * .13) % 1, w = r * (1.15 - u * .9), h = r * (.9 - u * .7), fx = x - r * .3 - u * .42 * run, fy = cy + r - h * .7; c.save(); c.globalAlpha *= (1 - u) * .95; for (const [k, color] of [[1, "#c92a10"], [.72, "#ff7a1c"], [.40, "#ffe27a"]]) { c.beginPath(); c.moveTo(fx - w * k * 1.3, fy + h * .1); c.quadraticCurveTo(fx - w * k * .3, fy - h * k * (1.1 + .3 * Math.sin(time * 30 + n)), fx + w * k, fy); c.quadraticCurveTo(fx, fy + h * k * .75, fx - w * k * 1.3, fy + h * .1); c.fillStyle = color; c.fill(); } c.restore(); }
      for (let n = 0; n < 6; n++) { const u = (time * 2.6 + rand(n, i + 2)) % 1; c.save(); c.globalAlpha *= 1 - u; c.fillStyle = n % 2 ? "#ffe27a" : "#ff8a2a"; const s = r * .16 * (1 - u * .6); c.beginPath(); c.arc(x - r * .6 - u * .34 * run, cy + r * .5 - (rand(n, 7) * .20 + .05) * Math.sin(Math.PI * Math.min(1, u * 1.1)), s, 0, TAU); c.fill(); c.restore(); }
      continue;
    }
    const image = ball(); if (!image) return;
    c.save(); c.translate(x, cy);
    // Under the paw: everything below the toes, never over them.
    c.beginPath(); c.arc(0, 0, r * 1.01, -.10 * Math.PI, 1.10 * Math.PI); c.closePath(); c.clip();
    c.rotate(time * (run > .2 ? 24 : 5) + i * 2.1); c.drawImage(image, -r * 1.03, -r * 1.03, r * 2.06, r * 2.06);
    c.restore();
  }
}
