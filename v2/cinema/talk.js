// The dialogue box: the speaker's face, their name, words that arrive with the
// voice, a microphone to switch voices off, and answers to choose from.
import { TAU, clamp01, mix, phase, smooth, easeOut } from "../fx/kit.js";
function wrap(c, text, width) { const lines = []; let line = ""; for (const word of text.split(" ")) { const next = line ? line + " " + word : word; if (c.measureText(next).width > width && line) { lines.push(line); line = word; } else line = next; } lines.push(line); return lines; }
const INK = "rgba(10,14,32,.93)", TAB = "#141c3d";
function mic(c, x, y, m, on, accent) {
  c.save(); c.fillStyle = TAB; c.strokeStyle = accent; c.lineWidth = m * .10; c.beginPath(); c.arc(x, y, m, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = c.fillStyle = on ? "#ffe7a8" : "#8c98b8"; c.lineWidth = m * .13; c.lineCap = "round"; c.beginPath(); c.roundRect(x - m * .20, y - m * .56, m * .40, m * .68, m * .20); c.fill();
  c.beginPath(); c.arc(x, y - m * .06, m * .38, .2, Math.PI - .2); c.moveTo(x, y + m * .32); c.lineTo(x, y + m * .55); c.stroke();
  if (!on) { c.strokeStyle = "#ff7d8c"; c.beginPath(); c.moveTo(x - m * .5, y - m * .5); c.lineTo(x + m * .5, y + m * .5); c.stroke(); } c.restore();
}
// Where everything goes. The same numbers place the real, tappable buttons.
// Room for a phone's notch and home bar.
const edge = { top: 0, bottom: 0 };
export const setEdges = (top, bottom) => { edge.top = top; edge.bottom = bottom; };
export function talkLayout(w, h, answers = 0) {
  const safe = edge.bottom;
  const wide = w > h, u = Math.min(w, h), fs = wide ? Math.min(h * .062, 24) : Math.min(w * .049, 25), pad = u * .035, bw = wide ? Math.min(w * .78, 980) : w - pad * 2, bh = fs * (wide ? 4.9 : 6.4), x = (w - bw) / 2, y = h - bh - pad - safe, m = Math.max(fs * .95, 17);
  const ah = Math.max(fs * 2.5, 46), box = { x, y, w: bw, h: bh, fs, wide };
  return { box, mic: { x: x + bw - m * 1.5, y: y - m * .15, r: m }, skip: { x: w - pad - fs * 5.2, y: pad + Math.max(edge.top, wide ? 0 : fs * .9), w: fs * 5.2, h: Math.max(fs * 2, 40) }, answers: Array.from({ length: answers }, (_, i) => ({ x, y: y - (answers - i) * (ah + fs * .45) - fs * 1.1, w: wide ? Math.min(bw * .47, fs * 18) : bw, h: ah })) };
}
export function drawTalk(c, w, h, t, { read = false, name, text, seconds = 2, voice = true, accent = "#b9a4ff", face = null, waiting = false, answers = [], picked = -1, appear = 1 }) {
  const place = talkLayout(w, h, answers.length), { box } = place, { fs } = box, r = fs * .75, k = easeOut(clamp01(appear));
  c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * fs * 2);
  const g = c.createLinearGradient(0, box.y - fs * 7, 0, h); g.addColorStop(0, "rgba(6,8,22,0)"); g.addColorStop(1, "rgba(6,8,22,.86)"); c.fillStyle = g; c.fillRect(0, box.y - fs * 7, w, h);
  c.fillStyle = INK; c.strokeStyle = accent; c.lineWidth = fs * .10; c.beginPath(); c.roundRect(box.x, box.y, box.w, box.h, r); c.fill(); c.stroke();
  let left = box.x + fs * 1.1;
  if (face) { const s = box.h - fs * 1.0, fx = box.x + fs * .5, fy = box.y + fs * .5; c.save(); c.beginPath(); c.roundRect(fx, fy, s, s, r * .7); c.clip(); const bg = c.createLinearGradient(0, fy, 0, fy + s); bg.addColorStop(0, "#3a2f7a"); bg.addColorStop(1, "#ff9a62"); c.fillStyle = bg; c.fillRect(fx, fy, s, s); face(c, fx, fy, s); c.restore(); c.lineWidth = fs * .06; c.beginPath(); c.roundRect(fx, fy, s, s, r * .7); c.stroke(); left = fx + s + fs * .8; }
  c.font = `800 ${fs * .92}px 'Nunito Variable', 'Trebuchet MS', system-ui, sans-serif`; c.textBaseline = "middle"; c.textAlign = "left"; const tab = c.measureText(name).width + fs * 1.6, tx = box.x + r;
  c.fillStyle = TAB; c.lineWidth = fs * .10; c.beginPath(); c.roundRect(tx, box.y - fs * .95, tab, fs * 1.75, r * .7); c.fill(); c.stroke(); c.fillStyle = "#fff"; c.fillText(name, tx + fs * .8, box.y - fs * .06);
  c.font = `700 ${fs}px 'Nunito Variable', 'Trebuchet MS', system-ui, sans-serif`; c.fillStyle = "#f3f5ff"; const shown = Math.floor(text.length * clamp01(t / Math.max(.01, seconds))); let used = 0;
  const lines = wrap(c, text, box.x + box.w - fs * 1.1 - left), top = box.y + box.h * .54 - (lines.length - 1) * fs * .70; lines.forEach((line, i) => { c.fillText(line.slice(0, Math.max(0, shown - used)), left, top + i * fs * 1.40); used += line.length + 1; });
  if (!read) mic(c, place.mic.x, place.mic.y, place.mic.r, voice, accent);
  if (waiting && !answers.length) { const b = Math.sin(t * 7) * fs * .12, ax = box.x + box.w - fs * 1.3, ay = box.y + box.h - fs * 1.05 + b; c.fillStyle = accent; c.beginPath(); c.moveTo(ax - fs * .42, ay); c.lineTo(ax + fs * .42, ay); c.lineTo(ax, ay + fs * .52); c.fill(); }
  c.font = `700 ${fs * (box.wide ? .84 : .94)}px 'Nunito Variable', 'Trebuchet MS', system-ui, sans-serif`;
  answers.forEach((answer, i) => { const a = place.answers[i], on = picked === i; c.fillStyle = on ? accent : "rgba(20,28,61,.95)"; c.strokeStyle = accent; c.lineWidth = fs * .09; c.beginPath(); c.roundRect(a.x, a.y, a.w, a.h, r); c.fill(); c.stroke(); c.fillStyle = on ? "#0a0e20" : "#ffffff"; c.fillText(answer, a.x + fs * 2, a.y + a.h / 2, a.w - fs * 2.7); c.fillStyle = on ? "#0a0e20" : accent; c.beginPath(); c.moveTo(a.x + fs * .85, a.y + a.h / 2 - fs * .34); c.lineTo(a.x + fs * 1.4, a.y + a.h / 2); c.lineTo(a.x + fs * .85, a.y + a.h / 2 + fs * .34); c.fill(); });
  c.restore();
}
export function drawSkip(c, w, h, t, alpha = 1) { const { skip, box } = talkLayout(w, h); c.save(); c.globalAlpha = alpha * .85; c.fillStyle = "rgba(10,14,32,.55)"; c.beginPath(); c.roundRect(skip.x, skip.y, skip.w, skip.h, skip.h / 2); c.fill(); c.fillStyle = "#fff"; c.font = `700 ${box.fs * .86}px 'Nunito Variable', 'Trebuchet MS', system-ui, sans-serif`; c.textAlign = "left"; c.textBaseline = "middle"; const y = skip.y + skip.h / 2; c.fillText("Skip", skip.x + box.fs * .95, y + 1); for (const o of [0, .5]) { const x = skip.x + skip.w - box.fs * (1.80 - o); c.beginPath(); c.moveTo(x, y - box.fs * .32); c.lineTo(x + box.fs * .48, y); c.lineTo(x, y + box.fs * .32); c.fill(); } c.restore(); }
