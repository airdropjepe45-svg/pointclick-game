// sound.js — tiny WebAudio synth: clicks, dings, a win arpeggio.
// No audio files, no network. Silent until the first user gesture creates the
// AudioContext (browsers block audio before that); every call is guarded.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

export const sound = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  dunk() { tone(520, 0.12, 'sine', 0.09); tone(780, 0.18, 'sine', 0.07, 0.08); },
  fog() { tone(180, 0.25, 'sawtooth', 0.04); },
  unlock() { tone(440, 0.1, 'triangle', 0.08); tone(660, 0.14, 'triangle', 0.08, 0.1); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'sine', 0.09, i * 0.14));
  },
};
