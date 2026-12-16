// Tiny WebAudio chimes: a rising arpeggio as the chain grows, a soft thud
// for a miss, a little fanfare when the crystal completes.
let ctx = null;
function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = audio(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.05);
}
export function playFind(streak) {
  const base = 523 * Math.pow(1.122, Math.min(streak, 7));
  tone(base, 0, 0.22); tone(base * 1.5, 0.07, 0.3);
}
export function playMiss() { tone(160, 0, 0.2, 'triangle', 0.1); }
export function playClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.4)); }
export function playHint() { tone(880, 0, 0.25, 'sine', 0.07); tone(1174, 0.12, 0.3, 'sine', 0.07); }
