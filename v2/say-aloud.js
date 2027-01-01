// The recording of a name, out loud. Apart from say.js, which also runs without a browser.
import { loadClip, playClip, sharedAudio, soundEnabled } from './media.js';
import { sayKey } from './say.js';
let stop = null;
// Returns how long it takes, "muted" when the sound is off, or nothing if it can't play.
export async function sayName(key) {
  if (!soundEnabled()) return 'muted';
  sharedAudio(); const clip = await loadClip('/v2/assets/say/' + sayKey(key) + '.mp3'); if (!clip) return 0;
  stop?.(.03); stop = playClip(clip, { volume: 1 }); return clip.duration;
}
