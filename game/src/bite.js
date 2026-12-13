// bite.js — bite telegraphs: nibble dips, the deep dip, the hook window.
// Every behavior telegraphs differently. Hook inside the deep dip and the
// fish is yours; hook on a nibble and it spooks; hook late and it is gone.

export function bitePattern(behavior) {
  // Each event: { at (seconds after the pattern starts), depth 0..1 }.
  // The last event is the deep dip — the hook window opens on it.
  if (behavior === 'darter') {
    return {
      events: [
        { at: 0.3, depth: 0.35 },
        { at: 0.7, depth: 0.4 },
        { at: 1.15, depth: 1.0 },
      ],
      window: 0.55,
    };
  }
  if (behavior === 'sulker') {
    return {
      events: [
        { at: 1.6, depth: 0.3 },
        { at: 2.4, depth: 1.0 },
      ],
      window: 0.8,
    };
  }
  if (behavior === 'diver') {
    return {
      events: [
        { at: 0.5, depth: 0.5 },
        { at: 1.2, depth: 0.6 },
        { at: 1.9, depth: 1.0 },
      ],
      window: 0.65,
    };
  }
  // thrasher
  return {
    events: [
      { at: 0.25, depth: 0.45 },
      { at: 0.55, depth: 0.5 },
      { at: 0.85, depth: 0.4 },
      { at: 1.25, depth: 1.0 },
    ],
    window: 0.45,
  };
}

export function createBite(behavior) {
  const pattern = bitePattern(behavior);
  return {
    pattern,
    t: 0,
    // Index of the next event to fire.
    nextEvent: 0,
    windowStart: -1,
    windowEnd: -1,
    resolved: false,
  };
}

// Advance the bite clock. Returns 'dip' (a nibble fired, with its depth),
// 'window' (the hook window just opened), 'missed' (window expired), or null.
export function updateBite(bite, dt) {
  bite.t += dt;
  const ev = bite.pattern.events[bite.nextEvent];
  if (ev && bite.t >= ev.at) {
    bite.nextEvent += 1;
    const isLast = bite.nextEvent >= bite.pattern.events.length;
    if (isLast) {
      bite.windowStart = bite.t;
      bite.windowEnd = bite.t + bite.pattern.window;
      return { kind: 'window', depth: ev.depth };
    }
    return { kind: 'dip', depth: ev.depth };
  }
  if (bite.windowStart >= 0 && bite.t > bite.windowEnd && !bite.resolved) {
    bite.resolved = true;
    return { kind: 'missed' };
  }
  return null;
}

// Bobber dip depth right now (0 = calm, 1 = fully under).
export function biteDipDepth(bite) {
  if (bite.windowStart >= 0 && bite.t <= bite.windowEnd) return 1.0;
  // Decay from the last fired nibble.
  const fired = bite.pattern.events.slice(0, bite.nextEvent);
  const last = fired[fired.length - 1];
  if (!last) return 0;
  const since = bite.t - last.at;
  if (since > 0.45) return 0;
  return last.depth * (1 - since / 0.45);
}

// Judge a hook attempt. Returns 'hooked' | 'too-early' | 'too-late'.
export function judgeHook(bite) {
  if (bite.resolved) return 'too-late';
  if (bite.windowStart >= 0 && bite.t <= bite.windowEnd) return 'hooked';
  return 'too-early';
}
