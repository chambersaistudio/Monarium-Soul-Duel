// The story on screen: who is speaking, what they say, and the moments in between.
import { CAST } from './cast.js';
import { avatar } from '../data.js';
import { cleanName, earnSeal, linesOf, spoken, storyOf } from './engine.js';
import { soundEnabled } from '../media.js';
const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let audio = null;
// A soft blip for each voice, and the notes the light sings.
export function note(pitch, length = .07, volume = .035, shape = 'triangle') { if (!soundEnabled()) return; try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') { audio.resume().catch(() => {}); return; } const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = shape; o.frequency.value = pitch; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + length); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + length + .02); } catch {} }
export const SONG = [392, 523.25, 659.25, 783.99];
const PITCH = { ellis: 190, renzo: 230, amari: 210, erix: 250, sera: 330, iris: 350, niko: 220, lea: 320, order: 150, marina: 390, cade: 170, zyren: 215, taren: 120, vaela: 300, marcel: 185, dwayne: 105, moon: 420, lucian: 200, light: 880, voice: 140, you: 260 };
const SEALS = { terrain: ['#a9cf72', 'M50 16 86 78H14Z M50 40 66 78H34Z', 'Terrain'], water: ['#4fd0ee', 'M50 12C66 36 78 50 78 64A28 26 0 0 1 22 64C22 50 34 36 50 12Z', 'Water'], wind: ['#7be8d2', 'M18 40H60A12 12 0 1 0 48 28 M18 54H76A12 12 0 1 1 64 66 M18 68H46A10 10 0 1 1 36 78', 'Wind'], fire: ['#ff8a3c', 'M52 10C58 30 82 40 78 64A28 26 0 0 1 22 64C22 50 34 46 36 30 44 36 46 42 46 48 54 38 54 24 52 10Z', 'Fire'], thunder: ['#ffd95a', 'M58 10 24 56H46L40 90 78 40H54Z', 'Thunder'] };
const sealArt = (key, size = 120) => { const [tone, d] = SEALS[key]; return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#14102b" stroke="${tone}" stroke-width="3"/><circle cx="50" cy="50" r="41" fill="none" stroke="${tone}" stroke-opacity=".4" stroke-dasharray="3 5"/><g transform="translate(14 13) scale(.72)"><path d="${d}" fill="${key === 'wind' ? 'none' : tone}" fill-opacity=".85" stroke="${tone}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd"/></g></svg>`; };
export const sealRow = save => { const have = storyOf(save).seals; return have.length ? '<div class="seal-row">' + Object.keys(SEALS).map(k => `<span class="${have.includes(k) ? 'have' : ''}" title="${SEALS[k][2]}">${sealArt(k, 40)}</span>`).join('') + '</div>' : ''; };

export class StoryTalk {
  // lines: from chapters.js. done runs when the last one has been read.
  constructor(root, save, lines, done) {
    this.save = save; this.queue = linesOf(save, lines); this.done = done; this.kind = 'talk';
    this.el = document.createElement('div'); this.el.className = 'story-talk'; this.el.innerHTML = '<div class="story-fx"></div><button class="story-skip" type="button">Skip ››</button><div class="story-stage"></div>'; root.append(this.el); this.root = root; root.dataset.talk = 'on'; this.stage = this.el.querySelector('.story-stage'); this.fx = this.el.querySelector('.story-fx');
    this.el.addEventListener('click', e => { if (e.target.closest('.story-skip')) return this.skip(); if (e.target.closest('[data-pick]')) return this.pick(Number(e.target.closest('[data-pick]').dataset.pick)); if (e.target.closest('[data-name]')) return this.named(e.target.closest('[data-name]').dataset.name); if (e.target.closest('.story-name')) return; this.tap(); });
    this.el.addEventListener('submit', e => { e.preventDefault(); this.named(this.el.querySelector('input').value); });
    this.advance();
  }
  key(k) { if (k === 'Escape') this.skip(); else if (this.answers && /^[1-9]$/.test(k)) this.pick(Number(k) - 1); else if (['Enter', ' ', 'e', 'a', 'j'].includes(k) && !this.answers && !this.naming) this.tap(); }
  tap() { if (this.answers || this.naming) return; if (this.typing) { this.show(this.full.length); return; } if (this.waiting) return; this.advance(); }
  // Skipping still stops for a choice, a name or a seal: those change the game.
  skip() { if (this.answers || this.naming) return; clearTimeout(this.waiting); this.waiting = 0; while (this.queue.length && !['ask', 'name', 'seal', 'end'].includes(this.queue[0][0])) { const line = this.queue.shift(); if (line[0] === 'fx') this.effect(line[1], true); } this.advance(); }
  advance() {
    clearInterval(this.typing); this.typing = 0; const line = this.queue.shift(); if (!line) return this.close(); const [who, words] = line;
    if (who === 'fx') { this.effect(words); const hold = { rift: 1500, memory: 900, back: 700, join: 2600 }[words] || 600; this.stage.replaceChildren(); this.waiting = setTimeout(() => { this.waiting = 0; this.advance(); }, hold); return; }
    if (who === 'ask') return this.ask(words); if (who === 'name') return this.name(); if (who === 'seal') return this.seal(words); if (who === 'end') return this.end();
    const cast = CAST[who], text = spoken(this.save, words); this.full = text; this.who = who;
    const face = !cast ? '' : cast.light ? '<div class="story-face orb"><i></i></div>' : cast.shade ? '<div class="story-face shade"><i></i></div>' : `<img class="story-face${this.last === who ? '' : ' in'}" src="${avatar(cast.you ? this.save.avatar : cast.sprite)}" alt="">`;
    this.stage.innerHTML = `${face}<div class="story-box${cast ? '' : ' told'}" style="--tone:${cast?.tone || '#cfd6f5'}">${cast ? `<b>${esc(spoken(this.save, cast.name))}${cast.title && !this.met?.has(who) ? `<small>${cast.title}</small>` : ''}</b>` : ''}<p aria-live="polite"></p><i class="story-more"></i></div>`; this.last = who; (this.met ||= new Set()).add(who); this.p = this.stage.querySelector('p');
    let n = 0; const pitch = PITCH[who]; this.typing = setInterval(() => { n += 1; if (pitch && n % 3 === 1 && /\S/.test(text[n - 1] || '')) note(pitch * (1 + (text.charCodeAt(n - 1) % 7 - 3) * .025), .055, .022, who === 'light' ? 'sine' : 'triangle'); this.show(n); }, 21);
  }
  show(n) { this.p.innerHTML = `${esc(this.full.slice(0, n))}<span>${esc(this.full.slice(n))}</span>`; if (n >= this.full.length) { clearInterval(this.typing); this.typing = 0; this.stage.querySelector('.story-more')?.classList.add('on'); } }
  ask(answers) { this.answers = answers; this.stage.innerHTML = `<div class="story-ask">${answers.map(([label], i) => `<button type="button" data-pick="${i}">${esc(spoken(this.save, label))}</button>`).join('')}</div>`; }
  pick(i) { const chosen = this.answers?.[i]; if (!chosen) return; this.answers = null; if (chosen[2]) storyOf(this.save).flags[chosen[2]] = true; this.queue = [...linesOf(this.save, chosen[1]), ...linesOf(this.save, this.queue)]; note(520, .1); this.advance(); }
  name() { this.naming = true; this.stage.innerHTML = '<div class="story-face orb"><i></i></div><form class="story-name"><h3>What will you call it?</h3><div>' + ['Wick', 'Pip', 'Nova'].map(n => `<button type="button" data-name="${n}">${n}</button>`).join('') + '</div><label>Or a name of your own<input maxlength="12" autocomplete="off" autocapitalize="words" placeholder="Type a name"></label><button type="submit" class="go">That’s the one</button></form>'; }
  named(value) { const name = cleanName(value); if (!name) return; storyOf(this.save).light = name; this.naming = false; SONG.forEach((p, i) => setTimeout(() => note(p, .3, .05, 'sine'), i * 110)); this.advance(); }
  seal(key) { earnSeal(this.save, key); this.waiting = setTimeout(() => { this.waiting = 0; }, 700); this.full = ''; this.stage.innerHTML = `<div class="story-seal" style="--tone:${SEALS[key][0]}">${sealArt(key, 170)}<h3>Seal of ${SEALS[key][2]}</h3><p>${storyOf(this.save).seals.length} of 5</p></div>`; [523, 659, 784, 1047].forEach((p, i) => setTimeout(() => note(p, .5, .05), i * 120)); }
  end() { this.waiting = setTimeout(() => { this.waiting = 0; }, 1600); this.stage.innerHTML = '<div class="story-end"><small>MONARIUM</small><h2>The First Rift</h2><p>Thank you for playing.</p><p>The Pillars are out in the world again, and they would each like a rematch.</p></div>'; }
  effect(name, quiet = false) { this.fx.className = 'story-fx'; void this.fx.offsetWidth; if (name === 'memory') this.el.classList.add('memory'); else if (name === 'back') this.el.classList.remove('memory'); if (!quiet) { this.fx.classList.add(name); if (name === 'rift') [110, 165, 220, 330].forEach((p, i) => setTimeout(() => note(p, 1.1, .06, 'sine'), i * 140)); if (name === 'join') SONG.forEach((p, i) => setTimeout(() => note(p, 1.4, .05, 'sine'), i * 420)); } }
  close() { clearInterval(this.typing); clearTimeout(this.waiting); this.el.remove(); delete this.root.dataset.talk; const done = this.done; this.done = null; done?.(); }
}
const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
export function chapterCard(root, chapter, done) { const el = document.createElement('div'); el.className = 'chapter-card'; el.innerHTML = `<i></i><small>Chapter ${WORDS[chapter.n]}</small><h2>${esc(chapter.title)}</h2><i></i>`; root.append(el); let over = false; const end = () => { if (over) return; over = true; el.classList.add('out'); setTimeout(() => el.remove(), 500); done?.(); }; el.addEventListener('click', end); setTimeout(end, 2900); return end; }
