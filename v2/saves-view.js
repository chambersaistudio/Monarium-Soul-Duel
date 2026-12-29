// The slot cards, shown from the title screen and from the Start menu.
import { monari, portrait } from './data.js';
import { region } from './regions.js';
import { stageOf, stageSkin } from './stages.js';
import { beatOf, storyOf } from './story/engine.js';
import { playedText, savedText } from './saves.js';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export function chapterOf(save) { if (!save.starter) return 'Choosing a partner'; if (storyOf(save).done) return 'Story complete'; const b = beatOf(save); return b ? 'Chapter ' + (ROMAN[b.chapter] || b.chapter) + ' · ' + b.title : region(save.map).name; }
const stageFor = (save, id) => stageSkin(id, save.anchors?.[id] || 1);
export function slotCard({ slot, save, at, played }, { current = 0, mode = 'title' } = {}) {
  const tag = '<span class="slot-no">' + slot + '</span>';
  if (!save) return '<div class="slot empty"><button type="button" class="slot-main" data-do="slot-' + slot + '">' + tag + '<span class="slot-plus" aria-hidden="true">+</span><span class="slot-text"><b>Empty slot</b><small>' + (mode === 'save' ? 'Save a copy here' : 'Start a new game') + '</small></span></button></div>';
  const lead = save.active || save.starter, name = lead ? stageOf(lead, save.anchors?.[lead] || 1)?.name || monari[lead].name : '';
  return '<div class="slot' + (slot === current ? ' current' : '') + '"><button type="button" class="slot-main" data-do="slot-' + slot + '">' + tag +
    (lead ? '<img class="slot-lead" src="' + portrait(stageFor(save, lead)) + '" alt="">' : '<span class="slot-plus" aria-hidden="true">?</span>') +
    '<span class="slot-text"><b>' + chapterOf(save) + '</b><small>' + (lead ? name + ' Lv. ' + save.partners[lead].level + ' · ' : '') + region(save.map).name + '</small><small class="slot-when">' + playedText(played) + (at ? ' · ' + savedText(at) : '') + '</small></span>' +
    (save.team.length < 2 ? '' : '<span class="slot-team">') + (save.team.length < 2 ? [] : save.team).slice(0, 4).map(id => '<img src="' + portrait(stageFor(save, id)) + '" alt="' + monari[id].name + '" loading="lazy">').join('') + (save.team.length < 2 ? '' : '</span>') + '</button>' +
    (mode === 'title' ? '<button type="button" class="slot-bin" data-do="erase-' + slot + '" aria-label="Delete the game in slot ' + slot + '">Delete</button>' : slot === current ? '<span class="slot-here">Playing here</span>' : '') + '</div>';
}
export const slotList = (slots, options) => '<div class="slot-list">' + slots.map(s => slotCard(s, options)).join('') + '</div>';
