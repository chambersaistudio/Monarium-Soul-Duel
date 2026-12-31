// Monarium Studio · Database. One page per Monari: who it is, what it can do
// and when it learns it. Plus every ability and every stage.
// bootstrap.js applies renamed Monari before this file reads the data.
// The numbers are read-only; names, reviews and stage designs are edited in evolution.js.
import './style.css';
import './move-pool.css';
import './database.css';
import { ELEMENT_COLORS, elementIcon } from '../element-assets.js';
import { buildDatabase } from '../database.js';
import { evolutionSlot, listenEvolution, mountEvolution } from './evolution.js';
import { mountRarityBoard } from './rarity-board.js';
import { protectDisplayVocabulary } from '../vocabulary.js';

const app = document.querySelector('#admin-app'); protectDisplayVocabulary(app);
document.title = 'Monarium Studio · Database';
const enabled = import.meta.env.DEV || import.meta.env.VITE_ENABLE_ADMIN === 'true';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let db = enabled ? buildDatabase() : null; const moves = db ? Object.fromEntries(db.moves.map(m => [m.id, m])) : {};
const params = new URLSearchParams(location.search);
const state = { tab: params.get('tab') || 'monari', id: params.get('monari') || db?.monari[0].id, query: params.get('q') || '' };
const face = id => '/v2/assets/hd/' + id + '/portrait.webp';
const STAT = { hp: 'HP', attack: 'Attack', defense: 'Defense', specialAttack: 'Sp. Attack', specialDefense: 'Sp. Defense', speed: 'Speed', aura: 'Aura' };
const hit = (...text) => !state.query || text.join(' ').toLowerCase().includes(state.query.toLowerCase());

const moveRow = (level, m, start) => '<tr style="--chip:' + ELEMENT_COLORS[m.element] + '"><td class="db-level">' + level + '</td><td><b>' + esc(m.name) + '</b>' + (start ? ' <i class="db-start">starting four</i>' : '') + '<small>' + esc(m.description) + '</small></td><td>' + elementIcon(m.element) + '<span>' + m.element + '</span></td><td>' + m.category + '</td><td>' + m.delivery + '</td><td>' + (m.power || '—') + '</td><td>' + (m.aura || '—') + '</td><td>' + (m.cooldown ? m.cooldown + 's' : '—') + '</td><td>' + esc(m.effect) + '</td></tr>';
function monariPage() {
  const m = db.monari.find(x => x.id === state.id), rows = m.learnset.filter(l => hit(l.name, moves[l.id].element, moves[l.id].effect, moves[l.id].delivery));
  return '<div class="db-roster">' + db.monari.map(x => '<button type="button" data-monari="' + x.id + '" class="' + (x.id === m.id ? 'active' : '') + '"><img src="' + face(x.id) + '" alt="" width="44" height="44">' + esc(x.name) + '</button>').join('') + '</div>' +
    '<section class="db-sheet"><header><img src="' + face(m.id) + '" alt="" width="150" height="150"><div><h2>' + esc(m.name) + '</h2><p>' + m.elements.map(e => elementIcon(e) + e).join(' ') + ' · ' + esc(m.role) + ' · ' + m.fights + ' attacker · ' + esc(m.taxonomy.join(' / ')) + '</p><dl>' + Object.entries(m.stats).map(([k, v]) => '<div><dt>' + STAT[k] + '</dt><dd>' + v + '</dd><i style="width:' + Math.min(100, v / 1.2) + '%"></i></div>').join('') + '</dl></div></header>' +
    evolutionSlot +
    '<h3>Abilities</h3><div class="db-abilities">' + m.abilities.map(a => abilityCard(db.abilities.find(x => x.id === a.id), a.unlock)).join('') + '</div>' +
    '<h3>Always has</h3><p>' + m.always.map(a => '<b>' + a.kind + '</b> ' + esc(a.name) + ' (' + a.delivery + ')').join(' · ') + '</p>' +
    '<h3>Move list · ' + m.learnset.length + ' moves</h3><div class="db-scroll"><table><thead><tr><th>Lv.</th><th>Move</th><th>Element</th><th>Kind</th><th>Delivery</th><th>Power</th><th>Aura</th><th>Cooldown</th><th>Effect</th></tr></thead><tbody>' + rows.map(l => moveRow(l.level, moves[l.id], l.start)).join('') + '</tbody></table></div></section>';
}
const abilityCard = (a, unlock) => '<article><h4>' + esc(a.name) + (unlock ? ' <small>' + unlock + '</small>' : '') + '</h4><p>' + esc(a.description) + '</p>' + (a.rules.length ? '<ul>' + a.rules.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' : '') + (unlock ? '' : '<p class="db-users">' + a.usedBy.map(u => '<span><img src="' + face(u.id) + '" alt="" width="24" height="24">' + esc(u.name) + ' <small>' + u.unlock + '</small></span>').join('') + '</p>') + '</article>';
const abilityPage = () => { const list = db.abilities.filter(a => hit(a.name, a.description, ...a.usedBy.map(u => u.name))); return '<p class="db-count">' + list.length + ' of ' + db.abilities.length + ' abilities</p><div class="db-abilities wide">' + list.map(a => abilityCard(a)).join('') + '</div>'; };
function body() {
  const old = app.querySelector('#db-body'), room = old.cloneNode(false); old.replaceWith(room);
  if (state.tab === 'rarity') mountRarityBoard(room); else room.innerHTML = state.tab === 'abilities' ? abilityPage() : monariPage();
  const slot = app.querySelector('#evolution');
  if (slot) mountEvolution(slot, db.monari.find(x => x.id === state.id), () => { db = buildDatabase(); body(); });
  app.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === state.tab));
  const next = new URLSearchParams({ tab: state.tab, ...(state.tab === 'monari' ? { monari: state.id } : {}), ...(state.query ? { q: state.query } : {}) });
  history.replaceState(null, '', location.pathname + '?' + next);
}
if (!enabled) app.innerHTML = '<main><h1>Admin tools are disabled</h1></main>';
else {
  app.innerHTML = '<header class="studio-header"><a class="brand" href="/admin">◆ <span>MONARIUM <b>STUDIO</b></span></a><nav><a href="/admin/appearance">Appearance</a><a href="/admin/frames">Frame editor</a><a href="/admin/animator">Move animator</a><a href="/admin/moves">Move pool</a><a class="active" href="/admin/database">Database</a><a href="/" target="_blank" rel="noopener">Play test game ↗</a></nav></header>' +
    '<main class="pool-page"><section class="pool-intro"><span class="eyebrow">GAME DATA</span><h1>Database</h1><p>' + db.monari.length + ' Monari, ' + db.moves.filter(m => m.playable && m.learnedBy.length).length + ' playable moves and ' + db.abilities.length + ' abilities, read straight from the battle data.</p></section>' +
    '<div class="db-tabs"><button type="button" data-tab="monari">Monari</button><button type="button" data-tab="rarity">Rarity</button><button type="button" data-tab="abilities">Abilities</button><a href="/admin/moves">All moves ↗</a><input id="db-query" type="search" aria-label="Search" placeholder="Search moves, effects, abilities" value="' + esc(state.query) + '"></div><div id="db-body"></div></main>';
  body();
  listenEvolution(app);
  app.addEventListener('input', e => { if (e.target.id === 'db-query') { state.query = e.target.value; body(); } });
  app.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.dataset.tab) { state.tab = b.dataset.tab; db = buildDatabase(); body(); } else if (b?.dataset.monari) { state.id = b.dataset.monari; body(); } });
}
