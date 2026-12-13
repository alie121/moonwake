// species.js — the 28 species of MOONWAKE: family, shape, colors, weight, price, behavior.
// Every name is invented for this game. No commercial-game names or characters.

export const FAMILIES = [
  'Lanternfish',
  'Glow Eel',
  'Moon Carp',
  'Tide Bass',
  'Coral Darter',
  'Deep Angler',
  'Storm Ray',
  'Legendary',
];

// behavior: darter | sulker | diver | thrasher
// tide: 'low' | 'mid' | 'high' | 'any' — the tide height the species rises on.
// moon: 'any' | 'full' | 'new' | 'golden' — moon phase that raises its price (and, for
// night-only species, the only phase it appears on).
// zones: 0 Lantern Shallows, 1 Coral Drop, 2 Deep Channel.
// shape: torpedo | eel | round | flat | angler | whale
export const SPECIES = [
  // Lanternfish — small, bright, quick. Shallows, low tide.
  { id: 'ember-lantern', name: 'Ember Lanternfish', family: 'Lanternfish', behavior: 'darter', shape: 'torpedo', size: 46, colors: ['#ff9a3c', '#ffd27a', '#7a2e00'], minW: 0.2, maxW: 0.6, base: 12, rate: 18, zones: [0], tide: 'low', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'wisp-lantern', name: 'Wisp Lanternfish', family: 'Lanternfish', behavior: 'sulker', shape: 'torpedo', size: 40, colors: ['#bfe8ff', '#ffffff', '#3a6ea5'], minW: 0.1, maxW: 0.4, base: 16, rate: 24, zones: [0], tide: 'low', moon: 'full', nightOnly: true, stormOnly: false, legendary: false },
  { id: 'copper-glow', name: 'Copper Glowfish', family: 'Lanternfish', behavior: 'darter', shape: 'torpedo', size: 52, colors: ['#e07840', '#ffc46b', '#5c2a10'], minW: 0.3, maxW: 0.9, base: 14, rate: 16, zones: [0, 1], tide: 'any', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'starbelly', name: 'Starbelly Lantern', family: 'Lanternfish', behavior: 'sulker', shape: 'round', size: 56, colors: ['#ffe9a8', '#fff6d8', '#8a6d1f'], minW: 0.4, maxW: 1.1, base: 22, rate: 20, zones: [0], tide: 'low', moon: 'golden', nightOnly: false, stormOnly: false, legendary: false },
  // Glow Eel — long, sinuous, patient.
  { id: 'moonlace-eel', name: 'Moonlace Eel', family: 'Glow Eel', behavior: 'sulker', shape: 'eel', size: 110, colors: ['#c9f2ff', '#7fd4ff', '#1d4e6b'], minW: 0.5, maxW: 1.4, base: 26, rate: 22, zones: [0, 1], tide: 'mid', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'ink-ribbon-eel', name: 'Ink Ribbon Eel', family: 'Glow Eel', behavior: 'diver', shape: 'eel', size: 130, colors: ['#4b3a6b', '#9a7fe0', '#120a24'], minW: 0.6, maxW: 1.8, base: 30, rate: 24, zones: [1], tide: 'mid', moon: 'new', nightOnly: true, stormOnly: false, legendary: false },
  { id: 'stormglass-eel', name: 'Stormglass Eel', family: 'Glow Eel', behavior: 'thrasher', shape: 'eel', size: 120, colors: ['#a8e6ff', '#e8fbff', '#2b6cb0'], minW: 0.5, maxW: 1.6, base: 38, rate: 30, zones: [2], tide: 'high', moon: 'any', nightOnly: false, stormOnly: true, legendary: false },
  // Moon Carp — round, calm, heavy for their size.
  { id: 'silver-moon-carp', name: 'Silver Moon Carp', family: 'Moon Carp', behavior: 'sulker', shape: 'round', size: 78, colors: ['#dfe9f2', '#ffffff', '#5a7a94'], minW: 0.8, maxW: 2.4, base: 28, rate: 18, zones: [0, 1], tide: 'any', moon: 'full', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'amber-koi', name: 'Amber Tide Koi', family: 'Moon Carp', behavior: 'diver', shape: 'round', size: 84, colors: ['#ff8c42', '#ffd166', '#7a3b00'], minW: 1.0, maxW: 2.8, base: 34, rate: 20, zones: [0], tide: 'low', moon: 'golden', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'ghost-carp', name: 'Ghost Carp', family: 'Moon Carp', behavior: 'sulker', shape: 'round', size: 70, colors: ['#eef4ff', '#c3d9ff', '#4a5a7a'], minW: 0.6, maxW: 1.9, base: 40, rate: 26, zones: [1], tide: 'mid', moon: 'new', nightOnly: true, stormOnly: false, legendary: false },
  // Tide Bass — the workhorse fighters of the shallows.
  { id: 'tide-bass', name: 'Tide Bass', family: 'Tide Bass', behavior: 'thrasher', shape: 'torpedo', size: 92, colors: ['#7fb069', '#cfe8a8', '#2e4a22'], minW: 0.9, maxW: 3.0, base: 30, rate: 16, zones: [0, 1], tide: 'any', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'striped-night-bass', name: 'Striped Night Bass', family: 'Tide Bass', behavior: 'diver', shape: 'torpedo', size: 100, colors: ['#5a6b8a', '#aebfe0', '#1c2438'], minW: 1.1, maxW: 3.4, base: 36, rate: 18, zones: [1], tide: 'mid', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'coral-bass', name: 'Coral Bass', family: 'Tide Bass', behavior: 'thrasher', shape: 'torpedo', size: 88, colors: ['#ff7f6b', '#ffb3a0', '#6b1f14'], minW: 0.8, maxW: 2.6, base: 32, rate: 18, zones: [1], tide: 'mid', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'lowtide-perch', name: 'Lowtide Perch', family: 'Tide Bass', behavior: 'darter', shape: 'torpedo', size: 64, colors: ['#d9a441', '#f2d492', '#5c3d00'], minW: 0.4, maxW: 1.2, base: 18, rate: 20, zones: [0], tide: 'low', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  // Coral Darter — small, fast, jewel-bright.
  { id: 'coral-darter', name: 'Coral Darter', family: 'Coral Darter', behavior: 'darter', shape: 'torpedo', size: 44, colors: ['#ff6b9d', '#ffc2d4', '#6b1030'], minW: 0.2, maxW: 0.7, base: 20, rate: 26, zones: [1], tide: 'mid', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'pink-needlefish', name: 'Pink Needlefish', family: 'Coral Darter', behavior: 'darter', shape: 'eel', size: 96, colors: ['#ff9ec7', '#ffd6e8', '#7a2a4d'], minW: 0.3, maxW: 0.9, base: 24, rate: 24, zones: [1], tide: 'mid', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'reef-dart', name: 'Reef Dart', family: 'Coral Darter', behavior: 'thrasher', shape: 'torpedo', size: 50, colors: ['#3ec9a7', '#a8f0dc', '#0b4a38'], minW: 0.2, maxW: 0.8, base: 22, rate: 26, zones: [1], tide: 'any', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'sunspike', name: 'Sunspike', family: 'Coral Darter', behavior: 'diver', shape: 'torpedo', size: 58, colors: ['#ffd23e', '#fff3b0', '#7a5c00'], minW: 0.3, maxW: 1.0, base: 26, rate: 24, zones: [1, 2], tide: 'high', moon: 'full', nightOnly: false, stormOnly: false, legendary: false },
  // Deep Angler — the channel's patient hunters.
  { id: 'abyss-angler', name: 'Abyss Angler', family: 'Deep Angler', behavior: 'diver', shape: 'angler', size: 96, colors: ['#2b2d5c', '#6b7fd7', '#0a0a1e'], minW: 1.2, maxW: 3.6, base: 48, rate: 22, zones: [2], tide: 'high', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  { id: 'hollow-eye-angler', name: 'Hollow-Eye Angler', family: 'Deep Angler', behavior: 'sulker', shape: 'angler', size: 84, colors: ['#3a2b5c', '#9d7fe0', '#120a24'], minW: 1.0, maxW: 3.0, base: 54, rate: 24, zones: [2], tide: 'high', moon: 'new', nightOnly: true, stormOnly: false, legendary: false },
  { id: 'vantablack-gulper', name: 'Vantablack Gulper', family: 'Deep Angler', behavior: 'thrasher', shape: 'angler', size: 110, colors: ['#14141f', '#4a4a6b', '#000000'], minW: 1.5, maxW: 4.2, base: 60, rate: 26, zones: [2], tide: 'high', moon: 'any', nightOnly: false, stormOnly: false, legendary: false },
  // Storm Ray — only when the sky breaks.
  { id: 'storm-ray', name: 'Storm Ray', family: 'Storm Ray', behavior: 'diver', shape: 'flat', size: 150, colors: ['#7fa8d9', '#cfe4ff', '#1d3557'], minW: 2.0, maxW: 6.0, base: 70, rate: 24, zones: [2], tide: 'high', moon: 'any', nightOnly: false, stormOnly: true, legendary: false },
  { id: 'lightning-skate', name: 'Lightning Skate', family: 'Storm Ray', behavior: 'thrasher', shape: 'flat', size: 130, colors: ['#ffe066', '#fff6c9', '#6b5c00'], minW: 1.6, maxW: 5.0, base: 78, rate: 26, zones: [2], tide: 'high', moon: 'any', nightOnly: false, stormOnly: true, legendary: false },
  { id: 'tempest-manta', name: 'Tempest Manta', family: 'Storm Ray', behavior: 'diver', shape: 'flat', size: 180, colors: ['#4a6b8a', '#9ec5e8', '#0a1a2e'], minW: 2.6, maxW: 7.5, base: 88, rate: 26, zones: [2], tide: 'high', moon: 'any', nightOnly: false, stormOnly: true, legendary: false },
  // Legendary — one per night at most, and only when tide and moon agree.
  { id: 'moonwhale', name: 'Moonwhale', family: 'Legendary', behavior: 'diver', shape: 'whale', size: 300, colors: ['#dfe9ff', '#ffffff', '#33415e'], minW: 18.0, maxW: 32.0, base: 400, rate: 30, zones: [2], tide: 'high', moon: 'full', nightOnly: false, stormOnly: false, legendary: true },
  { id: 'tide-king', name: 'Tide King', family: 'Legendary', behavior: 'thrasher', shape: 'whale', size: 260, colors: ['#ffd166', '#fff3b0', '#7a4a00'], minW: 14.0, maxW: 26.0, base: 350, rate: 30, zones: [2], tide: 'high', moon: 'golden', nightOnly: false, stormOnly: false, legendary: true },
  { id: 'drowned-crown', name: 'The Drowned Crown', family: 'Legendary', behavior: 'sulker', shape: 'angler', size: 170, colors: ['#b8f2e6', '#e8fff9', '#0b3d33'], minW: 8.0, maxW: 15.0, base: 320, rate: 32, zones: [1, 2], tide: 'mid', moon: 'new', nightOnly: true, stormOnly: false, legendary: true },
  { id: 'golden-tide-serpent', name: 'Golden Tide Serpent', family: 'Legendary', behavior: 'thrasher', shape: 'eel', size: 260, colors: ['#ffb703', '#ffe8a3', '#5c3d00'], minW: 10.0, maxW: 20.0, base: 380, rate: 32, zones: [2], tide: 'high', moon: 'golden', nightOnly: false, stormOnly: true, legendary: true },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || null;
}

// Moon price multiplier: a species pays more on its favored moon.
export function moonMultiplier(species, moonName) {
  if (species.moon === 'any') return 1;
  if (species.moon === moonName) return 1.5;
  if (species.moon === 'golden' && moonName === 'full') return 1.25;
  if (species.moon === 'full' && moonName === 'golden') return 1.25;
  return 1;
}

export function priceFor(species, weightKg, moonName) {
  const raw = (species.base + weightKg * species.rate) * moonMultiplier(species, moonName);
  return Math.max(1, Math.round(raw));
}

// Pool of species that can rise in a zone right now, given tide band and moon.
export function poolFor(zone, tideBand, moonName, storm) {
  return SPECIES.filter((s) => {
    if (!s.zones.includes(zone)) return false;
    if (s.tide !== 'any' && s.tide !== tideBand) return false;
    if (s.stormOnly && !storm) return false;
    if (s.nightOnly && moonName !== 'new' && moonName !== 'full' && moonName !== 'golden') return false;
    if (s.legendary && moonName !== s.moon) return false;
    return true;
  });
}

export const BEHAVIOR_HINTS = {
  darter: 'DARTER — quick double-nibble, then it commits',
  sulker: 'SULKER — feeds on the pause, one slow dip',
  diver: 'DIVER — sinks deep, then pulls hard',
  thrasher: 'THRASHER — erratic bursts, wait for the long pull',
};
