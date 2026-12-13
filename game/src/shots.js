// shots.js — ?shot=1..4 forces deterministic, plausible game states and
// freezes the clock. Composition lives in the real render path; this file
// only chooses zone, moon, catches, positions and the instant of action.

import { speciesById, priceFor } from './species.js';
import { mulberry32 } from './tide.js';
import { addCatch, dayTotal } from './ledger.js';
import { buyItem } from './shop.js';

export function shotNumber() {
  try {
    const m = /[?&]shot=([1-4])/.exec(window.location.search || '');
    return m ? Number(m[1]) : 0;
  } catch (e) {
    return 0;
  }
}

function seededCatch(ledger, speciesId, weightKg, moonName) {
  const s = speciesById(speciesId);
  addCatch(ledger, {
    speciesId: s.id,
    name: s.name,
    family: s.family,
    weightKg,
    price: priceFor(s, weightKg, moonName),
    moon: moonName,
    legendary: s.legendary,
  });
}

function spray(rng, cx, surfaceY, width, height, n) {
  const particles = [];
  for (let i = 0; i < n; i++) {
    const t = rng();
    const lift = Math.sin(t * Math.PI) * (0.38 + rng() * 0.72);
    particles.push({
      x: cx + (t - 0.5) * width + (rng() - 0.5) * 34,
      y: surfaceY - lift * height + (rng() - 0.5) * 22,
      vx: (t - 0.5) * 330,
      vy: -(50 + rng() * 190),
      size: 2.4 + rng() * 4.6,
      color: rng() < 0.58 ? '#e6f6ff' : '#ffffff',
      alpha: 0.58 + rng() * 0.42,
    });
  }
  return particles;
}

