// audio.js — tiny generated WebAudio bleeps. No audio files; the context is
// created lazily on the first user gesture so the page stays silent-safe.

let ctx = null;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function blip(freqStart, freqEnd, duration, type, volume) {
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t + duration);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration);
}

export function unlockAudio() {
  ensureContext();
}

export function playDashSound() {
  blip(320, 720, 0.12, "square", 0.08);
}

export function playHitSound() {
  blip(180, 60, 0.14, "sawtooth", 0.14);
}

export function playChainSound(chainIndex) {
  const base = 420 + Math.min(chainIndex, 8) * 70;
  blip(base, base * 1.5, 0.1, "square", 0.1);
}

export function playGrazeSound() {
  blip(900, 1200, 0.05, "sine", 0.05);
}

export function playDeathSound() {
  blip(300, 40, 0.5, "sawtooth", 0.16);
}

export function playWaveSound() {
  blip(440, 880, 0.18, "triangle", 0.1);
}
