// Monarium Studio · Move pool. A read-only browser for every move in the
// game, with the filters a designer needs: element, category, type, learner.
import './style.css';
import './move-pool.css';
import { monari } from '../data.js';
import { ELEMENT_COLORS, elementIcon } from '../element-assets.js';
import { MOVE_ELEMENTS } from '../move-library.js';
import { moveLibrary } from '../loadouts.js';
import { buildMovePool, filterMovePool, POOL_SOURCES, POOL_CATEGORIES } from '../move-pool.js';
import { createMovePreview } from './move-preview.js';
import { protectDisplayVocabulary } from '../vocabulary.js';

const app = document.querySelector('#admin-app'); protectDisplayVocabulary(app);
document.title = 'Monarium Studio · Move pool';
const enabled = import.meta.env.DEV || import.meta.env.VITE_ENABLE_ADMIN === 'true';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pool = enabled ? buildMovePool() : [];
const params = new URLSearchParams(location.search);
const state = { element: params.get('element') || '', category: params.get('category') || '', source: params.get('type') || '',
  learner: params.get('monari') || '', query: params.get('q') || '', playable: params.get('playable') === '1', sort: params.get('sort') || 'element' };
const preview = createMovePreview();
const SORT_LABELS = { element: 'Element', name: 'Name', power: 'Highest power', cost: 'Lowest Aura cost', cooldown: 'Shortest cooldown', level: 'Unlock level' };

