// shop.js — 12 gear upgrades sold from the day's earnings. Buying changes
// what the next cast can reach, what line can hold, and what rises to the lure.
// 4 rods + 3 lines + 5 lures = 12 upgrades.

export const RODS = [
  { id: 'reed', name: 'Reed Rod', desc: 'A cut reed. Short casts, honest work.', price: 0, range: 300, power: 1.0, owned: true },
  { id: 'bamboo', name: 'Bamboo Rod', desc: 'Springy bamboo. Casts much farther.', price: 60, range: 430, power: 1.2, owned: false },
  { id: 'moonwood', name: 'Moonwood Rod', desc: 'Pale wood that hums under a full moon.', price: 160, range: 560, power: 1.45, owned: false },
  { id: 'tidecaller', name: 'Tidecaller Rod', desc: 'The old keeper’s rod. Reaches the Deep Channel.', price: 380, range: 720, power: 1.8, owned: false },
];

export const LINES = [
  { id: 'twine', name: 'Twine Line', desc: 'Holds 60 tension. Snaps on a hard run.', price: 0, tolerance: 60, owned: true },
  { id: 'silk', name: 'Braided Silk', desc: 'Holds 80 tension. Forgiving in a duel.', price: 90, tolerance: 80, owned: false },
  { id: 'moonwire', name: 'Moonwire', desc: 'Holds 100 tension. Legendary-proof.', price: 240, tolerance: 100, owned: false },
];

export const LURES = [
  { id: 'firefly', name: 'Firefly Lure', desc: 'Draws Lanternfish and Glow Eels.', price: 0, families: ['Lanternfish', 'Glow Eel'], owned: true },
  { id: 'glowgrub', name: 'Glow Grub', desc: 'Draws Moon Carp and Tide Bass.', price: 45, families: ['Moon Carp', 'Tide Bass'], owned: false },
  { id: 'coral-shrimp', name: 'Coral Shrimp', desc: 'Draws Coral Darters and Tide Bass.', price: 70, families: ['Coral Darter', 'Tide Bass'], owned: false },
  { id: 'deep-jig', name: 'Deep Jig', desc: 'Draws Deep Anglers and Moon Carp.', price: 130, families: ['Deep Angler', 'Moon Carp'], owned: false },
  { id: 'storm-spinner', name: 'Storm Spinner', desc: 'Draws Storm Rays — and legends.', price: 220, families: ['Storm Ray', 'Legendary'], owned: false },
];

export function createShop() {
  // Deep copies so buying in one session never mutates the tables above.
  return {
    rods: RODS.map((r) => ({ ...r })),
    lines: LINES.map((r) => ({ ...r })),
    lures: LURES.map((r) => ({ ...r })),
    rod: 0,
    line: 0,
    lure: 0,
  };
}

export function currentRod(shop) { return shop.rods[shop.rod]; }
export function currentLine(shop) { return shop.lines[shop.line]; }
export function currentLure(shop) { return shop.lures[shop.lure]; }

// Returns 'bought' | 'equipped' | 'too-poor' | 'owned'.
export function buyItem(shop, kind, index, gold) {
  const list = kind === 'rod' ? shop.rods : kind === 'line' ? shop.lines : shop.lures;
  const item = list[index];
  if (!item) return 'none';
  if (item.owned) {
    if (kind === 'rod') shop.rod = index;
    if (kind === 'line') shop.line = index;
    if (kind === 'lure') shop.lure = index;
    return 'equipped';
  }
  if (gold < item.price) return 'too-poor';
  item.owned = true;
  if (kind === 'rod') shop.rod = index;
  if (kind === 'line') shop.line = index;
  if (kind === 'lure') shop.lure = index;
  return 'bought';
}

export function shopItemState(shop, kind, index, gold) {
  const list = kind === 'rod' ? shop.rods : kind === 'line' ? shop.lines : shop.lures;
  const item = list[index];
  const equipped = (kind === 'rod' && shop.rod === index) || (kind === 'line' && shop.line === index) || (kind === 'lure' && shop.lure === index);
  if (equipped) return 'EQUIPPED';
  if (item.owned) return 'OWNED — click to equip';
  if (gold >= item.price) return 'AFFORDABLE';
  return 'NEED ' + (item.price - gold) + ' MORE';
}
