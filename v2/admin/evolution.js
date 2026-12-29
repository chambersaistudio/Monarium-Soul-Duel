// Monarium Studio · Database: rename a Monari or a stage, review its evolution
// line and draw a new stage. Names and reviews work without a connection (they
// stay on this device); publishing them and drawing need the Monarium service.
// A drawing is a proposal. Choosing one records the decision, and the game keeps
// the art it has until battle poses are made from the chosen design.
import { elementIcon } from '../element-assets.js';
import { stagesOf } from '../stages.js';
import { cleanName, deviceName, loadNames, makeNames, nameKeys, nameOf, nameTaken, ORIGINAL_NAMES, publishedName, setDeviceName, setPublishedNames } from '../monari-names.js';
import { adminRequest, connectAdmin, existingAdminKey } from './session.js';

export const MODELS = [['gpt-image-2.6-sunburst', 'GPT Image 2.6 Sunburst · best detail'], ['gpt-image-2.6-flare', 'GPT Image 2.6 Flare · quick tries'], ['gpt-image-2.5-sunburst', 'GPT Image 2.5 Sunburst']];
export const REVIEW = [['', 'Not reviewed'], ['approved', 'Approved'], ['needs-work', 'Needs work'], ['placeholder', 'Placeholder']];
const LOCAL = 'monarium:stage-review';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const options = (list, value) => list.map(([id, label]) => '<option value="' + id + '"' + (id === value ? ' selected' : '') + '>' + esc(label) + '</option>').join('');
const art = key => '/v2/assets/hd/' + key + '/art.webp';

const STYLE = 'Draw one creature only, whole body, three-quarter view facing right, nothing cropped. Transparent background. Crisp 2D anime cel shading, vivid saturated colours, clean near-black outline of even medium thickness round the whole silhouette. No text, no background, no shadow, no glow haze. An original creature that does not resemble one from any existing game or series.';
const AGE = { 1: 'young, small and full of character, with simple shapes', 2: 'adolescent: clearly taller, leaner and more confident', 3: 'fully grown: imposing, detailed and iconic, with one feature nobody forgets' };
// What the picture is for. Each builds a complete prompt that can be edited before drawing.
export const RECIPES = {
  grow: { label: 'Grow it into this stage', text: (m, stage, from) => 'Design the stage ' + stage + ' evolution of ' + m.name + ', an original ' + m.elements.join(' and ') + ' creature (' + m.role.toLowerCase() + '). The reference is its stage ' + from + ' form. The new form is ' + AGE[stage] + '. Keep the same species: the same element, eye colour, main colours and signature markings, all developed further. Do not only make it bigger; change the silhouette, posture and one or two body features in a way that makes sense for its anatomy.' },
  young: { label: 'Make its younger form', text: (m, stage) => 'Design the stage ' + stage + ' form of an original ' + m.elements.join(' and ') + ' creature line. The reference is a later, more grown form of the same creature. The new form is ' + AGE[stage] + '. Keep the eye colour, main colours and a small early version of each signature marking, so the two clearly belong together.' },
  redraw: { label: 'Try this stage again', text: (m, stage) => 'Redesign the stage ' + stage + ' form of ' + m.name + ', an original ' + m.elements.join(' and ') + ' creature. The reference is the current design. Keep the species, element, eye colour and main colours, and give it a fresher silhouette and a stronger pose. It should read as ' + AGE[stage] + '.' },
  clean: { label: 'Clean up an old design', text: m => 'Redraw exactly this creature' + (m ? ', ' + m.name + ',' : '') + ' as a clean game picture. Keep its body plan, proportions, face, markings and every feature. Where the colours are dull or washed out, make them rich and vivid without changing which colours they are. Ignore any scenery behind it.' },
};
export const recipeFor = (stage, exists, from) => exists ? 'redraw' : from > stage ? 'young' : 'grow';
export const promptFor = (recipe, monari, stage, from) => RECIPES[recipe].text(monari, stage, from) + ' ' + STYLE;
export function lineOf(monari) {
  const grown = stagesOf(monari.id), stages = [{ key: monari.id, stage: 1, art: true }, ...grown.map(s => ({ key: s.id, stage: s.stage, art: s.art }))];
  return stages.length < 3 ? [...stages, { key: null, stage: stages.length + 1, art: false }] : stages;
}

const readLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL) || '{}'); } catch { return {}; } };
const state = { monari: null, open: null, key: null, stage: 1, message: '', bad: false, busy: '', review: {}, drawings: [], service: 'checking', source: null, own: null, recipe: 'redraw', model: MODELS[0][0], prompt: '', names: [], draft: null };
let host = null, renamed = () => {}, shownFor = '';
const say = (message, bad = false) => { state.message = message; state.bad = bad; paint(); };
const connected = () => state.service === 'ready';
const missing = 'The Monarium service does not have these tools yet. They switch on when this version goes live. Names and reviews you save now stay on this device.';

async function connect() {
  await loadNames();
  if (!existingAdminKey()) { state.service = 'locked'; return paint(); }
  try {
    const { profiles } = await adminRequest('/monari/profiles');
    state.review = Object.fromEntries(profiles.filter(p => p.status).map(p => [p.key, p.status])); state.service = 'ready';
    await loadDrawings();
  } catch (error) { state.service = error.status === 401 ? 'locked' : error.status === 404 ? 'old' : 'off'; }
  paint();
}
async function loadDrawings() {
  const id = state.monari.id; if (!connected()) return;
  try { const { drawings } = await adminRequest('/monari/drawings?line=' + encodeURIComponent(id)); if (id === state.monari.id) state.drawings = drawings; } catch (error) { state.drawings = []; say(error.message, true); }
}
const reviewOf = key => (connected() ? state.review[key] : readLocal()[key]) || '';