export function setupShot(state, n) {
  const rng = mulberry32(n * 7919 + 13);
  state.shot = n;
  state.frozen = true;
  state.time = 12000 + n * 1000;
  state.gold = 0;
  state.cast = null;
  state.shadow = null;
  state.bite = null;
  state.duel = null;
  state.bobber = null;
  state.hint = null;
  state.dawnStrip = false;
  state.fishScale = 1;

  if (n === 1) {
    // Cover: golden-moon duel, koi leaping diagonally toward the rod.
    state.mode = 'duel';
    state.zone = 0;
    state.dayNumber = 1;
    state.moonName = 'golden';
    state.moonLabel = 'GOLDEN MOON';
    state.moonLit = 1;
    state.tideHeight = 22;
    state.tideBand = 'low';
    state.tideRising = true;
    state.storm = false;
    seededCatch(state.ledger, 'ember-lantern', 0.5, 'golden');
    seededCatch(state.ledger, 'tide-bass', 2.1, 'golden');
    seededCatch(state.ledger, 'silver-moon-carp', 1.6, 'golden');
    state.gold = dayTotal(state.ledger);
    state.duel = {
      fish: speciesById('amber-koi'), stamina: 55, maxStamina: 100,
      tension: 0.7 * 60, tolerance: 60, pull: 0.74, pullPhase: 1.2,
      weightKg: 2.2, snapped: false, landed: false, time: 6.4,
    };
    state.rodTip = { x: 394, y: 140 };
    state.rodHigh = 0.9;
    state.hookPoint = { x: 548, y: 304 };
    state.fishPos = { x: 704, y: 318 };
    state.fishAngle = 0.27;
    state.fishScale = 1.22;
    state.fishBreaking = true;
    state.shotParticles = spray(rng, 704, 308, 360, 112, 30);
    state.shotRipples = [
      { x: 704, y: 316, radius: 168 },
      { x: 704, y: 318, radius: 118 },
      { x: 704, y: 320, radius: 72 },
    ];
    state.ledgerHighlight = true;
  }

  if (n === 2) {
    // Coral Drop: a large sulker has found the glowing lure under the float.
    state.mode = 'fish';
    state.zone = 1;
    state.dayNumber = 1;
    state.moonName = 'half';
    state.moonLabel = 'HALF MOON';
    state.moonLit = 0.5;
    state.tideHeight = 52;
    state.tideBand = 'mid';
    state.tideRising = false;
    state.storm = false;
    seededCatch(state.ledger, 'coral-darter', 0.4, 'half');
    seededCatch(state.ledger, 'reef-dart', 0.6, 'half');
    seededCatch(state.ledger, 'coral-bass', 1.7, 'half');
    state.gold = dayTotal(state.ledger);
    state.shadow = {
      species: speciesById('ghost-carp'),
      x: 592, y: 414, phase: 'circle', phaseT: 1.4,
      circleAngle: 2.4, circleR: 88, speed: 60, wobble: 1.1,
    };
    state.bobber = { x: 796, y: 318, dip: 0.18 };
    state.lurePos = { x: 796, y: 388 };
    state.rodTip = { x: 368, y: 184 };
    state.rodHigh = 0.35;
    state.hint = 'SULKER — feeds on the pause, one slow dip';
    state.hintPos = { x: 690, y: 502 };
    state.shotParticles = [];
    for (let i = 0; i < 18; i++) {
      state.shotParticles.push({
        x: 650 + rng() * 180,
        y: 348 + rng() * 92,
        vx: 0,
        vy: -28 - rng() * 36,
        size: 2 + rng() * 3,
        color: '#cfefff',
        alpha: 0.35 + rng() * 0.45,
      });
    }
    state.shotRipples = [
      { x: 796, y: 330, radius: 92 },
      { x: 796, y: 332, radius: 58 },
      { x: 674, y: 340, radius: 54 },
      { x: 884, y: 344, radius: 38 },
    ];
    state.ledgerHighlight = true;
  }

  if (n === 3) {
    // Tackle stall after a profitable stretch: mixed owned and locked gear.
    state.mode = 'shop';
    state.zone = 0;
    state.dayNumber = 1;
    state.moonName = 'gibbous';
    state.moonLabel = 'GIBBOUS';
    state.moonLit = 0.78;
    state.tideHeight = 40;
    state.tideBand = 'mid';
    state.tideRising = true;
    state.storm = false;
    seededCatch(state.ledger, 'ember-lantern', 0.5, 'gibbous');
    seededCatch(state.ledger, 'tide-bass', 2.1, 'gibbous');
    seededCatch(state.ledger, 'copper-glow', 0.8, 'gibbous');
    seededCatch(state.ledger, 'lowtide-perch', 0.9, 'gibbous');
    state.gold = 148;
    buyItem(state.shop, 'rod', 1, 1000);
    buyItem(state.shop, 'lure', 1, 1000);
    state.rodTip = { x: 368, y: 184 };
    state.rodHigh = 0.35;
    state.shotParticles = [];
    state.shotRipples = [];
    state.ledgerHighlight = false;
  }

  if (n === 4) {
    // Deep Channel storm: Moonwhale lifted clear of the channel at dawn's edge.
    state.mode = 'duel';
    state.zone = 2;
    state.dayNumber = 2;
    state.moonName = 'full';
    state.moonLabel = 'FULL MOON';
    state.moonLit = 1;
    state.tideHeight = 88;
    state.tideBand = 'high';
    state.tideRising = true;
    state.storm = true;
    state.flash = 0.62;
    seededCatch(state.ledger, 'abyss-angler', 2.8, 'full');
    seededCatch(state.ledger, 'storm-ray', 4.4, 'full');
    seededCatch(state.ledger, 'tide-bass', 1.9, 'full');
    state.gold = dayTotal(state.ledger);
    state.duel = {
      fish: speciesById('moonwhale'), stamina: 0, maxStamina: 100,
      tension: 34, tolerance: 100, pull: 0, pullPhase: 0,
      weightKg: 24.6, snapped: false, landed: true, time: 12,
    };
    state.rodTip = { x: 388, y: 146 };
    state.rodHigh = 0.84;
    state.hookPoint = { x: 452, y: 306 };
    state.fishPos = { x: 664, y: 304 };
    state.fishAngle = 0.2;
    state.fishScale = 0.99;
    state.fishBreaking = true;
    state.landedArc = true;
    state.shotParticles = spray(rng, 664, 314, 470, 132, 36);
    state.shotRipples = [
      { x: 664, y: 322, radius: 205 },
      { x: 664, y: 325, radius: 150 },
      { x: 664, y: 328, radius: 96 },
    ];
    state.dawnStrip = true;
    state.ledgerHighlight = true;
  }
}
