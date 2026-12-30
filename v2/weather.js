// The sky over a duel. A few moves change it; some abilities live off it.
export const WEATHER = Object.freeze({
  rain: { name: "Rain", time: 12, boost: { water: 1.25, thunder: 1.15, fire: .7 }, text: "Water attacks hit 25% harder, Thunder 15% harder, Fire attacks 30% softer." },
  // Whoever calls the snow, and anyone made of ice, is at home in it. Everybody
  // else is Slowed for as long as it falls, swings slower and recovers Aura slower.
  snow: { name: "Snowstorm", time: 8, boost: { ice: 1.2, fire: .8 }, chill: { pace: .86, regen: .75 }, text: "Slows everyone but Ice Monari and whoever called it. Their attacks come out 14% slower and Aura returns 25% slower. Ice attacks hit 20% harder, Fire attacks 20% softer." },
  sun: { name: "Sunlight", time: 12, boost: { fire: 1.15, light: 1.15, flora: 1.1, water: .8 }, text: "Fire and Light attacks hit 15% harder, Flora 10% harder, Water 20% softer. Light attacks are 10% likelier to dazzle or blind, and it lasts 1 second longer." },
});
export const chilled = (sky, actor, element = "") => Boolean(sky && WEATHER[sky.type]?.chill && sky.by !== actor && element !== "ice");
export const weatherBoost = (sky, element) => WEATHER[sky]?.boost[element] ?? 1;
// Drawn over the arena and under the fighters' words. Fades in and out.
export function drawWeather(ctx, w, h, sky, time, ground = h * .8) {
  if (!sky) return;
  const rule = WEATHER[sky.type], age = rule.time - sky.left, strength = Math.min(1, age / .7, sky.left / 1.1);
  if (strength <= 0) return;
  ctx.save();
  if (sky.type === "rain") {
    ctx.fillStyle = "rgba(24,38,74," + .26 * strength + ")"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(196,224,255," + .5 * strength + ")"; ctx.lineWidth = Math.max(1, w / 420); ctx.lineCap = "round";
    ctx.beginPath();
    const long = h * .045;
    for (let i = 0; i < 70; i++) {
      const seed = i * 137.5, fall = (time * (1.5 + (i % 5) * .16) + seed * .013) % 1.15, x = (seed * 7.3 % (w * 1.2)) - fall * h * .16, y = fall * h - long;
      ctx.moveTo(x, y); ctx.lineTo(x - long * .16, y + long);
    }
    ctx.stroke();
  } else if (sky.type === "snow") {
    // The light goes out of the day, the floor turns white, and it comes in sideways.
    ctx.fillStyle = "rgba(176,206,240," + .30 * strength + ")"; ctx.fillRect(0, 0, w, h);
    const floor = ctx.createLinearGradient(0, ground - h * .09, 0, h); floor.addColorStop(0, "rgba(240,249,255,0)"); floor.addColorStop(.28, "rgba(240,249,255," + .62 * strength + ")"); floor.addColorStop(1, "rgba(226,241,255," + .72 * strength + ")");
    ctx.fillStyle = floor; ctx.fillRect(0, ground - h * .09, w, h);
    const unit = Math.min(w, h), gust = 1 + .5 * Math.sin(time * .9);
    // Three depths: far and slow, near and fast.
    for (const [count, size, speed, alpha] of [[70, .0032, .22, .65], [46, .0062, .40, .85], [16, .012, .72, .9]]) {
      ctx.fillStyle = "rgba(255,255,255," + alpha * strength + ")"; ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const seed = i * .6180339 + size * 91, fall = (time * speed * (.8 + (i % 5) * .1) + seed * 1.7) % 1, x = ((seed * 3.7 - time * speed * .55 * gust - fall * .3) % 1 + 1) % 1 * w * 1.1 - w * .05 + Math.sin(time * 1.6 + i) * unit * .012, y = fall * h * 1.08 - h * .04, r = unit * size * (.7 + (i % 4) * .2);
        ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255," + .34 * strength + ")"; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, unit * .004);
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const k = (time * (.5 + i % 3 * .12) + i * .377) % 1, y = h * (.12 + i * .083), x = w * (1.15 - k * 1.5), long = w * .16; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + long * .5, y - unit * .02, x + long, y + unit * .01); } ctx.stroke();
    // Frost creeps in from the corners of the picture.
    const rime = ctx.createRadialGradient(w / 2, h * .48, unit * .42, w / 2, h * .48, Math.hypot(w, h) * .56); rime.addColorStop(0, "rgba(235,248,255,0)"); rime.addColorStop(1, "rgba(235,248,255," + .60 * strength + ")"); ctx.fillStyle = rime; ctx.fillRect(0, 0, w, h);
  } else {
    const glow = ctx.createLinearGradient(w * .75, 0, w * .2, h * .9);
    glow.addColorStop(0, "rgba(255,226,140," + .42 * strength + ")"); glow.addColorStop(.5, "rgba(255,214,120," + .14 * strength + ")"); glow.addColorStop(1, "rgba(255,214,120,0)");
    ctx.globalCompositeOperation = "screen"; ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,240,190," + .13 * strength + ")";
    for (let i = 0; i < 4; i++) {
      const x = w * (.95 - i * .19) + Math.sin(time * .35 + i) * w * .015, wide = w * (.05 + (i % 2) * .035);
      ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + wide, -4); ctx.lineTo(x + wide * 1.5 - h * .34, h * .92); ctx.lineTo(x - h * .42, h * .92); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
