// The soft blips of the voices and the notes the light sings.
import { sharedAudio, soundEnabled } from '../media.js';
export function note(pitch, length = .07, volume = .035, shape = 'triangle') { if (!soundEnabled()) return; try { const audio = sharedAudio(); if (audio?.state !== 'running') return; const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = shape; o.frequency.value = pitch; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + length); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + length + .02); } catch {} }
export const SONG = [392, 523.25, 659.25, 783.99];
