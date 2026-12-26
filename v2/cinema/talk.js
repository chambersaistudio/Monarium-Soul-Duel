// A voiced story line: scene art, the speaker's portrait, and the words arriving
// with the voice. Pure function of time; the voice itself is played by the caller.
import { clamp01, mix, phase, smooth, easeOut } from "../fx/kit.js";
function wrap(c, text, width) { const lines = []; let line = ""; for (const word of text.split(" ")) { const next = line ? line + " " + word : word; if (c.measureText(next).width > width && line) { lines.push(line); line = word; } else line = next; } lines.push(line); return lines; }
export function drawTalk(c, w, h, t, { scene, portrait, partner, name, text, start = .5, seconds = 2.6, voice = true, focus = [.72, .5], accent = "#8fd8ff" }) {
  const wide = w > h, s = Math.max(w / scene.width, h / scene.height) * mix(1.05, 1.14, smooth(phase(t, 0, 5))), unit = Math.min(w, h);
  c.save(); const place = (size, full, at) => Math.min(0, Math.max(size - full, size / 2 - full * at));
  c.drawImage(scene, place(w, scene.width * s, focus[0]), place(h, scene.height * s, focus[1]), scene.width * s, scene.height * s);
  const g = c.createLinearGradient(0, h * .45, 0, h); g.addColorStop(0, "rgba(6,12,26,0)"); g.addColorStop(1, "rgba(6,12,26,.88)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const box = { x: w * (wide ? .14 : .04), w: w * (wide ? .72 : .92), h: h * (wide ? .27 : .165) }; box.y = h - box.h - h * (wide ? .05 : .055);
  if (partner) { const p = unit * (wide ? .42 : .46), y = box.y - p * .95 + Math.sin(t * 2.1) * unit * .012, k = easeOut(phase(t, .15, .6)); c.save(); c.globalAlpha = k; c.translate(w * (wide ? .72 : .80), y); c.scale(-1, 1); c.drawImage(partner, -p / 2, -p * .15, p, p); c.restore(); }
  { const p = wide ? h * .74 : w * .94, k = easeOut(phase(t, 0, .4)), talk = voice && t > start && t < start + seconds ? Math.sin(t * 17) * unit * .0025 : 0; c.save(); c.globalAlpha = k; c.drawImage(portrait, w * (wide ? .16 : -.06) - (1 - k) * w * .15, box.y - p + p * .04 + talk + Math.sin(t * 1.6) * unit * .002, p, p); c.restore(); }
  const r = unit * .026, up = (1 - easeOut(phase(t, .1, .4))) * h * .05; c.globalAlpha = easeOut(phase(t, .1, .4)); c.translate(0, up);
  c.fillStyle = "rgba(9,18,34,.95)"; c.strokeStyle = accent; c.lineWidth = unit * .005; c.beginPath(); c.roundRect(box.x, box.y, box.w, box.h, r); c.fill(); c.stroke();
  const fs = unit * (wide ? .062 : .047); c.font = "700 " + fs * .98 + "px Georgia, serif"; c.textBaseline = "middle"; const tab = c.measureText(name).width + fs * 1.6;
  c.fillStyle = "#0d2138"; c.beginPath(); c.roundRect(box.x + r, box.y - fs * .95, tab, fs * 1.75, r * .7); c.fill(); c.stroke(); c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(name, box.x + r + fs * .8, box.y - fs * .05);
  c.font = "600 " + fs + "px 'DM Sans', system-ui, sans-serif"; c.fillStyle = "#f1f6fb"; const shown = Math.floor(text.length * clamp01((t - start) / seconds)); let used = 0;
  wrap(c, text, box.w - fs * 2.4).forEach((line, i) => { const part = line.slice(0, Math.max(0, shown - used)); used += line.length + 1; c.fillText(part, box.x + fs * 1.1, box.y + fs * (1.75 + i * 1.4)); });
  // Voice on or off, in the corner of the box.
  const mx = box.x + box.w - fs * 1.35, my = box.y - fs * .05, m = fs * .78; c.fillStyle = "#0d2138"; c.beginPath(); c.arc(mx, my, m * 1.12, 0, 7); c.fill(); c.stroke(); c.strokeStyle = c.fillStyle = voice ? "#ffe7a8" : "#7f93a8"; c.lineWidth = m * .14; c.lineCap = "round";
  c.beginPath(); c.roundRect(mx - m * .22, my - m * .62, m * .44, m * .75, m * .22); c.fill(); c.beginPath(); c.arc(mx, my - m * .08, m * .42, .25, Math.PI - .25); c.moveTo(mx, my + m * .34); c.lineTo(mx, my + m * .6); c.stroke();
  if (shown >= text.length) { const b = Math.sin(t * 7) * fs * .12; c.fillStyle = accent; c.beginPath(); c.moveTo(box.x + box.w - fs * 1.7, box.y + box.h - fs * 1.05 + b); c.lineTo(box.x + box.w - fs * .9, box.y + box.h - fs * 1.05 + b); c.lineTo(box.x + box.w - fs * 1.3, box.y + box.h - fs * .55 + b); c.fill(); }
  c.restore();
}
