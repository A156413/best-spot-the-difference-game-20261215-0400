// sound.js — tiny WebAudio synth: no audio files, every cue is an oscillator.
// The context is created lazily on the first user gesture, as browsers require.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  get enabled() { return enabled; },
  toggle() { enabled = !enabled; return enabled; },
  unlock() { ensureContext(); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  found() { // bright two-note chime, a little higher each find in a row
    tone(880, 0, 0.16, 'sine', 0.18);
    tone(1318, 0.09, 0.24, 'sine', 0.16);
    tone(1760, 0.18, 0.2, 'triangle', 0.07);
  },
  miss() { tone(196, 0, 0.2, 'sawtooth', 0.07); tone(147, 0.05, 0.24, 'sawtooth', 0.06); },
  hint() { tone(1175, 0, 0.14, 'triangle', 0.12); tone(1568, 0.12, 0.2, 'triangle', 0.1); },
  levelClear() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.34, 'triangle', 0.15));
  },
  gameClear() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.14, 0.4, 'triangle', 0.15));
    tone(262, 0, 0.9, 'sine', 0.08);
  },
};
