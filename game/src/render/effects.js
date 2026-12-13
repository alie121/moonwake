// render/effects.js — spray, particles, lantern glow, tension color, and the
// juice layer: trauma-based screen shake (camera only, decaying), hit-stop,
// squash-and-stretch pops and ledger number pops. Juice never moves gameplay.

export function createFx() {
  return {
    particles: [],
    ripples: [],
    trauma: 0, // 0..1 screen shake, decays in real time
    hitStop: 0, // seconds of frozen simulation left
    shakeT: 0,
    pop: null, // { text, x, y, t, dur } ledger number pop
  };
}

export function addTrauma(fx, amount) {
  fx.trauma = Math.min(1, fx.trauma + amount);
}

export function addHitStop(fx, seconds) {
  fx.hitStop = Math.max(fx.hitStop, seconds);
}

// Camera shake offset from decaying trauma: summed sines, never random per frame.
export function shakeOffset(fx, dtReal) {
  if (fx.trauma <= 0) return { x: 0, y: 0 };
  fx.trauma = Math.max(0, fx.trauma - 1.4 * dtReal);
  fx.shakeT += dtReal * 30;
  const s = fx.trauma * fx.trauma;
  return {
    x: 13 * s * Math.sin(fx.shakeT * 1.7),
    y: 9 * s * Math.sin(fx.shakeT * 2.3),
  };
}

export function burstSpray(fx, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const v = speed * (0.4 + Math.random() * 0.8);
    fx.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0.5 + Math.random() * 0.5,
      maxLife: 1,
      size: 2 + Math.random() * 4,
      color: color || '#cfe8ff',
      gravity: 520,
    });
  }
}

export function burstGlow(fx, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 30 + Math.random() * 90;
    fx.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0.4 + Math.random() * 0.4,
      maxLife: 0.8,
      size: 2 + Math.random() * 3,
      color: color || '#ffd27a',
      gravity: 0,
    });
  }
}

export function addRipple(fx, x, y, radius) {
  fx.ripples.push({ x, y, radius: radius || 26, life: 1.1, maxLife: 1.1 });
  if (fx.ripples.length > 24) fx.ripples.shift();
}

export function updateFx(fx, dt) {
  for (const p of fx.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.gravity || 0) * dt;
  }
  fx.particles = fx.particles.filter((p) => p.life > 0);
  for (const r of fx.ripples) r.life -= dt;
  fx.ripples = fx.ripples.filter((r) => r.life > 0);
  if (fx.pop) {
    fx.pop.t += dt;
    if (fx.pop.t > fx.pop.dur) fx.pop = null;
  }
}

export function drawParticles(ctx, fx) {
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Lantern glow cone from the pier lantern over the water.
export function drawLanternGlow(ctx, view, time, flicker) {
  const lx = view.pierL.x + 78;
  const ly = 118;
  const fl = 0.82 + 0.18 * Math.sin(time * 0.011) * Math.sin(time * 0.0047 + 2);
  const g = ctx.createRadialGradient(lx, ly, 8, lx, ly, 260 * fl);
  g.addColorStop(0, 'rgba(255, 205, 110, 0.34)');
  g.addColorStop(0.5, 'rgba(255, 190, 90, 0.10)');
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(lx - 260, ly - 260, 520, 520);
  // The lantern itself, hanging on the pier post.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(lx - 4, ly - 34, 8, 34);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(lx, ly, 11 * fl, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(lx - 13, ly - 16, 26, 5);
  ctx.fillRect(lx - 13, ly + 11, 26, 5);
}

// Draw the wooden piers and the deck strip. UI panels sit on wood, never on water.
export function drawPiers(ctx, view, env) {
  const { pierL, pierR, deck, water } = view;
  // Left pier: the angler's platform.
  drawPlanks(ctx, pierL.x, water.y, pierL.w, water.h, '#6b4a2f', '#54371f');
  // Right pier: the ledger's board.
  drawPlanks(ctx, pierR.x, water.y, pierR.w, water.h, '#5d4028', '#4a3018');
  // Bottom deck strip joining them.
  drawPlanks(ctx, 0, deck.y, view.W, deck.h, '#6b4a2f', '#54371f');
  // Pier edge posts.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(pierL.x + pierL.w - 8, water.y, 8, water.h);
  ctx.fillRect(pierR.x, water.y, 8, water.h);
}

function drawPlanks(ctx, x, y, w, h, light, dark) {
  ctx.fillStyle = light;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  const step = 46;
  for (let yy = y + step; yy < y + h; yy += step) {
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
  }
  for (let xx = x + 40; xx < x + w; xx += 80) {
    ctx.beginPath();
    ctx.moveTo(xx, y);
    ctx.lineTo(xx, y + h);
    ctx.stroke();
  }
}

// The angler on the left pier, rod in hand, rod tip tracking the cast.
export function drawAngler(ctx, view, rodTip, rodAngle) {
  const ax = view.pierL.x + 72;
  const ay = view.water.y + 46;
  // Legs and coat.
  ctx.fillStyle = '#2e2a4a';
  ctx.fillRect(ax - 14, ay + 26, 11, 30);
  ctx.fillRect(ax + 3, ay + 26, 11, 30);
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath();
  ctx.moveTo(ax - 20, ay + 30);
  ctx.lineTo(ax + 20, ay + 30);
  ctx.lineTo(ax + 12, ay - 14);
  ctx.lineTo(ax - 12, ay - 14);
  ctx.closePath();
  ctx.fill();
  // Head + wide-brim hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(ax, ay - 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2a16';
  ctx.beginPath();
  ctx.ellipse(ax, ay - 30, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ax - 9, ay - 42, 18, 12);
  // Rod: from the hands out to the tip.
  const hx = ax + 14;
  const hy = ay - 6;
  ctx.strokeStyle = '#8a6b42';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(rodTip.x, rodTip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(hx + 8, hy + 10, 7, 0, Math.PI * 2);
  ctx.fill();
}
