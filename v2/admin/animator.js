// Monarium Studio · Move animator. Every battle move, shown as the poses it is
// built from, in order. Tap a pose to swap it or take it out, play the move at
// quarter speed, and keep the result on this device. Timing, damage and range
// belong to the move itself and never change here.
import './style.css';
import './move-pool.css';
import './animator.css';
import { monari } from '../data.js';
import { moveLibrary } from '../loadouts.js';
import { moveType, slotType, typeTag, MOVE_TYPES } from '../move-type.js';
import { TRACKS } from '../choreo-tracks.js';
import { drawnTrack, trackFor, parseTrack, validTrack, sheetsFor } from '../choreo.js';
import { attackKind } from '../combat-rules.js';
import { techniqueIdentity } from '../technique-identity.js';
import { savePoseEdit, poseEdits, allPoseEdits } from '../pose-edits.js';
import { protectDisplayVocabulary } from '../vocabulary.js';

const app = document.querySelector('#admin-app'); protectDisplayVocabulary(app);
document.title = 'Monarium Studio · Move animator';
const enabled = import.meta.env.DEV || import.meta.env.VITE_ENABLE_ADMIN === 'true';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const params = new URLSearchParams(location.search);
const roster = Object.values(monari).sort((a, b) => a.name.localeCompare(b.name));
let id = monari[params.get('id')] ? params.get('id') : 'umbrelette', slot = params.get('move') || '', picked = null, speed = 1, form = 'normal';
let past = [], token = 0;

// Everything this Monari can be seen doing, with the track slot each one uses.
function movesOf(id) {
  const m = monari[id], s = TRACKS[id];
  const list = s.basic.map((_, i) => ({ slot: 'basic-' + i, name: m.moves[0] + (s.basic.length > 1 ? ' · hit ' + (i + 1) : ''), group: 'Tap attack', input: 'strike', count: i, type: slotType(m, 'strike'), action: { move: 'strike', kind: 'melee' } }));
  list.push({ slot: 'charged', name: m.moves[1], group: 'Charged attack', input: 'heavy', type: slotType(m, 'heavy'), action: { move: 'heavy', kind: m.charged?.kind || 'melee' } });
  const kit = m.techniques.map(t => t.id);
  for (const t of moveLibrary(id)) {
    const own = Object.hasOwn(s.moves, techniqueIdentity(t));
    if (!own && !kit.includes(t.id)) continue;
    const action = { move: t.clip, technique: t, animationClip: t.animationClip, kind: t.kind || attackKind({ id }, { move: t.clip, technique: t }) };
    if (drawnTrack(id, action)) list.push({ slot: techniqueIdentity(t), name: t.name, group: kit.includes(t.id) ? 'Moves in the starting kit' : 'Moves learned later', technique: t, type: moveType(m, t), action });
  }
  list.push({ slot: 'burst', name: m.moves[3], group: 'Soul Burst', input: 'signature', type: slotType(m, 'signature'), action: { move: 'signature', kind: m.burst?.kind || attackKind({ id }, { move: 'signature' }) } });
  return list;
}
const current = () => { const list = movesOf(id); return list.find(m => m.slot === slot) || list[0]; };
const text = move => trackFor(id, move.action, (move.count || 0) + 1);
const art = () => form === 'astral' ? 'uvee-astral' : id;
const pose = code => '/v2/assets/hd/' + art() + '/pose-' + code[0] + '/' + String(Number(code[1])).padStart(2, '0') + '.webp';

// The track as editable parts: arrays of words, exactly as they are written.
const PARTS = [['wind', 'Wind-up', 'before the move goes off'], ['run', 'Run-up', 'while closing in'], ['pre', 'Just before the hit', ''], ['hits', 'The hit', 'one pose per hit'], ['end', 'Recovery', 'on the way back to ready']];
const split = t => Object.fromEntries(t.split('|').map((p, i) => [PARTS[i][0], p.trim().split(/\s+/).filter(Boolean)]));
const join = p => PARTS.map(([k]) => p[k].join(' ')).join(' | ');
const codesIn = word => word.split('>').map(w => w.split('.')[0]);
const needed = { wind: 1, hits: 1, end: 1 };

