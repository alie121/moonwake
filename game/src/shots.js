// shots.js — ?shot=1..4 forces a deterministic seeded state and freezes the
// exact frame, so any rerender is byte-identical. No modals, no toasts, no
// menus in any shot. Sets window.__shotReady = true once the frozen frame is drawn.

import { speciesById, priceFor } from './species.js';
import { mulberry32 } from './tide.js';
import { addCatch } from './ledger.js';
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

function makeRodTip() {
  return { x: 168, y: 196 };
}

// Fill the game state with a frozen, staged scene. The main loop renders it
// with time frozen, so the frame is identical on every load.
export function setupShot(state, n) {
  const rng = mulberry32(n * 7919 + 13);
  state.shot = n;
  state.frozen = true;
  state.time = 12000 + n * 1000; // fixed clock so twinkles and waves freeze
  state.gold = 0;

  if (n === 1) {
    // Cover: mid-duel in the Lantern Shallows under a golden moon.
    state.mode = 'duel';
    state.zone = 0;
    state.dayNumber = 1;
    state.moonName = 'golden';
    state.moonLabel = 'GOLDEN MOON';
    state.moonLit = 1.0;
    state.tideHeight = 22;
    state.tideBand = 'low';
    state.tideRising = true;
    state.storm = false;
    seededCatch(state.ledger, 'ember-lantern', 0.5, 'golden');
    seededCatch(state.ledger, 'tide-bass', 2.1, 'golden');
    seededCatch(state.ledger, 'silver-moon-carp', 1.6, 'golden');
    state.gold = 156;
    const fish = speciesById('amber-koi');
    state.duel = {
      fish,
      stamina: 55,
      maxStamina: 100,
      tension: 0.68 * 60,
      tolerance: 60,
      pull: 0.7,
      pullPhase: 1.2,
      weightKg: 2.2,
      snapped: false,
      landed: false,
      time: 6.4,
    };
    state.rodTip = makeRodTip();
    state.hookPoint = { x: 700, y: 216 };
    state.fishPos = { x: 700, y: 216 };
    state.fishAngle = -0.35;
    state.fishScale = 1.35;
    state.fishBreaking = true;
    state.bobber = { x: 700, y: 226, dip: 0.4 };
    state.shadow = null;
    state.cast = null;
    // Spray + sheeting water frozen mid-burst, positions from the seeded rng.
    state.shotParticles = [];
    for (let i = 0; i < 34; i++) {
      const a = -Math.PI / 2 + (rng() - 0.5) * 2.4;
      const d = 20 + rng() * 90;
      state.shotParticles.push({
        x: 700 + Math.cos(a) * d,
        y: 216 + Math.sin(a) * d * 0.7,
        size: 2 + rng() * 4,
        color: rng() < 0.5 ? '#cfe8ff' : '#ffffff',
        alpha: 0.5 + rng() * 0.5,
      });
    }
    state.shotRipples = [
      { x: 700, y: 232, radius: 90 },
      { x: 700, y: 232, radius: 58 },
      { x: 700, y: 232, radius: 30 },
    ];
    state.ledgerHighlight = true;
  }

  if (n === 2) {
    // The reading moment: Coral Drop, a sulker's shadow circling the lure.
    state.mode = 'fish';
    state.zone = 1;
    state.dayNumber = 1;
    state.moonName = 'half';
    state.moonLabel = 'HALF MOON';
    state.moonLit = 0.52;
    state.tideHeight = 52;
    state.tideBand = 'mid';
    state.tideRising = false;
    state.storm = false;
    seededCatch(state.ledger, 'coral-darter', 0.4, 'half');
    state.gold = 30;
    const fish = speciesById('ghost-carp');
    state.shadow = {
      species: fish,
      x: 590,
      y: 392,
      phase: 'circle',
      phaseT: 1.4,
      circleAngle: 2.4,
      circleR: 88,
      speed: 60,
      wobble: 1.1,
    };
    state.bobber = { x: 700, y: 372, dip: 0.15 };
    state.lurePos = { x: 700, y: 372 };
    state.rodTip = makeRodTip();
    state.cast = null;
    state.duel = null;
    state.hint = 'SULKER — feeds on the pause, one slow dip';
    state.hintPos = { x: 640, y: 470 };
    state.shotParticles = [];
    state.shotRipples = [
      { x: 700, y: 376, radius: 74 },
      { x: 700, y: 376, radius: 46 },
      { x: 620, y: 400, radius: 40 },
      { x: 760, y: 410, radius: 28 },
    ];
    state.ledgerHighlight = false;
  }

  if (n === 3) {
    // The gear shop on the deck: tiers, prices, owned/affordable states.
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
    // Buy the bamboo rod and the glow grub so the shop shows mixed states.
    buyItem(state.shop, 'rod', 1, 1000);
    buyItem(state.shop, 'lure', 1, 1000);
    state.rodTip = makeRodTip();
    state.duel = null;
    state.shadow = null;
    state.bobber = null;
    state.cast = null;
    state.shotParticles = [];
    state.shotRipples = [];
    state.ledgerHighlight = false;
  }

  if (n === 4) {
    // Storm-tide Deep Channel: a legend lands in a heavy arc.
    state.mode = 'duel';
    state.zone = 2;
    state.dayNumber = 2;
    state.moonName = 'full';
    state.moonLabel = 'FULL MOON';
    state.moonLit = 1.0;
    state.tideHeight = 88;
    state.tideBand = 'high';
    state.tideRising = true;
    state.storm = true;
    state.flash = 0.55;
    seededCatch(state.ledger, 'abyss-angler', 2.8, 'full');
    seededCatch(state.ledger, 'storm-ray', 4.4, 'full');
    seededCatch(state.ledger, 'tide-bass', 1.9, 'full');
    state.gold = 346;
    const fish = speciesById('moonwhale');
    state.duel = {
      fish,
      stamina: 0,
      maxStamina: 100,
      tension: 0.3 * 100,
      tolerance: 100,
      pull: 0,
      pullPhase: 0,
      weightKg: 24.6,
      snapped: false,
      landed: true,
      time: 12.0,
    };
    state.rodTip = makeRodTip();
    state.hookPoint = { x: 640, y: 300 };
    state.fishPos = { x: 640, y: 292 };
    state.fishAngle = -0.5;
    state.fishBreaking = true;
    state.fishScale = 0.85;
    state.bobber = null;
    state.shadow = null;
    state.cast = null;
    state.landedArc = true;
    state.shotParticles = [];
    for (let i = 0; i < 60; i++) {
      const a = -Math.PI / 2 + (rng() - 0.5) * 2.8;
      const d = 30 + rng() * 150;
      state.shotParticles.push({
        x: 640 + Math.cos(a) * d,
        y: 300 + Math.sin(a) * d * 0.6,
        size: 2 + rng() * 5,
        color: rng() < 0.6 ? '#cfe8ff' : '#9ec5e8',
        alpha: 0.5 + rng() * 0.5,
      });
    }
    state.shotRipples = [
      { x: 640, y: 330, radius: 150 },
      { x: 640, y: 330, radius: 100 },
      { x: 640, y: 330, radius: 56 },
    ];
    state.dawnStrip = true;
    state.ledgerHighlight = true;
  }
}
