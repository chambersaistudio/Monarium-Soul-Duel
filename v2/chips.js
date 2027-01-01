// One set of symbols and colours for the whole game. A fact always looks the same
// wherever it appears: power is red, Aura is blue, a level is violet, a bond is pink.
import { givesOf, giveChip } from './gives.js';
export const GLYPHS = {
  male: '<path d="M14 2h8v8h-3V7.100l-4.300 4.300A7 7 0 1 1 12.600 9.300L16.900 5H14zM9 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  female: '<path d="M12 1.500a7 7 0 0 1 1.500 13.840V17H17v3h-3.500v3h-3v-3H7v-3h3.500v-1.660A7 7 0 0 1 12 1.500zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  none: '<path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/>',
  power: '<path d="m12 1.500 2.400 5.700 5.900-1.900-2.300 5.600 5 3.300-6 1.200.400 6.100-5.400-3.200-5.400 3.200.400-6.100-6-1.200 5-3.300L3.700 5.300l5.900 1.900z"/>',
  aura: '<path d="M12.500 1.500c.8 4-2 5.600-3.900 8.200C6.900 12 6 13.700 6 15.600 6 19.300 8.700 22 12 22s6-2.700 6-6.300c0-2.700-1.400-4.600-2.700-6.200-.1 1.800-.8 2.900-2 3.500.7-3.900 1-8-.8-11.500zM12 20c-1.700 0-2.900-1.200-2.900-2.900 0-1.500 1-2.500 2.200-3.700.2 1.500 1 2 1.900 2.700.9.700 1.500 1.100 1.500 2.100 0 1.100-1.200 1.800-2.700 1.800z"/>',
  time: '<path d="M6 2h12v3.500c0 2.700-2 4.700-4 6.500 2 1.800 4 3.800 4 6.500V22H6v-3.500c0-2.700 2-4.700 4-6.500-2-1.800-4-3.800-4-6.500zm3 15.800V19h6v-1.200c0-1.300-1.500-2.700-3-4-1.500 1.300-3 2.700-3 4z"/>',
  level: '<path d="m12 2 9 8.500-2.200 2.300L12 6.500l-6.800 6.300L3 10.500zm0 8.500 9 8.500-2.200 2.300L12 15l-6.800 6.300L3 19z"/>',
  twin: '<path d="M11 2C5 5 3 9 3 14a8 8 0 0 0 8 8zM13 2l8 9h-5l3 11-6-4z"/>',
  stage: '<path d="M12 2l7 7h-4v5H9V9H5zM5 16.500h14V19H5zM5 20.500h14V23H5z"/>',
  bond: '<path d="M12 21.500C5.500 16.600 2 13 2 8.700 2 5.600 4.400 3.300 7.300 3.300c1.900 0 3.600 1 4.700 2.600 1.100-1.600 2.800-2.600 4.700-2.600C19.600 3.300 22 5.600 22 8.700c0 4.300-3.500 7.900-10 12.800z"/>',
  hp: '<path d="M9 2.500h6V9h6.500v6H15v6.500H9V15H2.500V9H9z"/>',
  physical: '<path d="M5 9.500V7a1.900 1.900 0 0 1 3.800 0V5a1.900 1.900 0 0 1 3.800 0v1a1.900 1.900 0 0 1 3.700.4v1.300a1.800 1.800 0 0 1 3.600.3v6c0 4.600-3 7.800-7.500 7.800-3.500 0-5.700-1.700-7-4.700l-1.900-4.300c-.6-1.400.4-2.900 1.500-3.300z"/>',
  special: '<path d="M12 1.500 14.600 9.400 22.500 12l-7.900 2.600L12 22.500l-2.600-7.900L1.500 12l7.900-2.600z"/>',
  status: '<path d="M12 1.800 20.500 5v6.500c0 5-3.500 8.700-8.500 10.700-5-2-8.500-5.700-8.500-10.700V5zM10.600 7.500V11H7.200v2.700h3.400v3.500h2.800v-3.500h3.400V11h-3.400V7.500z"/>',
  exp: '<path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/>',
  speed: '<path d="M13.500 1.500 3.500 14h6.300l-1.600 8.500L19 9.500h-6.700z"/>',
  lock: '<path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500A1.500 1.500 0 0 1 20 11.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 20.500v-9A1.500 1.500 0 0 1 5.500 10zm2.600 0h4.800V7.500a2.400 2.400 0 0 0-4.800 0z"/>',
  check: '<path d="m9.500 19.500-7-7L5.300 9.700l4.200 4.200 9.200-9.300 2.800 2.800z"/>',
  info: '<path d="M10 9h4v11.500h-4zM12 2.500a2.400 2.400 0 1 1 0 4.800 2.400 2.400 0 0 1 0-4.800z"/>',
  swap: '<path d="M7 3 2 8l5 5V9.700h9V6.300H7zm10 8v3.300H8v3.400h9V21l5-5z"/>',
  crown: '<path d="m2 6 5.200 4L12 3l4.800 7L22 6l-2 12H4zm2 13.500h16V22H4z"/>',
  win: '<path d="M6 2h12v2.500h4V8c0 3-2 5-5 5.400A6 6 0 0 1 13.500 16v2.500H17V22H7v-3.500h3.500V16A6 6 0 0 1 7 13.400C4 13 2 11 2 8V4.500h4zm0 5H4.500v1c0 1.200.6 2 1.700 2.400A9 9 0 0 1 6 8.500zm12 0v1.500a9 9 0 0 1-.2 1.900c1.100-.4 1.700-1.200 1.700-2.400V7z"/>',
  loss: '<path d="m5.400 2.600 6.600 6.600 6.600-6.600 2.800 2.800L14.800 12l6.600 6.600-2.800 2.800L12 14.800l-6.600 6.600-2.800-2.800L9.200 12 2.600 5.400z"/>',
  pin: '<path d="M12 1.500c4.300 0 7.500 3.200 7.500 7.400 0 5-4.300 8.700-7.500 13.600C8.800 17.600 4.500 13.900 4.500 8.900c0-4.200 3.200-7.400 7.500-7.400zm0 4.500a2.900 2.900 0 1 0 0 5.800A2.900 2.900 0 0 0 12 6z"/>',
  paw: '<path d="M12 11c3.300 0 6.800 4 6.800 7.300 0 2-1.500 3.200-3.300 3.200-1.300 0-2.200-.6-3.500-.6s-2.200.6-3.500.6c-1.800 0-3.300-1.200-3.300-3.200C5.200 15 8.700 11 12 11zM4 7.500c1.500 0 2.600 1.500 2.600 3.200S5.700 13.400 4.300 13.400s-2.600-1.400-2.600-3S2.600 7.500 4 7.500zm16 0c1.400 0 2.300 1.300 2.300 2.900s-1.200 3-2.600 3-2.300-1-2.300-2.700S18.500 7.500 20 7.500zM8.700 2.200c1.500 0 2.500 1.700 2.500 3.600s-.9 3.300-2.300 3.300-2.500-1.500-2.500-3.500.9-3.400 2.300-3.400zm6.600 0c1.400 0 2.300 1.500 2.300 3.400s-1.100 3.500-2.500 3.500-2.300-1.400-2.300-3.300 1-3.600 2.500-3.600z"/>',
  book: '<path d="M3 3.500C6 3 9 3.500 11 5v16c-2-1.400-5-1.900-8-1.500zm18 0c-3-.5-6 0-8 1.500v16c2-1.400 5-1.900 8-1.500z"/>',
  bag: '<path d="M8.500 6.500V5a3.500 3.500 0 0 1 7 0v1.500C18 7.300 19.500 9.500 19.500 12v7.500A2.500 2.500 0 0 1 17 22H7a2.500 2.500 0 0 1-2.500-2.500V12c0-2.500 1.500-4.700 4-5.500zm2.300-.4h2.400V5a1.200 1.200 0 0 0-2.400 0zM7.500 12.500v2.300h6V17H16v-2.200h.5v-2.300z"/>',
  map: '<path d="M2 5.200 8.300 2.500v16.300L2 21.500zm7.800-2.700 4.400 2.700v16.300l-4.400-2.700zm5.900 2.700L22 2.500v16.300l-6.300 2.700z"/>',
  swords: '<path d="M2 2h4l9.500 9.500-4 4L2 6zm20 0h-4l-4.300 4.300 4 4L22 6zM8.500 11.700l-3 3L4 13.200 2.500 14.700l2.700 2.700-3 3L3.800 22l3-3 2.700 2.700 1.500-1.500-1.500-1.500 3-3zm10 3 1.500-1.500 1.500 1.500-2.700 2.700 3 3-1.600 1.600-3-3-2.700 2.700-1.500-1.500 5.500-5.500z"/>',
  quest: '<path d="M5 2h12a3 3 0 0 1 3 3v2h-4v12a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-2h9v2a1 1 0 0 0 2 0V5H8v9H4V3a1 1 0 0 1 1-1z"/>',
  save: '<path d="M4 2h13l5 5v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm3 2.500V9h9V4.500zM12 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  gear: '<path d="M10 1.500h4l.6 3 1.900.8 2.600-1.700 2.800 2.800-1.700 2.600.8 1.900 3 .6v4l-3 .6-.8 1.900 1.700 2.600-2.800 2.800-2.600-1.700-1.900.8-.6 3h-4l-.6-3-1.900-.8-2.600 1.700-2.800-2.800 1.700-2.600-.8-1.900-3-.6v-4l3-.6.8-1.900L2.100 6.400l2.800-2.800 2.600 1.700 1.900-.8zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  sound: '<path d="M2 8.500h4L12 3v18l-6-5.500H2zM15 7a7 7 0 0 1 0 10l-1.600-1.700a4.700 4.700 0 0 0 0-6.600zm3.300-3.200a11.500 11.500 0 0 1 0 16.400l-1.700-1.700a9.200 9.200 0 0 0 0-13z"/>',
  voice: '<path d="M3 3h18a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 21 17h-8l-6 5v-5H3a1.500 1.500 0 0 1-1.500-1.500v-11A1.500 1.500 0 0 1 3 3zm3.500 5.500v3h2.500v-3zm4.300 0v3h2.500v-3zm4.200 0v3h2.500v-3z"/>',
  film: '<path d="M3 4h18a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 21 20H3a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 3 4zm6.500 4v8l7-4z"/>',
  search: '<path d="M10.500 2a8.500 8.500 0 0 1 6.700 13.700l5.300 5.300-1.900 1.900-5.300-5.300A8.500 8.500 0 1 1 10.500 2zm0 2.800a5.700 5.700 0 1 0 0 11.400 5.700 5.700 0 0 0 0-11.400z"/>',
  hidden: '<path d="M12 5c5 0 8.700 3.500 10.500 7-1.800 3.500-5.500 7-10.500 7S3.300 15.500 1.500 12C3.300 8.500 7 5 12 5zm0 2.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
  file: '<path d="M10 2h4v9h4l-6 7-6-7h4zM3 19h18v3H3z"/>',
  exit: '<path d="M3 2h10v3H6v14h7v3H3zm12 4.500L21.500 12 15 17.500V14H9v-4h6z"/>',
  play: '<path d="M5 2.500 21 12 5 21.500z"/>',
  shield: '<path d="M12 1.800 20.500 5v6.500c0 5-3.500 8.700-8.500 10.700-5-2-8.500-5.700-8.500-10.700V5z"/>',
};
export const glyph = name => '<svg class="gl" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">' + (GLYPHS[name] || GLYPHS.special) + '</svg>';
// A pill with a symbol: chip('power', 26, 'Power 26').
export const chip = (kind, text, label = '') => '<span class="chip chip-' + kind + '"' + (label ? ' role="img" aria-label="' + label + '"' : '') + '><i>' + glyph(kind) + '</i><b>' + text + '</b></span>';
export const elementColor = element => 'var(--el-' + String(element).toLowerCase() + ',#cfd8e4)';
const mark = element => '<img src="/v2/assets/elements/' + String(element).toLowerCase() + '.svg" alt="" width="18" height="18">';
export const elementChip = element => '<span class="chip chip-element" style="--el:' + elementColor(element) + '"><i>' + mark(element) + '</i><b>' + element + '</b></span>';
export const elementMark = element => '<span class="el-mark" style="--el:' + elementColor(element) + '" role="img" aria-label="' + element + '">' + mark(element) + '</span>';
export const elementChips = monari => [...new Set(monari.profile.elements)].map(elementChip).join('');
export const levelChip = n => chip('level', 'Lv. ' + n), bondChip = n => chip('bond', n >= 10 ? 'Max' : n, 'Bond ' + n + ' of 10');
// "30% Blind": what a clean hit can leave behind, and how likely it is.
export const gives = t => givesOf(t).map(giveChip).map(g => '<span class="chip chip-gives" role="img" aria-label="' + g.label + '"><i>' + glyph(g.sign) + '</i><b>' + g.text + '</b></span>').join('');
// Everything a move costs and does, as symbols. `words` spells them out for the detail screens.
export function moveChips(t, { words = false, all = true } = {}) {
  const kind = String(t.category || 'Status').toLowerCase(), k = ['physical', 'special'].includes(kind) ? kind : 'status';
  return (words ? elementChip(t.element) + (t.twin ? elementChip(t.twin) : '') : '') + (t.twin ? chip('twin', 'Hybrid', 'Counts as ' + t.element + ' and ' + t.twin + ', whichever hurts more') : '') + (all ? chip(k, words ? t.category : '', words ? '' : t.category) : '') + (t.power ? chip('power', (words ? 'Power ' : '') + t.power, 'Power ' + t.power) : '') +
    (t.needs > 1 ? chip('stage', 'Stage ' + t.needs, 'Only in stage ' + t.needs) : '') + (t.cost >= 0 ? chip('aura', (words ? 'Aura ' : '') + t.cost, 'Costs ' + t.cost + ' Aura') : '') + (all && t.cooldown ? chip('time', t.cooldown + 's' + (words ? ' recharge' : ''), 'Recharges in ' + t.cooldown + ' seconds') : '') + gives(t);
}
// A slim bar with its symbol in front: health, Aura, experience, bond.
export const gauge = (kind, now, max, { text = Math.round(now) + '/' + max, label = kind } = {}) => '<span class="gauge gauge-' + kind + (kind === 'hp' && now < max * .3 ? ' is-low' : '') + '" role="img" aria-label="' + label + ' ' + Math.round(now) + ' of ' + max + '"><i>' + glyph(kind) + '</i><span><em style="width:' + Math.max(0, Math.min(100, now / Math.max(1, max) * 100)).toFixed(1) + '%"></em></span>' + (text === '' ? '' : '<b>' + text + '</b>') + '</span>';