function card(item) {
  const chosen = state.drawings.find(d => d.stage === item.stage && d.chosen), picture = chosen?.picture || (item.art && item.key ? art(item.key) : '');
  const from = item.key ? ' data-key="' + item.key + '"' : '';
  return '<figure class="' + (item.key ? '' : 'later') + '">' + (picture ? '<img src="' + picture + '" alt="" width="150" height="150">' : '<span>?</span>') +
    '<figcaption>' + (item.key ? esc(nameOf(item.key)) : 'No stage ' + item.stage + ' yet') + '<small>Stage ' + item.stage + (chosen ? ' · new design chosen' : '') + (item.key && deviceName(item.key) ? ' · name on this device' : '') + '</small></figcaption>' +
    (item.key ? '<select data-review="' + item.key + '" aria-label="Review of ' + esc(nameOf(item.key)) + '">' + options(REVIEW, reviewOf(item.key)) + '</select>' : '') +
    '<div>' + (item.key ? '<button type="button" data-evo="rename"' + from + '>Rename</button>' : '') + '<button type="button" data-evo="draw" data-stage="' + item.stage + '"' + from + '>' + (item.key ? 'Redraw' : 'Design it') + '</button></div></figure>';
}
function renamePanel() {
  const key = state.key;
  return '<section class="evo-panel"><header><h4>Rename ' + esc(nameOf(key)) + '</h4><button type="button" data-evo="close">Close</button></header>' +
    '<div class="evo-row"><input id="evo-name" maxlength="24" autocomplete="off" aria-label="New name" value="' + esc(state.draft ?? nameOf(key)) + '"><button type="button" class="primary" data-evo="save-name"' + (state.busy ? ' disabled' : '') + '>' + (connected() ? 'Save for everyone' : 'Try on this device') + '</button></div>' +
    '<div class="evo-row"><button type="button" data-evo="suggest"' + (state.busy ? ' disabled' : '') + '>' + (state.busy === 'names' ? 'Thinking…' : 'Suggest names') + '</button>' + (nameOf(key) !== ORIGINAL_NAMES[key] ? '<button type="button" data-evo="original">Back to ' + esc(ORIGINAL_NAMES[key]) + '</button>' : '') + '</div>' +
    (state.names.length ? '<div class="evo-names">' + state.names.map(n => '<button type="button" data-name="' + esc(n) + '">' + esc(n) + '</button>').join('') + '</div>' : '') +
    '<p class="evo-note">The name changes in the list, battles and menus. Lines people say in the story keep the old name until they are rewritten.</p></section>';
}
function sources() {
  const list = lineOf(state.monari).filter(s => s.key && s.art).map(s => ({ id: 'stage:' + s.stage, src: art(s.key), label: 'Stage ' + s.stage, stage: s.stage }));
  for (const d of state.drawings.slice(0, 6)) list.push({ id: 'drawing:' + d.id, src: d.picture, label: 'Drawing · stage ' + d.stage, stage: d.stage });
  if (state.own) list.push({ id: 'own', src: state.own, label: 'Your picture', stage: state.stage });
  return list;
}
function drawPanel() {
  const list = sources(), mine = state.drawings.filter(d => d.stage === state.stage);
  return '<section class="evo-panel"><header><h4>' + esc(state.monari.name) + ' · draw stage ' + state.stage + '</h4><button type="button" data-evo="close">Close</button></header>' +
    '<p class="evo-label">Start from</p><div class="evo-sources">' + list.map(s => '<button type="button" data-source="' + s.id + '" class="' + (s.id === state.source ? 'active' : '') + '"><img src="' + s.src + '" alt="" width="76" height="76">' + esc(s.label) + '</button>').join('') + '<label class="evo-file"><b>+</b>Use my own picture<input id="evo-file" type="file" accept="image/*"></label></div>' +
    '<div class="evo-row"><label>What to draw<select id="evo-recipe">' + options(Object.entries(RECIPES).map(([id, r]) => [id, r.label]), state.recipe) + '</select></label><label>Image model<select id="evo-model">' + options(MODELS, state.model) + '</select></label></div>' +
    '<label class="evo-label">Prompt<textarea id="evo-prompt" rows="7" maxlength="3000">' + esc(state.prompt) + '</textarea></label>' +
    '<div class="evo-row"><button type="button" class="primary" data-evo="run"' + (state.busy || !connected() ? ' disabled' : '') + '>' + (state.busy === 'draw' ? 'Drawing… up to two minutes' : 'Draw one picture') + '</button><button type="button" data-evo="reset">Default prompt</button></div>' +
    '<p class="evo-note">Each picture is charged to the OpenAI account connected in <a href="/admin/frames">AI settings</a>.</p>' +
    (mine.length ? '<p class="evo-label">Drawings of stage ' + state.stage + '</p><div class="evo-results">' + mine.map(d => '<figure class="' + (d.chosen ? 'active' : '') + '"><img src="' + d.picture + '" alt="" width="220" height="220"><button type="button" data-choose="' + d.id + '"' + (d.chosen ? ' disabled' : '') + '>' + (d.chosen ? 'Chosen' : 'Choose this design') + '</button></figure>').join('') + '</div>' : '') + '</section>';
}
function connection() {
  if (state.service === 'ready' || state.service === 'checking') return '';
  if (state.service !== 'locked') return '<p class="evo-note">' + (state.service === 'old' ? missing : 'The Monarium service did not answer. Names and reviews you save now stay on this device.') + '</p>';
  return '<form id="evo-connect" class="evo-row"><input type="password" id="evo-key" autocomplete="current-password" aria-label="Monarium admin password" placeholder="Admin password"><button type="submit">Connect</button><p class="evo-note">Connect to publish names and draw new stages. Until then, changes stay on this device.</p></form>';
}
function paint() {
  if (!host?.isConnected) return;
  const active = document.activeElement, keep = active && host.contains(active) && active.id ? [active.id, active.selectionStart, active.selectionEnd] : null;
  host.innerHTML = '<h3>Evolution line</h3><div class="db-stages evo">' + lineOf(state.monari).map(card).join('') + '</div>' + (state.message ? '<p class="evo-message' + (state.bad ? ' bad' : '') + '" role="status">' + esc(state.message) + '</p>' : '') +
    (state.open === 'rename' ? renamePanel() : state.open === 'draw' ? drawPanel() : '') + connection();
  if (keep) { const field = host.querySelector('#' + keep[0]); if (field) { field.focus(); try { field.setSelectionRange(keep[1], keep[2]); } catch {} } }
}
const showPanel = () => host.querySelector('.evo-panel')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
// The empty box the page leaves for this part.
export const evolutionSlot = '<div id="evolution"></div>';
export function mountEvolution(element, monari, onRename) {
  host = element; renamed = onRename; state.monari = monari;
  if (shownFor !== monari.id) { Object.assign(state, { open: null, message: '', drawings: [], source: null, own: null, names: [], draft: null }); const first = !shownFor; shownFor = monari.id; first ? connect() : loadDrawings().then(paint); }
  paint();
}
function resetPrompt() { const from = sources().find(s => s.id === state.source); state.prompt = promptFor(state.recipe, state.monari, state.stage, from?.stage || 1); }
function openDraw(stage, key) {
  const list = sources(), at = list.find(s => s.id === 'stage:' + stage) || list.filter(s => s.stage < stage).at(-1) || list[0];
  Object.assign(state, { open: 'draw', stage, key, source: at.id, recipe: recipeFor(stage, Boolean(key), at.stage), message: '' }); resetPrompt(); paint(); showPanel();
}
// Any picture, as WebP no wider or taller than 1024.
async function picture(src) {
  const image = new Image(); image.src = src; await image.decode();
  const k = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight)), canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * k); canvas.height = Math.round(image.naturalHeight * k); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL('image/webp', .95); return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/png');
}
async function saveName(name) {
  const key = state.key;
  try {
    const clean = name === null ? null : cleanName(name), clash = clean && nameTaken(clean, key);
    if (clash) return say('Another Monari is already called ' + nameOf(clash) + '.', true);
    if (connected()) {
      state.busy = 'save'; paint();
      const value = clean === ORIGINAL_NAMES[key] ? null : clean;
      await adminRequest('/monari/profiles', { method: 'PATCH', body: { key, name: value } });
      const names = Object.fromEntries(nameKeys.map(k => [k, k === key ? value : publishedName(k)]).filter(([, v]) => v));
      setDeviceName(key, null); setPublishedNames(names);
    } else setDeviceName(key, clean === ORIGINAL_NAMES[key] ? null : clean);
    Object.assign(state, { busy: '', open: null, names: [], draft: null }); state.message = nameOf(key) + ' is saved' + (connected() ? ' for everyone.' : ' on this device. Play the test game here to see it.'); state.bad = false; renamed();
  } catch (error) { state.busy = ''; say(error.status === 404 ? missing : error.message, true); }
}
async function suggest() {
  const m = state.monari, key = state.key, stage = lineOf(m).find(s => s.key === key)?.stage || 1; state.busy = 'names'; state.names = []; paint();
  let names = [], note = '';
  if (connected()) try { names = (await adminRequest('/monari/names/suggest', { method: 'POST', body: { elements: m.elements, look: m.role + ', stage ' + stage + '. ' + (stagesOf(m.id).find(s => s.id === key)?.summary || m.notes || ''), line: lineOf(m).filter(s => s.key).map(s => nameOf(s.key)), avoid: nameKeys.map(nameOf) } })).names; } catch (error) { note = error.message + ' These were made on this device.'; }
  if (!names.length) names = makeNames(m.elements, stage);
  if (state.key !== key || state.open !== 'rename') { state.busy = ''; return paint(); }
  state.busy = ''; state.names = names; say(note);
}
async function draw() {
  const from = sources().find(s => s.id === state.source), line = state.monari.id, stage = state.stage; if (!from) return say('Choose a picture to start from.', true);
  state.busy = 'draw'; say('');
  try {
    let job = await adminRequest('/monari/drawings', { method: 'POST', timeout: 60000, timeoutMessage: 'The request timed out. Reload this page to see whether the drawing arrived.', body: { line, stage, model: state.model, prompt: state.prompt, source: await picture(from.src), requestId: crypto.randomUUID() } });
    for (let n = 0; job.status === 'running' && n < 80; n++) { await new Promise(r => setTimeout(r, 4000)); job = await adminRequest('/monari/drawings/' + job.id); }
    state.busy = '';
    if (job.status !== 'ready') return say(job.error || 'The drawing is taking longer than usual. Reload this page in a minute.', true);
    if (state.monari.id !== line) return paint();
    await loadDrawings(); say('Here it is. Choose it, or change the prompt and draw again.');
  } catch (error) { state.busy = ''; say(error.status === 404 ? missing : error.message, true); }
}
async function review(key, value) {
  try {
    if (connected()) { await adminRequest('/monari/profiles', { method: 'PATCH', body: { key, status: value || null } }); state.review[key] = value; }
    else { const all = readLocal(); if (value) all[key] = value; else delete all[key]; localStorage.setItem(LOCAL, JSON.stringify(all)); }
    say(nameOf(key) + ': ' + REVIEW.find(([id]) => id === value)[1].toLowerCase() + (connected() ? '.' : ', saved on this device.'));
  } catch (error) { say(error.message, true); }
}
export function listenEvolution(root) {
  const inside = event => host?.contains(event.target);
  root.addEventListener('click', event => {
    if (!inside(event)) return; const b = event.target.closest('button'); if (!b) return;
    const act = b.dataset.evo;
    if (act === 'rename') { Object.assign(state, { open: 'rename', key: b.dataset.key, names: [], draft: null, message: '' }); paint(); showPanel(); }
    else if (act === 'draw') openDraw(Number(b.dataset.stage), b.dataset.key || null);
    else if (act === 'close') { state.open = null; say(''); }
    else if (act === 'save-name') saveName(host.querySelector('#evo-name').value);
    else if (act === 'original') saveName(ORIGINAL_NAMES[state.key]);
    else if (act === 'suggest') suggest();
    else if (act === 'reset') { resetPrompt(); paint(); }
    else if (act === 'run') draw();
    else if (b.dataset.name) { state.draft = b.dataset.name; paint(); }
    else if (b.dataset.source) { state.source = b.dataset.source; state.recipe = state.source === 'own' ? 'clean' : recipeFor(state.stage, Boolean(state.key), sources().find(s => s.id === state.source).stage); resetPrompt(); paint(); }
    else if (b.dataset.choose) adminRequest('/monari/drawings/' + b.dataset.choose + '/choose', { method: 'POST' }).then(loadDrawings).then(() => say('Chosen. The game keeps its current art until battle poses are made from this design.')).catch(error => say(error.message, true));
  });
  root.addEventListener('input', event => { if (event.target.id === 'evo-name') state.draft = event.target.value; else if (event.target.id === 'evo-prompt') state.prompt = event.target.value; });
  root.addEventListener('change', async event => {
    const t = event.target; if (!inside(event)) return;
    if (t.dataset.review) review(t.dataset.review, t.value);
    else if (t.id === 'evo-model') state.model = t.value;
    else if (t.id === 'evo-recipe') { state.recipe = t.value; resetPrompt(); paint(); }
    else if (t.id === 'evo-file' && t.files[0]) { const url = URL.createObjectURL(t.files[0]); try { state.own = await picture(url); state.source = 'own'; state.recipe = 'clean'; resetPrompt(); say(''); } catch { say('That picture could not be opened.', true); } finally { URL.revokeObjectURL(url); } }
  });
  root.addEventListener('submit', async event => {
    if (event.target.id !== 'evo-connect') return; event.preventDefault();
    try { await connectAdmin(host.querySelector('#evo-key').value); await connect(); say(connected() ? 'Connected.' : ''); renamed(); } catch (error) { say(error.message, true); }
  });
}