function change(edit) {
  const move = current(), before = poseEdits(id)[move.slot] || '', parts = split(text(move));
  edit(parts);
  const next = join(parts);
  if (!validTrack(id, next)) return say('That would leave the move without a pose it needs.');
  past.push({ id, slot: move.slot, before });
  const saved = savePoseEdit(id, move.slot, next === drawnTrack(id, move.action, (move.count || 0) + 1) ? '' : next);
  render(); play();
  say(saved ? 'Saved on this device. Your game here uses it from the next duel.' : 'This browser would not save it, so it lasts until you close the page.');
}
const say = message => { const el = app.querySelector('#anim-status'); if (el) el.textContent = message; };

function tile(part, index, word) {
  const codes = codesIn(word), removable = part !== 'run' && split(text(current()))[part].length > (needed[part] || 0);
  return codes.map((code, n) => {
    const on = picked && picked.part === part && picked.index === index && picked.n === n;
    return '<div class="anim-tile' + (on ? ' active' : '') + '"><button type="button" data-pick="' + part + ':' + index + ':' + n + '" aria-label="Pose ' + code + ', tap to swap"><img src="' + pose(code) + '" alt="" loading="lazy" width="110" height="110"><span>' + code.toUpperCase() + '</span></button>' +
      (removable || (codes.length > 1 && n === 0) ? '<button type="button" class="anim-remove" data-remove="' + part + ':' + index + ':' + n + '" aria-label="Remove pose ' + code + '">×</button>' : '') + '</div>';
  }).join('');
}
function strip(move) {
  const parts = split(text(move)), hits = move.action.kind === 'projectile' ? 'Release' : 'The hit';
  return PARTS.map(([key, label, note]) => {
    if (key === 'run') {
      if (!parts.run.length) return '';
      const cycle = parts.run[0] === 'r';
      return '<section class="anim-part"><h3>' + label + '<small>' + note + '</small></h3><div class="anim-tiles">' + (cycle
        ? Array.from({ length: 8 }, (_, i) => '<div class="anim-tile still"><img src="' + pose('r' + (i + 1)) + '" alt="" loading="lazy" width="110" height="110"><span>R' + (i + 1) + '</span></div>').join('')
        : tile('run', 0, parts.run[0])) + '</div>' + (cycle ? '<p class="anim-note">A full run cycle. Fix a single frame of it in the <a href="/admin/frames?id=' + art() + '&clip=pose-r">Frame editor</a>.</p>' : '') + '</section>';
    }
    if (!parts[key].length && move.action.kind === 'projectile') return '';
    return '<section class="anim-part' + (key === 'hits' ? ' hit' : '') + '"><h3>' + (key === 'hits' ? hits : label) + '<small>' + note + '</small></h3><div class="anim-tiles">' + parts[key].map((w, i) => tile(key, i, w)).join('') +
      (key === 'hits' ? '' : '<button type="button" class="anim-add" data-add="' + key + '">+<small>Add pose</small></button>') + '</div></section>';
  }).join('');
}
function palette() {
  if (!picked) return '';
  const codes = [...sheetsFor(id)].flatMap(s => Array.from({ length: 8 }, (_, i) => s + (i + 1)));
  const now = picked.code;
  return '<section class="anim-palette" role="group" aria-label="Choose a pose"><header><strong>' + (picked.add ? 'Choose a pose to add' : 'Swap ' + now.toUpperCase() + ' for') + '</strong>' +
    (picked.add ? '' : '<a href="/admin/frames?id=' + art() + '&clip=pose-' + now[0] + '&frame=' + now[1] + '">Clean up this drawing ↗</a>') + '<button type="button" data-close>Close</button></header><div class="anim-tiles">' +
    codes.map(c => '<div class="anim-tile' + (c === now ? ' active' : '') + '"><button type="button" data-use="' + c + '" aria-label="Use pose ' + c + '"><img src="' + pose(c) + '" alt="" loading="lazy" width="110" height="110"><span>' + c.toUpperCase() + '</span></button></div>').join('') + '</div></section>';
}
function render() {
  const list = movesOf(id), move = current(), groups = [...new Set(list.map(m => m.group))], edited = poseEdits(id), total = Object.values(allPoseEdits()).reduce((n, e) => n + Object.keys(e).length, 0);
  slot = move.slot;
  history.replaceState(null, '', location.pathname + '?id=' + id + '&move=' + encodeURIComponent(slot));
  if (!app.querySelector('.anim-page')) {
    app.innerHTML = '<header class="studio-header"><a class="brand" href="/admin">◆ <span>MONARIUM <b>STUDIO</b></span></a><nav><a href="/admin/appearance">Appearance</a><a href="/admin/frames">Frame editor</a><a class="active" href="/admin/animator">Move animator</a><a href="/admin/moves">Move pool</a><a href="/admin/database">Database</a><a href="/admin/monari-intake">Review queue & Codex</a><a href="/" target="_blank" rel="noopener">Play test game ↗</a></nav></header>' +
      '<main class="anim-page"><h1>Move animator</h1><p class="anim-intro">Pick a move, play it slowly, then tap any pose to swap it or × to take it out.</p><div class="anim-pickers"></div><div class="anim-stage"><canvas width="900" height="480"></canvas><div class="anim-controls"></div></div><p id="anim-status" role="status"></p><div class="anim-strip"></div><div class="anim-swap"></div><div class="anim-foot"></div></main>';
  }
  const option = (value, label, now) => '<option value="' + esc(value) + '"' + (value === now ? ' selected' : '') + '>' + esc(label) + '</option>';
  app.querySelector('.anim-pickers').innerHTML = '<label>Monari<select id="anim-monari">' + roster.map(m => option(m.id, m.name, id)).join('') + '</select></label><label>Move<select id="anim-move">' +
    groups.map(g => '<optgroup label="' + g + '">' + list.filter(m => m.group === g).map(m => option(m.slot, (edited[m.slot] ? '● ' : '') + m.name, slot)).join('') + '</optgroup>').join('') + '</select></label>' +
    (id === 'uvee' ? '<label>Form<select id="anim-form">' + option('normal', 'Uvee', form) + option('astral', 'Astral Bloom', form) + '</select></label>' : '');
  app.querySelector('.anim-controls').innerHTML = typeTag(move.type) + '<button type="button" data-play>▶ Play</button><span role="group" aria-label="Speed">' + [[1, 'Full'], [.5, '½'], [.25, '¼']].map(([v, l]) => '<button type="button" data-speed="' + v + '" aria-pressed="' + (speed === v) + '" class="' + (speed === v ? 'active' : '') + '">' + l + '</button>').join('') + '</span>';
  app.querySelector('.anim-strip').innerHTML = strip(move);
  app.querySelector('.anim-swap').innerHTML = palette();
  app.querySelector('.anim-foot').innerHTML = '<button type="button" data-undo' + (past.length ? '' : ' disabled') + '>Undo</button><button type="button" data-reset' + (edited[slot] ? '' : ' disabled') + '>Put this move back</button><button type="button" class="primary" data-copy' + (total ? '' : ' disabled') + '>Copy my changes (' + total + ')</button><p>Changes stay on this device. Copy them and paste them to Claude to put them in the game for everyone.</p>';
}

