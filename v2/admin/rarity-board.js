// Monarium Studio · Database · Rarity: every Monari in its tier, what each tier and element
// still needs, and a menu on every card to move it. Nothing changes for players until Save.
import { elementIcon } from '../element-assets.js';
import { RARITIES, TIERS, acceptRarities, loadRarities, rarityOf, sheetRarity } from '../rarity.js';
import { DEX_ELEMENTS } from '../rpg.js';
import { ids, monari } from '../data.js';
import { fullTotal } from '../stat-sheet.js';
import { stagesOf } from '../stages.js';
import { adminRequest, connectAdmin, existingAdminKey } from './session.js';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ELEMENTS = DEX_ELEMENTS.map(e => e.element), face = id => '/v2/assets/hd/' + id + '/portrait.webp';
let draft = {}, note = '', bad = false, busy = false, host = null, only = '', ready = null;
const now = id => draft[id] || rarityOf(id), changed = () => Object.keys(draft).filter(id => draft[id] !== rarityOf(id)), family = id => [id, ...stagesOf(id).filter(s => !s.form).map(s => s.id)].length;
const say = (text, wrong = false) => { note = text; bad = wrong; paint(); };
function card(id) {
  const m = monari[id], edited = draft[id] && draft[id] !== rarityOf(id);
  return '<article class="rb-card' + (edited ? ' edited' : '') + '"><img src="' + face(id) + '" alt="" width="56" height="56"><div><b>' + esc(m.name) + '</b><small>' + m.profile.elements.map(e => elementIcon(e)).join('') + ' ' + family(id) + (family(id) === 1 ? ' stage' : ' stages') + ' · ' + (edited ? 'new total after saving' : 'total ' + fullTotal(id, m.stats)) + '</small>' +
    '<select data-rarity="' + id + '" aria-label="Rarity of ' + esc(m.name) + '">' + RARITIES.map(r => '<option' + (r === now(id) ? ' selected' : '') + '>' + r + '</option>').join('') + '</select>' + (now(id) !== sheetRarity(id) ? '<button type="button" class="rb-back" data-sheet="' + id + '">Design sheet says ' + sheetRarity(id) + '</button>' : '') + '</div></article>';
}
// Families counted, not stages. One with two elements counts for both.
function counts() {
  const has = (e, r) => ids.filter(id => monari[id].profile.elements.includes(e) && (!r || now(id) === r)).length;
  return '<div class="rb-count"><table class="rb-table"><thead><tr><th>Families</th>' + TIERS.map(t => '<th style="--tier:' + t.color + '">' + t.name.replace(' Rare', '').replace('Legendary', 'Legend') + '</th>').join('') + '<th>All</th></tr></thead><tbody><tr class="rb-sum"><th>Everyone</th>' + TIERS.map(t => '<td>' + ids.filter(id => now(id) === t.name).length + '</td>').join('') + '<td>' + ids.length + '</td></tr>' +
    ELEMENTS.map(e => '<tr><th><button type="button" data-element="' + e + '" aria-pressed="' + (only === e) + '">' + elementIcon(e) + e + '</button></th>' + TIERS.map(t => { const n = has(e, t.name); return '<td' + (n ? '' : ' class="none"') + '>' + n + '</td>'; }).join('') + '<td>' + has(e) + '</td></tr>').join('') + '</tbody></table></div><p class="rb-hint">A family is a whole evolution line. One with two elements counts for both, so the elements add up to more than the total. Tap an element to see only its Monari.</p>';
}
function saveBar() {
  const n = changed().length;
  return '<div class="rb-save' + (n ? ' open' : '') + '"><span>' + (n ? n + (n === 1 ? ' change' : ' changes') + ' not saved yet' : 'Everything is saved') + '</span>' + (existingAdminKey() ? '' : '<form id="rb-key"><input type="password" autocomplete="current-password" aria-label="Admin password" placeholder="Admin password"><button type="submit">Connect</button></form>') +
    '<button type="button" data-rb="undo"' + (n && !busy ? '' : ' disabled') + '>Undo</button><button type="button" class="primary" data-rb="save"' + (n && existingAdminKey() && !busy ? '' : ' disabled') + '>' + (busy ? 'Saving…' : 'Save for all players') + '</button></div>' + (note ? '<p class="rb-note' + (bad ? ' bad' : '') + '" role="status">' + esc(note) + '</p>' : '');
}
function paint() {
  if (!host?.isConnected) return; const shown = ids.filter(id => !only || monari[id].profile.elements.includes(only));
  host.innerHTML = saveBar() + counts() + [...TIERS].reverse().map(t => { const list = shown.filter(id => now(id) === t.name); return '<section class="rb-tier" style="--tier:' + t.color + '"><h3>' + t.name + ' <small>' + list.length + ' · total ' + t.total + ' at level 100</small></h3><div>' + (list.map(card).join('') || '<p class="rb-hint">Nobody yet.</p>') + '</div></section>'; }).join('');
}
async function save() {
  const changes = changed().map(id => ({ id, rarity: draft[id] === sheetRarity(id) ? null : draft[id] })); if (!changes.length || busy) return; busy = true; say('');
  try { const { rarities } = await adminRequest('/monari/rarities', { method: 'PUT', body: { changes }, timeoutMessage: 'The service took too long. Open this page again to see what was saved.' }); acceptRarities(rarities); try { localStorage.setItem('monarium:rarities', JSON.stringify(rarities)); } catch {} draft = {}; busy = false; say('Saved. Players get it the next time they open the game, and the stats have moved to the new totals.'); }
  catch (error) { busy = false; say(error.status === 404 ? 'The service doesn’t have this yet. Try again in a few minutes.' : error.message, true); }
}
export function mountRarityBoard(node) {
  host = node; paint(); ready ||= loadRarities(); ready.then(paint);
  node.addEventListener('change', e => { const id = e.target.dataset?.rarity; if (!id) return; const y = scrollY; draft[id] = e.target.value; note = ''; paint(); scrollTo(0, y); });
  node.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sheet) { draft[b.dataset.sheet] = sheetRarity(b.dataset.sheet); paint(); } else if (b.dataset.element) { only = only === b.dataset.element ? '' : b.dataset.element; paint(); } else if (b.dataset.rb === 'undo') { draft = {}; say(''); } else if (b.dataset.rb === 'save') save(); });
  node.addEventListener('submit', async e => { e.preventDefault(); const key = e.target.querySelector('input').value; if (!key) return; try { await connectAdmin(key); say('Connected.'); } catch (error) { say(error.message, true); } });
}
