// dawn.js — the day summary. A run ends at dawn, and the summary is what
// makes the next night worth fishing.

import { dayTotal, speciesSeen } from './ledger.js';

export function buildDawnSummary(ledger, dayNumber, moonLabel, totalSpecies) {
  const best = ledger.bestCatch;
  return {
    dayNumber,
    moonLabel,
    total: dayTotal(ledger),
    catches: ledger.catches.length,
    speciesSeen: speciesSeen(ledger),
    totalSpecies,
    bestName: best ? best.name : '— none yet —',
    bestWeight: best ? best.weightKg : 0,
    bestPrice: best ? best.price : 0,
    missedLegendary: ledger.missedLegendary,
    lines: [],
  };
}

export function dawnLines(summary) {
  const lines = [];
  lines.push('DAY ' + summary.dayNumber + ' — ' + summary.moonLabel);
  lines.push('Day total: ' + summary.total + ' coins from ' + summary.catches + ' catches');
  lines.push('Species seen: ' + summary.speciesSeen + ' / ' + summary.totalSpecies);
  lines.push('Best catch: ' + summary.bestName + ' (' + summary.bestWeight.toFixed(1) + ' kg, ' + summary.bestPrice + ' coins)');
  if (summary.missedLegendary) lines.push('A legend rose tonight — and got away.');
  else if (summary.catches === 0) lines.push('The lagoon kept its secrets. Tomorrow, then.');
  else lines.push('The ledger is inked. The tide will turn again.');
  return lines;
}
