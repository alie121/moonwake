// tide.js — tide clock, moon phase, zone gating for MOONWAKE.
// The tide and the moon decide what bites: low tide opens the Shallows,
// mid tide the Coral Drop, high tide (and storm) the Deep Channel.

export const MOON_PHASES = [
  { name: 'new', label: 'NEW MOON', lit: 0.06 },
  { name: 'crescent', label: 'CRESCENT', lit: 0.3 },
  { name: 'half', label: 'HALF MOON', lit: 0.52 },
  { name: 'gibbous', label: 'GIBBOUS', lit: 0.78 },
  { name: 'full', label: 'FULL MOON', lit: 1.0 },
  { name: 'golden', label: 'GOLDEN MOON', lit: 1.0 },
];

export const ZONES = [
  { id: 0, name: 'Lantern Shallows', short: 'SHALLOWS', tide: 'low', waterTop: '#1d7a6e', waterDeep: '#062f33', glow: '#ffd27a', key: '1' },
  { id: 1, name: 'Coral Drop', short: 'CORAL DROP', tide: 'mid', waterTop: '#0f6f7d', waterDeep: '#072a3d', glow: '#ff8fa3', key: '2' },
  { id: 2, name: 'Deep Channel', short: 'DEEP CHANNEL', tide: 'high', waterTop: '#14355e', waterDeep: '#050d24', glow: '#9ec5e8', key: '3' },
];

// Tide height 0..100 from the day's progress: one full rise and fall per night.
// dayT: 0 at dusk, 1 at dawn.
export function tideHeight(dayT) {
  return 50 + 50 * Math.sin(dayT * Math.PI * 2 - Math.PI / 2);
}

export function tideBand(height) {
  if (height < 34) return 'low';
  if (height > 66) return 'high';
  return 'mid';
}

export function tideRising(dayT) {
  // derivative of the sine above: cos(dayT*2PI - PI/2) > 0 while rising
  return Math.cos(dayT * Math.PI * 2 - Math.PI / 2) > 0;
}

// Moon phase advances one step per day; day 1 starts on a golden moon so the
// first night already pays the golden-moon prices the cover promises.
export function moonForDay(dayNumber) {
  const idx = (5 + (dayNumber - 1)) % MOON_PHASES.length;
  return MOON_PHASES[idx];
}

// Storms break over the Deep Channel at high tide on some nights.
export function stormTonight(dayNumber, tideBandNow) {
  return tideBandNow === 'high' && dayNumber % 2 === 0;
}

// Mulberry32 — the seeded RNG used by shot mode (and only there, so a staged
// frame renders byte-identical every time).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
