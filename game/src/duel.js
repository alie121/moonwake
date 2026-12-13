// duel.js — the line-tension duel. Stamina, tension, rod angle, snap.
// The rule is read, not mash: reel while the fish rests and the line holds,
// ease off while it runs, and keep the rod low when it surges.

export function createDuel(fish, lineTolerance, weightKg) {
  return {
    fish,
    // Bigger fish tire slower and pull harder.
    stamina: 100,
    maxStamina: 100,
    tension: 18,
    tolerance: lineTolerance,
    pull: 0, // current pull strength 0..1, set by the pattern each frame
    pullPhase: 0,
    weightKg,
    snapped: false,
    landed: false,
    time: 0,
  };
}

// Pull pattern per behavior: 0..1, spiky for thrashers, long and deep for divers.
export function pullStrength(behavior, t, weightKg) {
  const w = Math.min(1.4, 0.7 + weightKg / 8);
  if (behavior === 'thrasher') {
    const burst = Math.max(0, Math.sin(t * 5.1)) * Math.max(0, Math.sin(t * 2.3 + 1.7));
    return Math.min(1, burst * 1.1 * w);
  }
  if (behavior === 'diver') {
    return Math.min(1, (0.55 + 0.45 * Math.sin(t * 1.4)) * w);
  }
  if (behavior === 'sulker') {
    return Math.min(1, (0.3 + 0.5 * Math.max(0, Math.sin(t * 0.9 + 2))) * w);
  }
  // darter: quick jabs
  return Math.min(1, Math.max(0, Math.sin(t * 3.7)) * 0.8 * w);
}

// One duel step. opts: { reeling, rodHigh (0 low .. 1 high), dt }.
// Returns 'fighting' | 'snapped' | 'landed'.
export function updateDuel(duel, opts) {
  const dt = opts.dt;
  duel.time += dt;
  duel.pullPhase += dt;
  duel.pull = pullStrength(duel.fish.behavior, duel.pullPhase, duel.weightKg);

  // Rod angle sets pressure: a high rod levers the fish but loads the line.
  const pressure = 0.45 + opts.rodHigh * 0.75;
  // Reeling against a run loads the line fast; reeling on slack tires the fish.
  const load = duel.pull * pressure * 26 + (opts.reeling ? (duel.pull > 0.55 ? 22 : 9) : 0);
  const ease = opts.reeling ? 6 : 26;
  duel.tension += (load - ease) * dt;
  if (duel.tension < 4) duel.tension = 4;

  // Tiring: reeling while tension is in the safe band drains stamina.
  if (opts.reeling && duel.tension < duel.tolerance * 0.8) {
    const drain = (duel.pull > 0.55 ? 4 : 13) * pressure;
    duel.stamina -= drain * dt;
  } else if (!opts.reeling && duel.pull < 0.3) {
    // Slack line lets the fish catch its breath, slowly.
    duel.stamina = Math.min(duel.maxStamina, duel.stamina + 2.5 * dt);
  }

  if (duel.tension >= duel.tolerance) {
    duel.snapped = true;
    return 'snapped';
  }
  if (duel.stamina <= 0) {
    duel.stamina = 0;
    duel.landed = true;
    return 'landed';
  }
  return 'fighting';
}

// Tension as a 0..1 fraction of the line's tolerance (for the gauge).
export function tensionFraction(duel) {
  return Math.max(0, Math.min(1, duel.tension / duel.tolerance));
}

// Gauge color: white -> amber -> red as the line loads.
export function tensionColor(duel) {
  const f = tensionFraction(duel);
  if (f < 0.55) return '#f4f1e6';
  if (f < 0.8) return '#ffb703';
  return '#ff3b30';
}
