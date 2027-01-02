// The story on screen: who is speaking, what they say, and the moments in between.
import { CAST } from './cast.js';
import { avatar } from '../data.js';
import { cleanName, earnSeal, linesOf, spoken, storyOf, takeGift } from './engine.js';
import { itemName, itemSVG } from '../items.js';
import { SEALS, sealArt } from './seals.js';
import { plateOf } from '../standing.js';
const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// A soft blip for each voice, and the notes the light sings.
export { note, SONG } from './sounds.js'; import { note, SONG } from './sounds.js';
const PITCH = { ellis: 190, renzo: 230, amari: 210, erix: 250, sera: 330, iris: 350, niko: 220, lea: 320, order: 150, marina: 390, cade: 170, zyren: 215, taren: 120, vaela: 300, marcel: 185, dwayne: 105, moon: 420, lucian: 200, vaelor: 96, light: 880, voice: 140, you: 260 };

export class StoryTalk {
  static cinema = null;
  // lines: from chapters.js. done runs when the last one has been read.
  // walkOns: who is on the map, so nobody speaks before they are in the picture.
  constructor(root, save, lines, done, walkOns = null, field = null) {
    this.field = field; if (field) field.talking = true;
    this.walkOns = walkOns; this.here = new Set(); walkOns?.hold(lines.filter(l => l[0] === 'enter').map(l => CAST[l[1]].sprite));
    this.save = save; this.queue = linesOf(save, lines); this.done = done; this.kind = 'talk';
    this.el = document.createElement('div'); this.el.className = 'story-talk'; this.el.innerHTML = '<div class="story-fx"></div><button class="story-skip" type="button">Skip ››</button><div class="story-stage"></div>'; root.append(this.el); this.root = root; root.dataset.talk = 'on'; this.stage = this.el.querySelector('.story-stage'); this.fx = this.el.querySelector('.story-fx');
    this.el.addEventListener('click', e => { if (e.target.closest('.story-skip')) return this.skip(); if (e.target.closest('[data-pick]')) return this.pick(Number(e.target.closest('[data-pick]').dataset.pick)); if (e.target.closest('[data-name]')) return this.named(e.target.closest('[data-name]').dataset.name); if (e.target.closest('.story-name')) return; this.tap(); });
    this.el.addEventListener('submit', e => { e.preventDefault(); this.named(this.el.querySelector('input').value); });
    this.advance();
  }
  key(k) { if (k === 'Escape') this.skip(); else if (this.answers && /^[1-9]$/.test(k)) this.pick(Number(k) - 1); else if (['Enter', ' ', 'e', 'a', 'j'].includes(k) && !this.answers && !this.naming) this.tap(); }
  tap() { if (this.answers || this.naming) return; if (this.showing) { if (performance.now() - this.showing > 700) this.field.endShow(); return; } if (this.typing) { this.show(this.full.length); return; } if (this.waiting) return; this.advance(); }
  // Skipping still stops for a choice, a name or a seal: those change the game.
  skip() { if (this.answers || this.naming) return; if (this.showing) { this.showing = 0; this.el.classList.remove('watch'); this.field.pass(this.field.show?.id); this.field.strike(); this.field.talking = true; } clearTimeout(this.waiting); this.waiting = 0; this.walkOns?.settle(); this.field?.arrive?.(); while (this.queue.length && !['ask', 'name', 'seal', 'end'].includes(this.queue[0][0])) { const line = this.queue.shift(), who = CAST[line[0]]?.sprite; if (who && this.walkOns && !this.here.has(who)) { this.here.add(who); this.walkOns.enter(who); this.walkOns.settle(); this.field?.arrive?.(); } if (line[0] === 'show') this.field?.pass(line[1]); if (line[0] === 'fx') this.effect(line[1], true); if (line[0] === 'gift') takeGift(this.save, line[1], line[2]); } this.advance(); }
  advance() {
    clearInterval(this.typing); this.typing = 0; const line = this.queue.shift(); if (!line) return this.close(); const [who, words] = line;
    if (who === 'show') { if (!this.field) return this.advance(); this.stage.replaceChildren(); this.el.classList.add('watch'); this.showing = performance.now(); this.field.play(words, () => { this.showing = 0; this.el.classList.remove('watch'); this.advance(); }); return; }
    // A movie tells these lines itself. Where movies are off, or it will not load, they are read here.
    if (who === 'scene') { const plain = linesOf(this.save, line[2]), play = StoryTalk.cinema; if (!play) { this.queue.unshift(...plain); return this.advance(); } this.stage.replaceChildren(); this.el.classList.add('watch'); this.waiting = -1;
      play(words).then(seen => { this.waiting = 0; if (line[3]) this.field?.feel(...line[3]); this.el.classList.remove('watch'); if (!seen) this.queue.unshift(...plain); else if (seen.flag) storyOf(this.save).flags[seen.flag] = true; else this.queue.unshift(...plain.filter(l => l[0] === 'ask')); this.advance(); }); return; }
    if (who === 'fx') { this.effect(words); const hold = { rift: 1500, memory: 900, back: 700, join: 2600 }[words] || 600; this.stage.replaceChildren(); this.waiting = setTimeout(() => { this.waiting = 0; this.advance(); }, hold); return; }
    this.field?.gather?.();
    const comer = CAST[who === 'enter' ? words : who];
    if (comer?.sprite && this.walkOns && !this.here.has(comer.sprite)) { this.here.add(comer.sprite); const wait = this.walkOns.enter(comer.sprite); if (wait > 0) { if (who !== 'enter') this.queue.unshift(line); this.stage.replaceChildren(); this.waiting = setTimeout(() => { this.waiting = 0; this.advance(); }, wait * 1000); return; } }
    if (comer?.sprite) this.walkOns?.look(comer.sprite);
    if (who === 'enter') return this.advance(); if (who === 'you' || who === 'light') this.field?.frameMe();
    if (who === 'ask') return this.ask(words); if (who === 'name') return this.name(); if (who === 'seal') return this.seal(words); if (who === 'end') return this.end(); if (who === 'gift') return this.gift(line[1], line[2]);
    const cast = CAST[who], plate = cast ? plateOf(cast.sprite) : '', text = spoken(this.save, words); this.full = text; this.who = who; if (this.field && cast?.sprite && !cast.you) this.field.feel(cast.sprite, line[2]); if (this.field && cast && !cast.you) this.field.speaker = cast.light ? 'light' : cast.sprite || null;
    const face = !cast ? '' : cast.light ? '<div class="story-face orb"><i></i></div>' : cast.shade ? '<div class="story-face shade"><i></i></div>' : `<img class="story-face${this.last === who ? '' : ' in'}" src="${avatar(cast.you ? this.save.avatar : cast.sprite)}" alt="">`;
    this.stage.innerHTML = `${face}<div class="story-box${cast ? '' : ' told'}" style="--tone:${cast?.tone || '#cfd6f5'}">${cast ? `<b>${esc(spoken(this.save, cast.name))}${plate ? `<small>${plate}</small>` : ''}</b>` : ''}<p aria-live="polite"></p><i class="story-more"></i></div>`; this.last = who; (this.met ||= new Set()).add(who); this.p = this.stage.querySelector('p');
    let n = 0; const pitch = PITCH[who]; this.typing = setInterval(() => { n += 1; if (pitch && n % 3 === 1 && /\S/.test(text[n - 1] || '')) note(pitch * (1 + (text.charCodeAt(n - 1) % 7 - 3) * .025), .055, .022, who === 'light' ? 'sine' : 'triangle'); this.show(n); }, 21);
  }
  show(n) { this.p.innerHTML = `${esc(this.full.slice(0, n))}<span>${esc(this.full.slice(n))}</span>`; if (n >= this.full.length) { clearInterval(this.typing); this.typing = 0; this.stage.querySelector('.story-more')?.classList.add('on'); } }
  ask(answers) { this.answers = answers; this.stage.innerHTML = `<div class="story-ask">${answers.map(([label], i) => `<button type="button" data-pick="${i}">${esc(spoken(this.save, label))}</button>`).join('')}</div>`; }
  pick(i) { const chosen = this.answers?.[i]; if (!chosen) return; this.answers = null; if (chosen[2]) storyOf(this.save).flags[chosen[2]] = true; this.queue = [...linesOf(this.save, chosen[1]), ...linesOf(this.save, this.queue)]; note(520, .1); this.advance(); }
  name() { this.naming = true; this.stage.innerHTML = '<div class="story-face orb"><i></i></div><form class="story-name"><h3>What will you call it?</h3><div>' + ['Wick', 'Pip', 'Nova'].map(n => `<button type="button" data-name="${n}">${n}</button>`).join('') + '</div><label>Or a name of your own<input maxlength="12" autocomplete="off" autocapitalize="words" placeholder="Type a name"></label><button type="submit" class="go">That’s the one</button></form>'; }
  named(value) { const name = cleanName(value); if (!name) return; storyOf(this.save).light = name; this.naming = false; SONG.forEach((p, i) => setTimeout(() => note(p, .3, .05, 'sine'), i * 110)); this.advance(); }
  seal(key) { earnSeal(this.save, key); this.waiting = setTimeout(() => { this.waiting = 0; }, 700); this.full = ''; this.stage.innerHTML = `<div class="story-seal" style="--tone:${SEALS[key][0]}">${sealArt(key, 170)}<h3>Seal of ${SEALS[key][2]}</h3><p>${storyOf(this.save).seals.length} of 5</p></div>`; [523, 659, 784, 1047].forEach((p, i) => setTimeout(() => note(p, .5, .05), i * 120)); }
  gift(key, items) { const got = takeGift(this.save, key, items); if (!got || !Object.keys(got).length) { this.advance(); return; } this.waiting = setTimeout(() => { this.waiting = 0; }, 500); this.full = ''; this.stage.innerHTML = `<div class="story-gift"><h3>You got</h3><div>${Object.entries(got).map(([id, n]) => `<span><i>${itemSVG(id)}</i><b>${itemName(id, n)}</b></span>`).join('')}</div><p>They’re in your bag. Open it from the menu.</p></div>`; [523, 784].forEach((p, i) => setTimeout(() => note(p, .35, .05), i * 120)); }
  end() { this.waiting = setTimeout(() => { this.waiting = 0; }, 1600); this.stage.innerHTML = '<div class="story-end"><small>MONARIUM</small><h2>The First Rift</h2><p>Thank you for playing.</p><p>The Pillars are out in the world again, and they would each like a rematch.</p></div>'; }
  effect(name, quiet = false) { this.fx.className = 'story-fx'; void this.fx.offsetWidth; if (name === 'memory') this.el.classList.add('memory'); else if (name === 'back') this.el.classList.remove('memory'); if (!quiet) { this.fx.classList.add(name); if (name === 'rift') [110, 165, 220, 330].forEach((p, i) => setTimeout(() => note(p, 1.1, .06, 'sine'), i * 140)); if (name === 'join') SONG.forEach((p, i) => setTimeout(() => note(p, 1.4, .05, 'sine'), i * 420)); } }
  close() { this.walkOns?.settle(); if (this.field) this.field.speaker = null; this.field?.strike(); clearInterval(this.typing); clearTimeout(this.waiting); this.el.remove(); delete this.root.dataset.talk; const done = this.done; this.done = null; done?.(); }
}
const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
export function chapterCard(root, chapter, done) { const el = document.createElement('div'); el.className = 'chapter-card'; el.innerHTML = `<i></i><small>Chapter ${WORDS[chapter.n]}</small><h2>${esc(chapter.title)}</h2><i></i>`; root.append(el); let over = false; const end = () => { if (over) return; over = true; el.classList.add('out'); setTimeout(() => el.remove(), 500); done?.(); }; el.addEventListener('click', end); setTimeout(end, 2900); return end; }
