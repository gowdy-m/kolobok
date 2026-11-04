import { state } from './config';

let ac: AudioContext | null = null;
const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

/** Create or resume audio. Must run inside a user gesture on iOS. */
export function unlockAudio(): void {
  if (!ac) {
    try {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ac = new Ctor();
    } catch { ac = null; }
  }
  if (ac && ac.state === 'suspended') void ac.resume();
}

/** A soft two-oscillator "plip". Index picks a note from a pentatonic-ish scale. */
export function tone(i: number, vol = 0.18, freq?: number): void {
  if (!state.soundOn || !ac) return;
  const t = ac.currentTime;
  const f = freq ?? NOTES[i % NOTES.length] * (i > 15 ? 0.5 : 1);
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o2.type = 'triangle';
  o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
  o2.frequency.setValueAtTime(f * 2, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g); o2.connect(g); g.connect(ac.destination);
  o.start(t); o2.start(t); o.stop(t + 0.35); o2.stop(t + 0.35);
}

/** Paper swoosh for page turns: filtered noise sweeping upward. */
export function swoosh(): void {
  if (!state.soundOn || !ac) return;
  const t = ac.currentTime, len = Math.floor(ac.sampleRate * 0.38);
  const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
  const src = ac.createBufferSource(); src.buffer = buf;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 0.3);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start(t);
}

/** A short burbling "voice": a few quick blips around a pitch, as if the character said something. */
export function talk(pitch: number, syllables = 4): void {
  if (!state.soundOn || !ac) return;
  for (let i = 0; i < syllables; i++) {
    const f = pitch * (1 + 0.28 * Math.sin(i * 2.1 + pitch) + (i === syllables - 1 ? -0.12 : 0));
    window.setTimeout(() => tone(0, 0.09, f), i * 85);
  }
}
