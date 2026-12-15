// Synthesized sound only — no audio files. A tiny WebAudio helper that
// plays a found chime, a wrong-click thud, a hint shimmer and the
// room-clear arpeggio. Everything is created lazily on the first user
// gesture so the browser never blocks it.

let ctx = null;

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  unlock() {
    ensure();
  },
  found(streak) {
    const base = 620 + Math.min(streak, 6) * 60;
    tone(base, 0, 0.14, 'sine', 0.16);
    tone(base * 1.5, 0.07, 0.2, 'sine', 0.14);
  },
  wrong() {
    tone(150, 0, 0.16, 'square', 0.07);
    tone(110, 0.05, 0.2, 'square', 0.06);
  },
  hint() {
    tone(1180, 0, 0.12, 'triangle', 0.1);
    tone(1480, 0.09, 0.16, 'triangle', 0.09);
  },
  clear() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.24, 'sine', 0.14));
  },
  tick() {
    tone(980, 0, 0.05, 'sine', 0.05);
  },
};