function syncUrl() {
  const next = new URLSearchParams();
  for (const [key, name] of [['element', 'element'], ['category', 'category'], ['source', 'type'], ['learner', 'monari'], ['query', 'q']]) if (state[key]) next.set(name, state[key]);
  if (state.playable) next.set('playable', '1');
  if (state.sort !== 'element') next.set('sort', state.sort);
  history.replaceState(null, '', location.pathname + (next.size ? '?' + next : ''));
}
const count = filter => filterMovePool(pool, { ...state, ...filter }).length;
function chips() {
  const chip = (value, label, color) => '<button type="button" class="pool-chip' + (state.element === value ? ' active' : '') + '" data-element="' + value + '" aria-pressed="' + (state.element === value) + '"' +
    (color ? ' style="--chip:' + color + '"' : '') + '>' + (value ? elementIcon(value) : '') + '<span>' + label + '</span><b>' + count({ element: value }) + '</b></button>';
  return chip('', 'All', '') + MOVE_ELEMENTS.map(e => chip(e, e, ELEMENT_COLORS[e])).join('');
}
function segments() {
  return ['', ...POOL_CATEGORIES].map(c => '<button type="button" class="' + (state.category === c ? 'active' : '') + '" data-category="' + c + '" aria-pressed="' + (state.category === c) + '">' + (c || 'All') + ' <b>' + count({ category: c }) + '</b></button>').join('');
}
function stat(label, value) { return '<div><small>' + label + '</small><strong>' + value + '</strong></div>'; }
function card(m) {
  const color = ELEMENT_COLORS[m.element], canPlay = m.available && m.learners.length > 0;
  const learners = m.learners.length
    ? m.learners.map(l => '<span class="pool-learner' + (l.equipped ? ' equipped' : '') + '" title="' + (l.equipped ? 'In the starting kit' : 'Learned at level ' + l.level) + '"><img src="/v2/assets/hd/' + l.id + '/portrait.webp" alt="" loading="lazy" width="22" height="22">' + esc(l.name) + (m.learners.length > 1 || !l.equipped ? ' <i>Lv. ' + l.level + '</i>' : '') + '</span>').join('')
    : '<span class="pool-none">No Monari in the current roster qualifies</span>';
  const facts = [['Type', m.source], ['Delivery', m.kind], ['Range', m.range + (m.reach ? ' · reach ' + m.reach : '')], ['Hits', m.hits + (m.hits > 1 ? ' (power is shared)' : '')],
    ['Accuracy', Math.round(m.accuracy * 100) + '%'], ['Length', m.duration ? m.duration + 's' : 'Standard'], ['Armor', m.armor ? 'Level ' + m.armor : 'None'],
    ['Needs', m.requires || 'No special body part'], ['Animation', m.clip + (m.motion ? ' · ' + m.motion : '')]];
  return '<article class="pool-card' + (m.available ? '' : ' unavailable') + '" style="--chip:' + color + '" data-id="' + esc(m.id) + '"><header><div><h3>' + esc(m.name) + '</h3><p class="pool-tags"><span class="pool-element">' + elementIcon(m.element) + m.element + '</span><span>' + m.category + '</span><span>' + m.source + '</span>' +
    (m.available ? '' : '<span class="pool-warn">Not playable yet</span>') + '</p></div></header>' +
    '<div class="pool-stats">' + stat('Power', m.power || '—') + stat('Aura', m.cost || '—') + stat('Cooldown', m.cooldown ? m.cooldown + 's' : '—') + stat('Unlock', 'Lv. ' + m.level) + '</div>' +
    '<p class="pool-effect"><b>Effect</b> ' + esc(m.effect) + '</p><div class="pool-learners">' + learners + '</div>' +
    '<details><summary>Details' + (canPlay ? ' & animation' : '') + '</summary><p>' + esc(m.summary) + '</p><dl>' + facts.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>' +
    (canPlay ? '<div class="pool-preview"><label>Shown on<select data-preview-learner>' + m.learners.map(l => '<option value="' + l.id + '">' + esc(l.name) + '</option>').join('') + '</select></label><button type="button" data-play>Play animation</button>' +
      '<a href="/admin/frames?id=' + m.learners[0].id + '&clip=' + encodeURIComponent(m.clip) + '" data-frames>Edit frames ↗</a><p class="pool-status" role="status"></p><canvas width="900" height="480" hidden></canvas></div>' : '') +
    '</details></article>';
}
function list() {
  const moves = filterMovePool(pool, state);
  app.querySelector('#pool-count').textContent = moves.length + ' of ' + pool.length + ' moves';
  app.querySelector('#pool-chips').innerHTML = chips();
  app.querySelector('#pool-segments').innerHTML = segments();
  app.querySelector('#pool-list').innerHTML = moves.length ? moves.map(card).join('') : '<p class="pool-empty">No moves match these filters.</p>';
  syncUrl();
}
function render() {
  const roster = Object.values(monari).sort((a, b) => a.name.localeCompare(b.name));
  const option = (value, label, current) => '<option value="' + value + '"' + (value === current ? ' selected' : '') + '>' + label + '</option>';
  app.innerHTML = '<header class="studio-header"><a class="brand" href="/admin">◆ <span>MONARIUM <b>STUDIO</b></span></a><nav><a href="/admin/appearance">Appearance</a><a href="/admin/frames">Frame editor</a><a href="/admin/animator">Move animator</a><a class="active" href="/admin/moves">Move pool</a><a href="/admin/database">Database</a><a href="/admin/monari-intake">Review queue & Codex</a><a href="/" target="_blank" rel="noopener">Play test game ↗</a></nav></header>' +
    '<main class="pool-page"><section class="pool-intro"><span class="eyebrow">GAME DATA</span><h1>Move pool</h1><p>Every move in the game, read straight from the battle data: what it does, its numbers, and who can learn it. This page is a viewer; it does not change balance.</p></section>' +
    '<section class="pool-filters"><label class="pool-search">Search moves, effects or Monari<input id="pool-query" type="search" placeholder="e.g. claw, burn, Umbrelet" value="' + esc(state.query) + '"></label>' +
    '<div id="pool-chips" class="pool-chips" role="group" aria-label="Element"></div><div id="pool-segments" class="pool-segments" role="group" aria-label="Category"></div>' +
    '<div class="pool-selects"><label>Type<select id="pool-source">' + option('', 'All types', state.source) + POOL_SOURCES.map(s => option(s, s, state.source)).join('') + '</select></label>' +
    '<label>Who can learn it<select id="pool-learner">' + option('', 'Any Monari', state.learner) + roster.map(m => option(m.id, esc(m.name), state.learner)).join('') + '</select></label>' +
    '<label>Sort by<select id="pool-sort">' + Object.entries(SORT_LABELS).map(([k, v]) => option(k, v, state.sort)).join('') + '</select></label>' +
    '<label class="pool-check"><input id="pool-playable" type="checkbox"' + (state.playable ? ' checked' : '') + '> Playable now only</label></div>' +
    '<div class="pool-meta"><strong id="pool-count"></strong><button type="button" id="pool-reset">Clear filters</button></div></section><section id="pool-list" class="pool-list"></section></main>';
  list();
}
if (!enabled) app.innerHTML = '<main><h1>Admin tools are disabled</h1></main>';
else {
  render();
  app.addEventListener('input', event => {
    const t = event.target;
    if (t.id === 'pool-query') { state.query = t.value; list(); }
  });
  app.addEventListener('change', event => {
    const t = event.target;
    if (t.id === 'pool-source') state.source = t.value; else if (t.id === 'pool-learner') state.learner = t.value;
    else if (t.id === 'pool-sort') state.sort = t.value; else if (t.id === 'pool-playable') state.playable = t.checked;
    else if (t.matches('[data-preview-learner]')) { const cardEl = t.closest('.pool-card'), link = cardEl.querySelector('[data-frames]'); link.href = link.href.replace(/id=[^&]+/, 'id=' + t.value); return; }
    else return;
    list();
  });
  app.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.element !== undefined) { state.element = button.dataset.element; list(); return; }
    if (button.dataset.category !== undefined) { state.category = button.dataset.category; list(); return; }
    if (button.id === 'pool-reset') { Object.assign(state, { element: '', category: '', source: '', learner: '', query: '', playable: false, sort: 'element' }); render(); return; }
    if (button.dataset.play !== undefined) {
      const cardEl = button.closest('.pool-card'), move = pool.find(m => m.id === cardEl.dataset.id), id = cardEl.querySelector('[data-preview-learner]').value;
      const [kind] = move.id.split(':');
      // Basics, charged attacks and Soul Bursts are inputs, not equipped techniques.
      const playable = move.id.includes(':') ? { id: kind === 'basic' ? 'basic' : kind, input: kind === 'basic' ? 'strike' : kind === 'charged' ? 'heavy' : 'signature', clip: kind === 'basic' ? 'basic' : kind === 'charged' ? 'heavy' : 'signature', level: 1 }
        : moveLibrary(id).find(t => t.id === move.id);
      const canvas = cardEl.querySelector('canvas'), status = cardEl.querySelector('.pool-status');
      button.disabled = true;
      preview.play({ id, move: playable, canvas, status, spacing: move.range === 'Close' ? 'near' : 'normal', onDone: () => { button.disabled = false; } });
    }
  });
}
