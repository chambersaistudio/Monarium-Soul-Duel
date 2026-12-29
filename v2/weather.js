// The sky over a duel. A few moves change it; some abilities live off it.
export const WEATHER = Object.freeze({
  rain: { name: "Rain", time: 12, boost: { water: 1.25, fire: .7 }, text: "Water attacks hit 25% harder, Fire attacks 30% softer." },
  sun: { name: "Sunlight", time: 12, boost: { fire: 1.15, light: 1.15, flora: 1.1, water: .8 }, text: "Fire and Light attacks hit 15% harder, Flora 10% harder, Water 20% softer." },
});
export const weatherBoost = (sky, element) => WEATHER[sky]?.boost[element] ?? 1;
// Drawn over the arena and under the fighters' words. Fades in and out.
export function drawWeather(ctx, w, h, sky, time) {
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
