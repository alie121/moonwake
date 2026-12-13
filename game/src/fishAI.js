// fishAI.js — shadow movement, approach, circling, and the read.
// A fish is first a shadow under the surface. What it does before the bite
// is the tell: how it circles, how long it pauses, how it dips.

import { poolFor } from './species.js';
import { pickFrom } from './tide.js';

// Pick the species that rises to this cast, weighted toward the equipped lure.
export function chooseRisingSpecies(rng, zone, tideBand, moonName, storm, lureFamilies) {
  const pool = poolFor(zone, tideBand, moonName, storm);
  if (pool.length === 0) return null;
  const favored = pool.filter((s) => lureFamilies.includes(s.family));
  const bag = favored.length > 0 ? favored.concat(pool) : pool;
  // Legendary fish are rare: one per night at most, and only sometimes.
  const pick = pickFrom(rng, bag);
  if (pick.legendary && rng() < 0.75) {
    const plain = bag.filter((s) => !s.legendary);
    return plain.length ? pickFrom(rng, plain) : pick;
  }
  return pick;
}

export function createShadow(species, lureX, lureY, rng) {
  const side = rng() < 0.5 ? -1 : 1;
  return {
    species,
    // Shadow starts off to one side and swims in.
    x: lureX + side * (260 + rng() * 160),
    y: lureY + 76 + rng() * 54,
    targetX: lureX,
    targetY: lureY,
    phase: 'approach', // approach -> circle -> bite -> hooked | gone
    phaseT: 0,
    circleAngle: rng() * Math.PI * 2,
    circleR: 70 + rng() * 40,
    speed: 40 + rng() * 40,
    wobble: rng() * Math.PI * 2,
  };
}

// Advance the shadow one step. Returns 'arrived' when it reaches the lure.
export function updateShadow(shadow, dt, lureX, lureY) {
  shadow.phaseT += dt;
  shadow.wobble += dt * 3;
  if (shadow.phase === 'approach') {
    const dx = lureX - shadow.x;
    const dy = lureY + 88 - shadow.y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(d, shadow.speed * dt);
    shadow.x += (dx / d) * step;
    shadow.y += (dy / d) * step + Math.sin(shadow.wobble) * 8 * dt;
    if (d < 24) {
      shadow.phase = 'circle';
      shadow.phaseT = 0;
      return 'arrived';
    }
  } else if (shadow.phase === 'circle') {
    shadow.circleAngle += dt * (shadow.species.behavior === 'darter' ? 2.4 : 1.2);
    shadow.x = lureX + Math.cos(shadow.circleAngle) * shadow.circleR;
    shadow.y = lureY + 88 + Math.sin(shadow.circleAngle) * shadow.circleR * 0.32;
  }
  return 'swimming';
}

// How long a shadow circles before its bite pattern starts, by behavior.
export function circleDuration(species) {
  if (species.behavior === 'sulker') return 2.6;
  if (species.behavior === 'darter') return 1.1;
  if (species.behavior === 'diver') return 1.8;
  return 1.4; // thrasher
}