async function play() {
  const mine = ++token, move = current(), canvas = app.querySelector('canvas'), ctx = canvas.getContext('2d');
  if (!app.querySelector('#anim-status').textContent) say('Loading…');
  const [{ Duel }, { warmDuel, warmAction }] = await Promise.all([import('../duel.js'), import('../frame-cache.js')]);
  const sheets = [...new Set(codesOf(text(move)).map(c => 'pose-' + c[0]))];
  await Promise.all([warmDuel(id), warmDuel('droplet'), ...sheets.map(s => warmAction(art(), s))]);
  if (mine !== token || !canvas.isConnected) return;
  const t = move.technique, others = monari[id].techniques.map(x => x.id).filter(k => k !== t?.id);
  const d = new Duel(id, 'droplet', 'practice', { hint() {}, finish() {} }, [], { random: () => .5, partners: { [id]: { level: Math.max(30, t?.level || 1) } }, loadouts: t ? { [id]: [t.id, ...others].slice(0, 4) } : {} });
  d.ai = Infinity; d.p.aura = d.e.aura = 100; d.e.max = d.e.hp = 100000; d.p.burst = 100;
  if (form === 'astral' && id === 'uvee') d.p.formTime = 60;
  if (move.count) d.p.basicCount = move.count;
  // A counter needs someone running in, exactly as in a duel.
  let wait = 0;
  if (move.type === 'stand') { d.startAction(d.e, 'strike'); wait = .10; }
  const begin = () => move.input ? d.move(move.input) : d.move('tech' + Math.max(0, d.p.techniques.findIndex(x => x.id === t.id)));
  let last = performance.now(), time = 0, started = false;
  if (/^Loading/.test(app.querySelector('#anim-status').textContent)) say('');
  const tick = now => {
    if (mine !== token || !canvas.isConnected) return;
    const dt = Math.min(.05, (now - last) / 1000) * speed; last = now;
    if (time >= wait && !started) { started = true; begin(); }
    time += dt; d.update(dt); d.draw(ctx, 900, 480, 480);
    if (time < 6 && (d.p.act || d.projectiles.length || time < 1)) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const codesOf = t => { const p = parseTrack(t); return [...p.wind, ...p.pre, ...p.hits, ...p.end].flatMap(b => b.lead ? [b.pose, b.lead.pose] : [b.pose]).concat(p.run ? [p.run.pose + (p.run.pose === 'r' ? '1' : '')] : []); };

if (!enabled) app.innerHTML = '<main><h1>Admin tools are disabled</h1></main>';
else {
  render(); play();
  app.addEventListener('change', event => {
    const t = event.target; picked = null;
    if (t.id === 'anim-monari') { id = t.value; slot = ''; form = 'normal'; } else if (t.id === 'anim-move') slot = t.value; else if (t.id === 'anim-form') form = t.value; else return;
    say(''); render(); play();
  });
  app.addEventListener('click', async event => {
    const b = event.target.closest('button'); if (!b) return;
    const at = value => { const [part, index, n] = value.split(':'); return { part, index: Number(index), n: Number(n) }; };
    if (b.dataset.play !== undefined) return play();
    if (b.dataset.speed) { speed = Number(b.dataset.speed); render(); return play(); }
    if (b.dataset.close !== undefined) { picked = null; return render(); }
    if (b.dataset.pick) { const p = at(b.dataset.pick); picked = { ...p, code: codesIn(split(text(current()))[p.part][p.index])[p.n] }; render(); app.querySelector('.anim-palette').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (b.dataset.add) { picked = { add: true, part: b.dataset.add }; render(); app.querySelector('.anim-palette').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (b.dataset.remove) {
      const p = at(b.dataset.remove); picked = null;
      return change(parts => { const words = parts[p.part][p.index].split('>'); if (words.length > 1) parts[p.part][p.index] = words[1 - p.n]; else parts[p.part].splice(p.index, 1); });
    }
    if (b.dataset.use) {
      const p = picked, code = b.dataset.use; picked = null;
      return change(parts => {
        if (p.add) { parts[p.part].push(code); return; }
        if (p.part === 'run') { parts.run[0] = code; return; }
        const words = parts[p.part][p.index].split('>'); words[p.n] = [code, ...words[p.n].split('.').slice(1)].join('.'); parts[p.part][p.index] = words.join('>');
      });
    }
    if (b.dataset.undo !== undefined) { const last = past.pop(); if (!last) return; savePoseEdit(last.id, last.slot, last.before); id = last.id; slot = last.slot; picked = null; render(); say('Undone.'); return play(); }
    if (b.dataset.reset !== undefined) { past.push({ id, slot, before: poseEdits(id)[slot] }); savePoseEdit(id, slot, ''); picked = null; render(); say('This move is back to how it ships.'); return play(); }
    if (b.dataset.copy !== undefined) {
      const lines = Object.entries(allPoseEdits()).flatMap(([who, moves]) => Object.entries(moves).map(([key, value]) => who + ' / ' + key + ': ' + value)).join('\n');
      try { await navigator.clipboard.writeText('Monarium move animator changes\n' + lines); say('Copied. Paste it to Claude.'); }
      catch { say(lines); }
    }
  });
}
