// Tiny 8-bit synth on the Web Audio API — no audio files.
import { storage } from './storage.js';

let ctx = null;
let muted = storage.getMuted() ?? window.matchMedia?.('(pointer: coarse)').matches ?? false;
const listeners = new Set();

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone({ freq = 440, to = null, dur = 0.1, type = 'square', vol = 0.06, delay = 0 }) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise({ dur = 0.12, vol = 0.08, delay = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.buffer = buf;
  src.connect(gain).connect(ac.destination);
  src.start(ac.currentTime + delay);
}

const arp = (notes, step = 0.07, opts = {}) =>
  notes.forEach((f, i) => tone({ freq: f, dur: step * 1.6, delay: i * step, ...opts }));

export const sfx = {
  select: () => tone({ freq: 880, dur: 0.04, vol: 0.03 }),
  start: () => arp([392, 523, 659, 784, 1047], 0.08),
  open: () => arp([523, 659, 784, 1047], 0.06),
  denied: () => { tone({ freq: 220, to: 110, dur: 0.18, type: 'sawtooth' }); tone({ freq: 160, to: 80, dur: 0.25, type: 'sawtooth', delay: 0.2 }); },
  coin: () => { tone({ freq: 988, dur: 0.06 }); tone({ freq: 1319, dur: 0.2, delay: 0.06 }); },
  hit: () => noise({ dur: 0.1 }),
  pop: () => tone({ freq: 600, to: 1400, dur: 0.07, vol: 0.05 }),
  miss: () => tone({ freq: 300, to: 120, dur: 0.2, type: 'triangle', vol: 0.1 }),
  jump: () => tone({ freq: 280, to: 660, dur: 0.15, vol: 0.05 }),
  win: () => arp([523, 659, 784, 1047, 784, 1047], 0.09),
  lose: () => arp([392, 330, 262, 196], 0.12, { type: 'triangle', vol: 0.09 }),
  rimshot: () => { noise({ dur: 0.05, vol: 0.06 }); noise({ dur: 0.05, vol: 0.06, delay: 0.14 }); noise({ dur: 0.35, vol: 0.07, delay: 0.3 }); },
  note: (freq, dur = 0.18) => tone({ freq, dur, type: 'square', vol: 0.05 }),
  firework: () => { tone({ freq: 200, to: 900, dur: 0.3, type: 'triangle', vol: 0.03 }); noise({ dur: 0.4, vol: 0.05, delay: 0.3 }); },
};

export function isMuted() { return muted; }
export function setMuted(v) {
  muted = v;
  storage.setMuted(v);
  listeners.forEach((fn) => fn(v));
}
export function onMuteChange(fn) { listeners.add(fn); }
/** Call from a user gesture so browsers allow sound. */
export function unlockAudio() { if (!muted) audio(); }
