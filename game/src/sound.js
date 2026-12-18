// Tiny WebAudio synth: no audio files, no network.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = .08, slide = 0, delay = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  const t0 = a.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + .02);
}
export const sfx = {
  select: () => tone(660, .09, "triangle", .05),
  play:   () => { tone(392, .16, "triangle", .08); tone(587, .2, "sine", .07, 0, .07); },
  clash:  () => { tone(140, .28, "sawtooth", .06, -70); tone(880, .18, "triangle", .05, -300, .05); },
  hurt:   () => tone(220, .22, "square", .045, -110),
  win:    () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .34, "triangle", .08, 0, i * .13)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => tone(f, .36, "triangle", .08, 0, i * .15)),
  denied: () => tone(180, .14, "square", .04),
};
