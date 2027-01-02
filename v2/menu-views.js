// The menu and the screens that hang off it: settings, map, journal, battle records.
// Views only: main.js decides what a tap does.
import { chip, elementChips, glyph, levelChip } from './chips.js';
import { avatar, monari, portrait } from './data.js';
import { REGIONS, wildOf } from './regions.js';
import { SECRETS, homeOf, isOpen } from './secrets.js';
import { BONDERS, bonderEncounter } from './bonders.js';
import { PEOPLE, metPeople, personOf, placeOf, recordOf } from './records.js';
import { CHAPTERS } from './story/chapters.js';
import { beatOf, goalOf, storyOf } from './story/engine.js';
import { sealRow } from './story/seals.js';
import { bagSize, held, itemIds, itemSVG, ITEMS, whyNotUse, healedTo } from './items.js';
import { maximumHP } from './campaign.js';
import { gauge } from './chips.js';
import { isAdmin, isHidden, launchView, shape } from './viewer.js';
import { climbed, LADDER, playerRank, rankBadge, standingOf, standingRow, STEPS } from './standing.js';
export const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const head = title => '<div class="sheet-head"><h2>' + escapeHTML(title) + '</h2></div>';
const btn = (id, label, kind, sign = '') => '<button type="button" class="' + kind + '" data-do="' + id + '">' + (sign ? glyph(sign) : '') + '<span>' + label + '</span></button>';

