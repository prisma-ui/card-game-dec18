// Tiny synthesized sound effects: paper swishes, shrine chimes and clash booms,
// all made with oscillators so the game ships no audio files.

let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playSound(name) {
  if (muted) return;
  if (name === 'pick') tone(520, 0.08, 'triangle', 0.06, 760);
  else if (name === 'play') { tone(300, 0.12, 'triangle', 0.09, 180); tone(880, 0.16, 'sine', 0.05); }
  else if (name === 'foe') { tone(240, 0.14, 'triangle', 0.08, 150); tone(660, 0.14, 'sine', 0.04); }
  else if (name === 'clash') { tone(120, 0.35, 'sawtooth', 0.1, 55); tone(980, 0.2, 'sine', 0.05, 1400); }
  else if (name === 'hurt') tone(200, 0.25, 'square', 0.05, 90);
  else if (name === 'heal') { tone(660, 0.18, 'sine', 0.06); setTimeout(() => tone(990, 0.22, 'sine', 0.06), 90); }
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.09), i * 140));
  else if (name === 'lose') [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.08), i * 170));
  else if (name === 'turn') tone(440, 0.1, 'sine', 0.05, 587);
}
