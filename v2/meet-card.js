// Meeting somebody who could become the first partner (creator, Jan 2): no list of little heads. The three
// stand in front of the field station, you walk up to one, and there it is: its whole body, alive, one at
// a time. Arrows with faces and names lead to the other two.
// The drawings: tools/hd-art/meet.py. 0 stands, 1 blinks, 2 smiles, 3 is curious, 4 its own greeting,
// 5 hops, 6 shy or proud, 7 waves.
export const NEWCOMERS = Object.freeze([["flarepaw", -43, 24], ["droplet", 0, 28], ["sproutodon", 43, 24]]);
export const ARRIVAL = Object.freeze({ x: 286, y: 480 }); // where a new game begins: right in front of them
export const WELCOME = Object.freeze([
  ["ellis", "Welcome! I’m Dr. Ellis. I study Monari, and today you’re joining my team as a Field Bonder."],
  ["ellis", "Every Bonder needs a partner, and these three have been waiting all morning to meet you."],
  ["ellis", "Go say hi to them, and take your time. Pick the one you feel a connection with."],
]);
const ABOUT = {
  flarepaw: { like: "Brave and quick", text: "It never waits for somebody else to go first. In a duel it gets up close and strikes with burning paws.", join: "Flarepaw holds out a glowing paw for you to shake.", idle: [2, 7, 4, 3, 6, 5] },
  droplet: { like: "Playful and strong", text: "It can’t sit still, and it laughs a lot. In a duel it hits hard with its fists and with water.", join: "Droplet balances a bubble on its hand and holds it out to you.", idle: [2, 3, 7, 6, 4, 5] },
  sproutodon: { like: "Gentle and tough", text: "It takes its time with everything. In a duel it’s slow, but it’s very hard to hurt.", join: "Sproutodon sits down right next to you and leans against your leg.", idle: [2, 7, 3, 6, 4, 5] },
};
const HELD = { 2: 1.5, 3: 1.3, 4: 1.9, 5: .78, 6: 1.6, 7: 1.7 }, sheets = new Map();
const sheetOf = id => { if (!sheets.has(id)) { const img = new Image(); img.src = "/v2/assets/hd/meet/" + id + ".webp"; sheets.set(id, img); } return sheets.get(id); };
export const warmMeeting = () => NEWCOMERS.forEach(([id]) => sheetOf(id));
export const aboutNewcomer = id => ABOUT[id];
// What it does `t` seconds after the card opened: [drawing, seconds into it].
export function bitAt(id, t) {
  const plan = ABOUT[id].idle; let left = t - .5; if (left < 0) return [0, t];
  for (let i = 0; ; i++) { const act = plan[i % plan.length], rest = i % 2 ? 2.1 : 1.5; if (left < HELD[act]) return [act, left]; left -= HELD[act]; if (left < rest) return [left > rest * .55 && left < rest * .55 + .13 ? 1 : 0, left + 1]; left -= rest; }
}
const TAU = Math.PI * 2, spark = { flarepaw: ["#ffd27a", "#ff7a2f"], droplet: ["#d8f4ff", "#58b7ff"], sproutodon: ["#eaffb0", "#7fd13a"] };
function paint(c, w, h, id, color, t, joined) {
  c.clearRect(0, 0, w, h); const ground = h * .90, tall = Math.min(h * .84, w * .98), x = w / 2, img = sheetOf(id), [a, b] = spark[id];
  const glow = c.createRadialGradient(x, h * .52, 0, x, h * .52, Math.max(w, h) * .56); glow.addColorStop(0, color + "88"); glow.addColorStop(1, color + "00"); c.fillStyle = glow; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { const k = (i * .377 + t * (.10 + i % 4 * .03)) % 1, px = x + Math.sin(i * 2.4 + t * .5) * w * .46, py = ground - k * h * .86, r = (1.4 + i % 3) * h / 320; c.globalAlpha = Math.sin(Math.PI * k) * .75; c.fillStyle = i % 2 ? a : b; c.beginPath(); if (id === "sproutodon") c.ellipse(px, py, r * 1.9, r * .9, t + i, 0, TAU); else c.arc(px, py, r, 0, TAU); c.fill(); } c.globalAlpha = 1;
  const [act, u] = joined >= 0 ? joined < 1.5 ? [4, joined] : joined < 2.28 ? [5, joined - 1.5] : [2, joined - 2.28] : bitAt(id, t), hop = act === 5 ? Math.sin(Math.PI * Math.min(1, u / HELD[5])) : 0;
  c.fillStyle = "rgba(10,6,34,.42)"; c.beginPath(); c.ellipse(x, ground + tall * .012, tall * .25 * (1 - .28 * hop), tall * .036 * (1 - .28 * hop), 0, 0, TAU); c.fill();
  if (!img.complete || !img.naturalWidth) return;
  // A new pose lands with a little squash, and it never stops breathing.
  const land = act === 0 || act === 1 ? 0 : Math.exp(-u * 9) * Math.cos(u * 22), breath = Math.sin(t * 2.7), sy = 1 + .010 * breath + .055 * land, sx = 1 - .006 * breath - .045 * land, rock = act === 7 ? Math.sin(u * 9) * .022 : act === 3 ? Math.sin(u * 3) * .012 : 0;
  c.save(); c.translate(x, ground - hop * tall * .16); c.rotate(rock); c.scale(tall / 590 * sx, tall / 590 * sy); c.imageSmoothingQuality = "high"; c.drawImage(img, act % 4 * 600, (act >> 2) * 640, 600, 640, -300, -628, 600, 640); c.restore();
}
// `tools`: what main.js lends (portrait, badges, icon, name). `joined`: it has been asked, and answers.
export function meetCard(id, { monari, portrait, badges, icon, joined = false }) {
  const order = NEWCOMERS.map(([who]) => who), at = order.indexOf(id), side = step => { const who = order[(at + step + order.length) % order.length]; return '<button type="button" class="meet-side ' + (step < 0 ? "left" : "right") + '" data-do="meet-' + who + '" style="--element:' + monari[who].color + '" aria-label="Meet ' + monari[who].name + '">' + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (step < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7") + '"/></svg><img src="' + portrait(who) + '" alt=""><span>' + monari[who].name + "</span></button>"; }, m = monari[id], own = ABOUT[id];
  return '<div class="sheet-head"><h2>' + (joined ? "A new partner" : "Say hi to " + m.name) + '</h2></div><div class="meet' + (joined ? " joined" : "") + '" style="--element:' + m.color + '"><div class="meet-view"><div class="meet-stage"><canvas class="meet-body" aria-label="' + m.name + '"></canvas></div>' + (joined ? "" : side(-1) + side(1)) + '</div><div class="meet-say">' +
    (joined ? "<h3>" + m.name + "</h3><p>" + own.join + " It looks like it wants to be your partner!</p><div class=\"meet-do\"><button type=\"button\" class=\"button gold\" data-do=\"join-" + id + '">Become partners</button><button type="button" class="button secondary" data-do="meet-' + id + '">Not yet</button></div>'
      : '<div class="meet-name"><h3>' + m.name + "</h3>" + badges(m) + "</div><b>" + own.like + "</b><p>" + own.text + '</p><div class="meet-do"><button type="button" class="button gold" data-do="ask-' + id + '">Choose ' + m.name + '</button></div><div class="meet-dots" aria-hidden="true">' + order.map(who => "<i" + (who === id ? ' class="on"' : "") + "></i>").join("") + "</div>") + "</div></div>";
}
// Draws for as long as the card is there.
export function playMeeting(root, id, color, joined = false) {
  const canvas = root.querySelector(".meet-body"); if (!canvas) return; const c = canvas.getContext("2d"), start = performance.now();
  const frame = now => { if (!canvas.isConnected) return; const box = canvas.getBoundingClientRect(), ratio = Math.min(3, devicePixelRatio || 1), zoom = canvas.clientWidth ? box.width / canvas.clientWidth : 1, w = Math.round(canvas.clientWidth * zoom * ratio), h = Math.round(canvas.clientHeight * zoom * ratio); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } const t = (now - start) / 1000; if (w && h) paint(c, w, h, id, color, Math.max(0, t), joined ? Math.max(0, t) : -1); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