const tile = (id, color, sign, label, note = '') => '<button type="button" class="tile" style="--tile:' + color + '" data-do="' + id + '"><i>' + glyph(sign) + '</i><span><b>' + label + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</span></button>';
export function menuView(save) {
  const met = metPeople(save).size;
  const rank = playerRank(save);
  return head('Menu') + '<button type="button" class="rank-card" data-do="ranks" aria-label="Your status: ' + rank.name + '. See every status" style="--rank:' + rank.tone + '"><img src="' + avatar(save.avatar) + '" alt=""><span><small>Your status</small>' + rankBadge(rank) + '<span class="rank-next">' + (rank.next ? 'Next: <b>' + rank.next + '</b>. You need ' + rank.need + '.' : 'The only step above you is Pillar. All five seats are taken.') + '</span></span><svg class="rank-go" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="tiles">' +
    tile('team', '#3fb65a', 'paw', 'Monari', save.collection.length + ' partner' + (save.collection.length === 1 ? '' : 's')) +
    tile('bag', '#f08a24', 'bag', 'Items', bagSize(save) + ' in your bag') +
    tile('codex', '#8b5cf6', 'book', 'Codex', save.seen.length + ' found') +
    tile('map', '#1fa7d8', 'map', 'Map', escapeHTML(REGIONS[save.map].name)) +
    tile('records', '#e5484d', 'swords', 'Battle records', met + ' met') +
    tile('journal', '#d9a11b', 'quest', 'Journal', beatOf(save) ? 'Chapter ' + beatOf(save).chapter : 'Complete') +
    tile('save', '#16a08c', 'save', 'Save game') +
    tile('settings', '#64748b', 'gear', 'Settings') +
    '</div><div class="menu-foot">' + btn('title', 'Title screen', 'secondary', 'exit') + btn('resume', 'Back to the game', 'gold', 'play') + '</div>';
}
// ── The ladder: every status from the top down, with the player's own step lit up ──
const SEATS = ['marina', 'cade', 'zyren', 'taren', 'vaela'];
const meter = (label, have, want) => '<span class="rung-need' + (have >= want ? ' is-met' : '') + '"><b>' + label + '</b><em>' + Math.min(have, want) + ' / ' + want + '</em><i><u style="width:' + Math.min(100, Math.round(have / want * 100)) + '%"></u></i></span>';
export function ranksView(save) {
  const rank = playerRank(save), { seals, level } = climbed(save), met = metPeople(save), top = LADDER.length - 1, left = top - rank.tier;
  const rung = (step, tier) => {
    const here = tier === rank.tier, done = tier < rank.tier, need = STEPS[tier];
    const note = tier === top ? '<span class="seats">' + SEATS.map(key => '<img src="' + avatar(key) + '" alt="' + (met.has(key) ? escapeHTML(personOf(key)?.name || '') : 'Somebody you haven’t met yet') + '"' + (met.has(key) ? '' : ' class="is-dark"') + '>').join('') + '</span>'
      : here ? '<b class="rung-here">You are here</b>' : done ? ''
      : '<span class="rung-needs">' + (need.seals ? meter('Seals', seals, need.seals) : '') + meter('Level', level, need.level) + '</span>';
    return '<li class="rung' + (here ? ' is-here' : done ? ' is-done' : '') + (tier === top ? ' is-top' : '') + '" style="--rank:' + step.tone + '"' + (here ? ' aria-current="step"' : '') + '><i>' + (here ? '<img src="' + avatar(save.avatar) + '" alt="">' : done ? glyph('check') : tier === top ? glyph('crown') : glyph('lock')) + '</i><div><span class="rung-who">' + rankBadge({ ...step, tier }) + '<small>' + step.about + '</small></span>' + note + '</div></li>';
  };
  return head('Your status') + '<p class="ladder-sum">' + (left === 1 ? 'You’re one step below Pillar.' : '<b>' + left + ' steps</b> to go until Pillar.') + '</p><ol class="ladder">' + LADDER.map(rung).reverse().join('') + '</ol><p class="hush ladder-note">Seals come from beating the Pillars. Level is your strongest partner’s level.</p>';
}
const use = item => [item.field ? '<em class="use-road">On the road</em>' : '', item.duel ? '<em class="use-duel">In a duel</em>' : ''].join('');
export function bagView(save) {
  const mine = itemIds.filter(id => held(save, id));
  return head('Items') + (mine.length ? '<div class="bag-list">' + mine.map(id => '<button type="button" class="bag-row" style="--tile:' + ITEMS[id].color + '" data-do="item-' + id + '"><i>' + itemSVG(id) + '</i><span><b>' + ITEMS[id].name + '</b><small>' + ITEMS[id].text + '</small><span class="uses">' + use(ITEMS[id]) + '</span></span><strong>×' + held(save, id) + '</strong></button>').join('') + '</div><p class="hush">Look for things that shine on the ground. They grow back after a few duels. Bonders you beat share their items too.</p>'
    : '<div class="empty-note"><i>' + glyph('bag') + '</i><h3>Your bag is empty</h3><p>Look for things that shine on the ground, or win something from another Bonder. Dr. Ellis can always heal your team for free.</p></div>');
}
// Your party the way it walks: whoever leads, then the others in their places, then everyone at home.
export const inOrder = save => [...new Set([save.active, ...save.team, ...save.collection])].filter(id => id && save.collection.includes(id));
// Who should have it? Everyone it would do nothing for says why.
export function useItemView(save, id) {
  const item = ITEMS[id];
  return head(item.name) + '<div class="item-hero" style="--tile:' + item.color + '"><i>' + itemSVG(id) + '</i><div><b>×' + held(save, id) + '</b><p>' + item.text + '</p></div></div>' + (item.field ? '<h3 class="part">Who gets it?</h3><div class="bag-list">' + inOrder(save).map(m => {
    const hp = Math.max(0, Math.round(save.health[m])), max = maximumHP(save, m), why = held(save, id) ? whyNotUse(id, hp, max) : 'You have none left';
    return '<button type="button" class="bag-row heal-row" data-do="give-' + m + '"' + (why ? ' disabled' : '') + '><i><img src="' + portrait(m) + '" alt=""></i><span><b>' + monari[m].name + '</b>' + gauge('hp', hp, max, { label: 'Health' }) + '<small>' + (why || 'Up to ' + healedTo(id, hp, max) + ' health') + '</small></span></button>';
  }).join('') + '</div>' : '<p class="hush">Use this one during a duel. Tap the bag next to the pause button.</p>');
}
const toggle = (id, color, sign, label, note, on) => '<button type="button" class="switch-row" role="switch" aria-checked="' + on + '" data-do="' + id + '" style="--tile:' + color + '"><i>' + glyph(sign) + '</i><span><b>' + label + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</span><em aria-hidden="true"></em></button>';
export function settingsView({ sound, voices, movies, launch, logs = true }, build) {
  return head('Settings') + '<div class="switches">' + toggle('sound', '#1fa7d8', 'sound', 'Sound', 'Music and effects', sound) + toggle('voices', '#ec5fa0', 'voice', 'Story voices', 'Characters speak out loud', voices) + toggle('movies', '#f08a24', 'film', 'Soul Burst movies', 'Play the full scene in battle', movies) +
    (isAdmin() ? toggle('launch', '#8b5cf6', 'hidden', 'See it like a player', 'Admins only: hides every Monari you haven’t met', launch) : '') + toggle('logs', '#4b9b63', 'file', 'Send battle records', 'Moves and damage only, never your name. They help fix the game', logs) + '</div><h3 class="part">Move your game</h3><div class="pair">' + btn('export-save', 'Export save', 'secondary', 'file') + btn('import-save', 'Import save', 'secondary', 'save') + '</div><p class="hush">Your game is saved on this device. Export it to play on another one.</p><p class="hush build">' + build + '</p>';
}
// ── Journal: the story so far, one line a chapter ──
export function journalView(save) {
  const beat = beatOf(save), now = beat?.chapter || (storyOf(save).done ? CHAPTERS.length + 1 : 1), goal = goalOf(save);
  return head('Journal') + (goal ? '<div class="goal-card"><i>' + glyph('quest') + '</i><div><small>Right now</small><b>' + escapeHTML(goal) + '</b></div>' + btn('follow', 'Take me there', 'gold small', 'pin') + '</div>' : '') +
    (sealRow(save) ? '<h3 class="part">Pillar seals</h3>' + sealRow(save) : '') + '<h3 class="part">Chapters</h3><ol class="chapters">' + CHAPTERS.map(c => '<li class="' + (c.n < now ? 'is-done' : c.n === now ? 'is-now' : 'is-next') + '"><i>' + (c.n < now ? glyph('check') : c.n === now ? c.n : glyph('lock')) + '</i><b>' + (c.n <= now ? escapeHTML(c.title) : 'Chapter ' + c.n) + '</b></li>').join('') + '</ol>';
}
// ── Map: a painted island. Points are in percent of the picture ──
export const SPOTS = { town: [24, 70], forest: [20, 40], meadow: [23, 17], ridge: [68, 17], fen: [76, 43], coast: [83, 70] };
// A player sees who they have met here, and how many are still out there. An admin sees shapes.
function faces(save, list) {
  const face = (id, dark) => '<span class="face' + (dark ? ' is-dark' : '') + '" title="' + (dark ? 'Not found yet' : monari[id].name) + '"><img src="' + portrait(id) + '" alt="' + (dark ? 'Not found yet' : monari[id].name) + '"></span>';
  const shown = list.filter(([id]) => !isHidden(save, id)), rest = list.length - shown.length;
  return shown.map(([id]) => face(id, !save.seen.includes(id))).join('') + (rest ? '<span class="face is-more" title="' + rest + ' not found yet">' + (shown.length ? '+' : '') + rest + '</span><small class="more-note">' + (shown.length ? 'more to find' : 'to find') + '</small>' : '');
}
export function mapView(save, picked = save.map) {
  const inside = homeOf(save.map), here = SPOTS[inside] ? inside : 'town', at = SPOTS[picked] ? picked : here, r = REGIONS[at], beat = beatOf(save), goal = SPOTS[beat?.map] ? beat.map : '', locked = at !== 'town' && !save.renzoDone;
  const wild = wildOf(at), lair = SECRETS[at], open = lair && isOpen(save, at), deep = open ? wildOf(lair.to, true).filter(([id]) => !wild.some(([o]) => o === id)) : [], people = PEOPLE.filter(p => p.map === at && metPeople(save).has(p.key));
  return head('Map') + '<div class="world"><div class="world-map"><img src="/v2/assets/world/region-map.webp" alt="">' + Object.entries(SPOTS).map(([id, [x, y]]) =>
    '<button type="button" class="spot' + (id === at ? ' is-on' : '') + (id === inside ? ' is-here' : '') + '" style="left:' + x + '%;top:' + y + '%" data-do="spot-' + id + '" aria-pressed="' + (id === at) + '">' + (id === inside ? '<img src="' + avatar(save.avatar) + '" alt="You are here">' : '<i>' + glyph(save.renzoDone || id === 'town' ? 'pin' : 'lock') + '</i>') + (id === goal ? '<em>' + glyph('quest') + '</em>' : '') + '<b>' + escapeHTML(REGIONS[id].name) + '</b></button>').join('') + '</div>' +
    '<div class="world-info"><h3>' + escapeHTML(r.name) + '</h3>' + (r.levels ? '<div class="chips">' + chip('level', 'Lv. ' + r.levels[0] + '–' + r.levels[1]) + '</div>' : '') +
    (at === save.map ? '<p class="here-note">' + glyph('pin') + 'You are here</p>' : locked ? '<p class="here-note">' + glyph('lock') + 'Beat Renzo at the training court first</p>' : save.map === 'verge' ? '' : btn('travel-' + at, 'Travel to ' + r.name, 'gold', 'map')) +
    (r.landmarks.rest ? '<p class="here-note heal-note"><i>✚</i>Camp: heal your team for free</p>' : '') +
    (wild.length ? '<h4>Wild Monari</h4><div class="faces">' + faces(save, wild) + '</div>' : '<p class="hush">A safe place to rest and heal your team.</p>') +
    (lair && save.renzoDone ? '<h4>' + (open ? escapeHTML(REGIONS[lair.to].name) : 'A hidden place') + '</h4>' + (open ? '<div class="faces">' + faces(save, deep) + '</div>' : '<p class="hush">There’s an old arch somewhere in ' + escapeHTML(r.name) + '. The rarest Monari live on the other side.</p>') : '') +
    (people.length ? '<h4>People you know here</h4><div class="faces">' + people.map(p => '<span class="face" title="' + p.name + '"><img src="' + avatar(p.key) + '" alt="' + p.name + '"></span>').join('') + '</div>' : '') + '</div></div>';
}
// ── Battle records ──
const tally = r => '<span class="tally">' + chip('win', r.won, r.won + ' won') + chip('loss', r.lost, r.lost + ' lost') + '</span>';
export const recordFilters = ['All', 'Rivals', 'Pillars', 'Bonders'];
const theirLevel = (save, key) => { const id = Object.keys(BONDERS).find(b => BONDERS[b].sprite === key); return key === 'renzo' ? 12 : id ? bonderEncounter(save, id).level : 1; };
export function recordCards(save, state) {
  const met = metPeople(save), query = state.search.trim().toLowerCase();
  const list = PEOPLE.filter(p => state.filter === 'All' || p.group === state.filter).map(p => ({ ...p, known: met.has(p.key) || !p.secret && !launchView() })).filter(p => !query || p.known && p.name.toLowerCase().includes(query)).sort((a, b) => met.has(b.key) - met.has(a.key));
  return list.length ? list.map(p => { const r = recordOf(save, p.key); return '<button type="button" class="person" data-do="' + (p.known ? 'person-' + p.key : 'unknown') + '"' + (p.known ? '' : ' disabled') + '><span class="person-face' + (p.known ? '' : ' is-dark') + '"><img src="' + avatar(p.key) + '" alt="" loading="lazy"></span><strong>' + (p.known ? p.name : '???') + '</strong>' + (p.known ? '<em class="person-status" style="--rank:' + standingOf(p.key, theirLevel(save, p.key)).tone + '">' + (standingOf(p.key, theirLevel(save, p.key)).title || standingOf(p.key, theirLevel(save, p.key)).status) + '</em>' : '') + (r.won + r.lost ? tally(r) : '<small>' + (met.has(p.key) ? 'No duels yet' : 'Not met yet') + '</small>') + '</button>'; }).join('') : '<p class="hush">Nobody by that name.</p>';
}
export function recordsView(save, state) {
  const all = PEOPLE.map(p => recordOf(save, p.key)), won = all.reduce((n, r) => n + r.won, 0), lost = all.reduce((n, r) => n + r.lost, 0);
  return head('Battle records') + '<div class="score"><span class="score-won"><b>' + won + '</b>won</span><span class="score-lost"><b>' + lost + '</b>lost</span></div><label class="search">' + glyph('search') + '<input type="search" id="record-search" placeholder="Find someone" aria-label="Find someone" value="' + escapeHTML(state.search) + '"></label><div class="filters">' + recordFilters.map(f => '<button type="button" data-do="filter-' + f + '" aria-pressed="' + (f === state.filter) + '">' + f + '</button>').join('') + '</div><div id="record-results" class="people">' + recordCards(save, state) + '</div>';
}
export function personView(save, key) {
  const p = personOf(key), r = recordOf(save, key), levels = Object.entries(r.levels).sort((a, b) => b[0] - a[0]), counted = levels.reduce((n, [, [w, l]]) => n + w + l, 0), older = r.won + r.lost - counted;
  const id = Object.keys(BONDERS).find(b => BONDERS[b].sprite === key && (!BONDERS[b].post || storyOf(save).done)), nextUp = id && metPeople(save).has(key) ? bonderEncounter(save, id) : null;
  return head(p.name) + '<div class="person-hero"><img src="' + avatar(key) + '" alt=""><div>' + standingRow(key, theirLevel(save, key)) + (r.won + r.lost ? tally(r) : '') + '<p class="here-note">' + glyph('pin') + escapeHTML(p.secret ? 'Part of the story' : placeOf(p)) + '</p></div></div>' +
    '<h3 class="part">Your duels</h3>' + (r.won + r.lost ? '<div class="level-log">' + levels.map(([level, [w, l]]) => '<div>' + levelChip(level) + '<span>' + (w ? '<b class="w">' + w + (w === 1 ? ' win' : ' wins') + '</b>' : '') + (l ? '<b class="l">' + l + (l === 1 ? ' loss' : ' losses') + '</b>' : '') + '</span></div>').join('') + (older > 0 ? '<div><span class="hush">Earlier duels</span><span><b class="w">' + older + (older === 1 ? ' win' : ' wins') + '</b></span></div>' : '') + '</div>' : '<p class="hush">You haven’t dueled yet.</p>') +
    (nextUp ? '<h3 class="part">Next duel</h3><div class="next-team">' + nextUp.team.map(t => '<span>' + (isHidden(save, t.id) ? '<img class="shape" src="' + shape(t.id) + '" alt="" draggable="false"><b>???</b>' : '<img src="' + portrait(t.id) + '" alt=""><b>' + monari[t.id].name + '</b>') + levelChip(t.level) + '</span>').join('') + '</div>' : '');
}
