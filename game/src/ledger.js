// ledger.js — every catch is counted: species, weight, price, day total.
// The ledger is the required log of the day's worth; the shop reads it as
// spending power.

export function createLedger() {
  return {
    catches: [], // { speciesId, name, family, weightKg, price, moon, legendary }
    seenIds: [],
    bestCatch: null,
    missedLegendary: false,
    daysFished: 0,
  };
}

export function addCatch(ledger, entry) {
  ledger.catches.push(entry);
  if (!ledger.seenIds.includes(entry.speciesId)) ledger.seenIds.push(entry.speciesId);
  if (!ledger.bestCatch || entry.price > ledger.bestCatch.price) ledger.bestCatch = entry;
  return entry;
}

export function dayTotal(ledger) {
  let total = 0;
  for (const c of ledger.catches) total += c.price;
  return total;
}

export function catchCount(ledger) {
  return ledger.catches.length;
}

export function speciesSeen(ledger) {
  return ledger.seenIds.length;
}

export function formatCoins(n) {
  return String(Math.round(n));
}

export function formatWeight(kg) {
  return kg.toFixed(1) + ' kg';
}
