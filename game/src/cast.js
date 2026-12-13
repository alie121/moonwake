// cast.js — rod power, cast arc, lure landing.
// A cast is an arc from the rod tip to the water. Rod power sets how far the
// lure can fly; the player aims with the mouse.

export function castRange(rod) {
  return rod.range;
}

// Where the lure lands for a click at (mx, my), clamped to the rod's range
// and to the water. Returns { x, y, valid }.
export function castTarget(rodTip, mx, my, rod, water) {
  const dx = mx - rodTip.x;
  const dy = my - rodTip.y;
  const dist = Math.hypot(dx, dy) || 1;
  const max = castRange(rod);
  const clamped = Math.min(dist, max);
  let x = rodTip.x + (dx / dist) * clamped;
  let y = rodTip.y + (dy / dist) * clamped;
  // The float belongs on the lagoon surface, beyond the dock and clear of
  // the ledger board; depth is read from the shadow and lure below it.
  x = Math.max(water.castX || water.x + 30, Math.min(water.castRight || water.x + water.w - 30, x));
  y = Math.max(water.y + 12, Math.min(water.y + 74, y));
  return { x, y, valid: clamped >= 60 };
}

export function createCast(from, to) {
  return {
    from: { x: from.x, y: from.y },
    to: { x: to.x, y: to.y },
    t: 0,
    duration: 0.55,
    done: false,
  };
}

// Point on the cast arc at time t (0..1): a parabola peaking above the line.
export function castPoint(cast, t) {
  const x = cast.from.x + (cast.to.x - cast.from.x) * t;
  const y = cast.from.y + (cast.to.y - cast.from.y) * t - Math.sin(t * Math.PI) * 130;
  return { x, y };
}

export function updateCast(cast, dt) {
  cast.t += dt / cast.duration;
  if (cast.t >= 1) {
    cast.t = 1;
    cast.done = true;
  }
  return cast.done;
}
