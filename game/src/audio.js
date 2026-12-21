// audio.js — every sound is synthesised with WebAudio: no audio files.
// Clicks, dial ticks, a padlock clunk, keypad beeps, a success chime and a
// soft night pad. M toggles mute; the context wakes on first interaction.

let ctx = null;
let master = null;
let muted = false;
let padNodes = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startNightPad();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain = 0.15, freq = 1200, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export function playClick() { tone(660, 0.07, 'triangle', 0.12); noiseBurst(0.03, 0.05, 2400); }
export function playPickup() { tone(523, 0.12, 'sine', 0.16); tone(784, 0.16, 'sine', 0.14, null, 0.07); }
export function playDialTick() { noiseBurst(0.035, 0.14, 3000); tone(1180, 0.04, 'square', 0.03); }
export function playKeypadBeep(digit) { tone(620 + Number(digit || 0) * 45, 0.11, 'sine', 0.16); }
export function playWrongBuzz() { tone(150, 0.28, 'sawtooth', 0.1, 110); tone(148, 0.28, 'sawtooth', 0.08, 108, 0.02); }
export function playPadlockOpen() {
  noiseBurst(0.06, 0.22, 900); tone(196, 0.22, 'triangle', 0.22, 130);
  tone(880, 0.3, 'sine', 0.12, null, 0.12); tone(1318, 0.4, 'sine', 0.1, null, 0.22);
}
export function playFuseSeat() { noiseBurst(0.09, 0.18, 700); tone(90, 0.3, 'sine', 0.25, 55); tone(1046, 0.25, 'sine', 0.08, null, 0.18); }
export function playVaultOpen() {
  tone(70, 0.7, 'sine', 0.3, 48); noiseBurst(0.5, 0.06, 300);
  tone(659, 0.35, 'sine', 0.12, null, 0.35); tone(988, 0.5, 'sine', 0.12, null, 0.5);
}
export function playGateCreak() {
  tone(110, 1.1, 'sawtooth', 0.05, 82); tone(165, 1.1, 'triangle', 0.06, 124);
  noiseBurst(0.9, 0.04, 500);
}
export function playWaterPour() { noiseBurst(0.8, 0.1, 1600); noiseBurst(0.7, 0.07, 900, 0.15); }
export function playEscapeChime() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.9, 'sine', 0.14, null, i * 0.16));
  tone(262, 1.6, 'triangle', 0.1, null, 0.1);
}

// A barely-there night pad: two detuned triangles through a slow filter.
function startNightPad() {
  if (!ctx || padNodes) return;
  const g = ctx.createGain();
  g.gain.value = 0.028;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const a = ctx.createOscillator(); a.type = 'triangle'; a.frequency.value = 130.81;
  const b = ctx.createOscillator(); b.type = 'triangle'; b.frequency.value = 196.0;
  const c = ctx.createOscillator(); c.type = 'sine'; c.frequency.value = 261.63;
  a.connect(filter); b.connect(filter); c.connect(filter);
  filter.connect(g).connect(master);
  a.start(); b.start(); c.start();
  padNodes = { a, b, c, g };
}
