// Synthesised WebAudio: card whooshes, hits, coins, a low tower drone.
// No audio files. Starts on first user gesture; M toggles mute.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, freq = 1200, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  card: () => noise(0.14, 0.07, 1800),
  hit: () => { noise(0.12, 0.14, 500); tone(150, 0.14, 'triangle', 0.14, 70); },
  bigHit: () => { noise(0.3, 0.2, 320); tone(90, 0.35, 'sawtooth', 0.12, 45); },
  block: () => tone(320, 0.12, 'square', 0.05, 240),
  hurt: () => tone(220, 0.22, 'sawtooth', 0.1, 110),
  coin: () => { tone(1320, 0.09, 'sine', 0.09); tone(1760, 0.14, 'sine', 0.09, null, 0.07); },
  heal: () => { tone(523, 0.18, 'sine', 0.08); tone(784, 0.24, 'sine', 0.08, null, 0.1); },
  flame: () => noise(0.35, 0.06, 700),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.17)),
  click: () => tone(700, 0.05, 'sine', 0.05),
};
