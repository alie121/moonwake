// audio.js — procedural WebAudio only: lapping water, reel clicks, bite
// plips, the snap crack, the catch thump, the ledger coin tick.
// The context starts only after the first user gesture, so a headless load
// stays silent and error-free.

let ctx = null;
let muted = false;
let lapNodes = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (lapNodes) {
    try {
      lapNodes.gain.gain.value = muted ? 0 : 0.05;
    } catch (e) { /* audio is best-effort */ }
  }
  return muted;
}

// Call from a user gesture. Safe to call repeatedly; creates nothing twice.
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    startLapping();
    return true;
  } catch (e) {
    ctx = null;
    return false;
  }
}

function startLapping() {
  try {
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = ctx.createGain();
    gain.gain.value = muted ? 0 : 0.05;
    // Slow swell on the lap volume.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    lfo.start();
    lapNodes = { gain };
  } catch (e) { /* audio is best-effort */ }
}

function blip(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  try {
    const osc = ctx.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (e) { /* audio is best-effort */ }
}

function noiseBurst(dur, filterFreq, vol) {
  if (!ctx || muted) return;
  try {
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch (e) { /* audio is best-effort */ }
}

export function playPlip() { blip(880, 0.12, 'sine', 0.18, 520); }
export function playSplash() { noiseBurst(0.35, 900, 0.3); }
export function playSnap() { noiseBurst(0.12, 3200, 0.5); blip(180, 0.15, 'square', 0.2, 60); }
export function playThump() { blip(90, 0.3, 'sine', 0.5, 45); noiseBurst(0.2, 500, 0.25); }
export function playCoin() { blip(1320, 0.09, 'triangle', 0.15); setTimeout(() => blip(1760, 0.12, 'triangle', 0.12), 70); }
export function playReelClick() { blip(2400, 0.03, 'square', 0.05); }
export function playHook() { blip(520, 0.18, 'triangle', 0.25, 980); }
