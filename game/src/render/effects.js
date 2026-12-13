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
  // Warm radial glow, plus a pool of light on the deck planks below.
  const g = ctx.createRadialGradient(lx, ly, 8, lx, ly, 260 * fl);
  g.addColorStop(0, 'rgba(255, 205, 110, 0.34)');
  g.addColorStop(0.5, 'rgba(255, 190, 90, 0.10)');
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(lx - 260, ly - 260, 520, 520);
  const pool = ctx.createRadialGradient(lx, ly + 120, 6, lx, ly + 120, 110 * fl);
  pool.addColorStop(0, 'rgba(255, 195, 100, 0.22)');
  pool.addColorStop(1, 'rgba(255, 195, 100, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(lx - 110, ly, 220, 240);
  // The lantern itself, hanging on the pier post: cage, glass, flame.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(lx - 4, ly - 34, 8, 34);
  const glass = ctx.createRadialGradient(lx, ly, 1, lx, ly, 13 * fl);
  glass.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
  glass.addColorStop(0.6, 'rgba(255, 205, 110, 0.75)');
  glass.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(lx, ly, 13 * fl, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(lx, ly + 1, 4.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(lx, ly + 2, 2.2, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(lx - 13, ly - 16, 26, 5);
  ctx.fillRect(lx - 13, ly + 11, 26, 5);
  // Cage bars over the glass.
  ctx.strokeStyle = 'rgba(58, 42, 24, 0.9)';
  ctx.lineWidth = 1.5;
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.moveTo(lx + dx, ly - 14);
    ctx.lineTo(lx + dx, ly + 12);
    ctx.stroke();
  }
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
  // Wood grain: long wavy streaks, deterministic per plank row.
  ctx.lineWidth = 1.2;
  for (let row = 0, yy = y + 8; yy < y + h; yy += 46, row++) {
    for (let gline = 0; gline < 2; gline++) {
      const gy = yy + 12 + gline * 16;
      const ph = row * 1.7 + gline * 2.3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.beginPath();
      for (let xx = x; xx <= x + w; xx += 36) {
        const wy = gy + Math.sin(xx * 0.02 + ph) * 2;
        if (xx === x) ctx.moveTo(xx, wy);
        else ctx.lineTo(xx, wy);
      }
      ctx.stroke();
    }
    // One knot per few planks.
    if (row % 2 === 0 && w > 90) {
      const kx = x + 30 + ((row * 67) % Math.max(60, w - 60));
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(kx, yy + 22, 6, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(kx, yy + 22, 2.5, 1.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Plank gaps and joints.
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
  // Wet sheen: moonlight catches the damp boards near the water.
  const wet = ctx.createLinearGradient(0, y, 0, y + 90);
  wet.addColorStop(0, 'rgba(190, 220, 240, 0.14)');
  wet.addColorStop(1, 'rgba(190, 220, 240, 0)');
  ctx.fillStyle = wet;
  ctx.fillRect(x, y, w, Math.min(90, h));
  // Nail heads at the joints.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  for (let xx = x + 40; xx < x + w; xx += 80) {
    for (let yy = y + step; yy < y + h; yy += step) {
      ctx.beginPath();
      ctx.arc(xx - 5, yy - 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// The angler on the left pier, rod in hand, rod tip tracking the cast.
// A real person at this scale: head ~1/7 of height, wide-brim hat shading
// the face, long coat with folds and a belt, boots, both hands on the rod,
// and a small lantern at the hip warming the coat.
export function drawAngler(ctx, view, rodTip, rodAngle) {
  const ax = view.pierL.x + 72;
  const ay = view.water.y + 46;
  const bend = 0.25 + (rodAngle || 0) * 0.75; // rod flexes under load
  // Warm pool of hip-lantern light on the coat and legs.
  const hipGlow = ctx.createRadialGradient(ax + 16, ay + 14, 4, ax + 16, ay + 14, 52);
  hipGlow.addColorStop(0, 'rgba(255, 190, 90, 0.20)');
  hipGlow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = hipGlow;
  ctx.fillRect(ax - 40, ay - 40, 110, 110);
  // Boots.
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.ellipse(ax - 9, ay + 56, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(ax + 9, ay + 56, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: dark trousers, one slightly forward.
  ctx.fillStyle = '#232030';
  ctx.fillRect(ax - 13, ay + 26, 11, 30);
  ctx.fillRect(ax + 3, ay + 26, 11, 30);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(ax + 3, ay + 26, 3, 30);
  // Long coat: shaded body with folds, open at the front, belted waist.
  const coat = ctx.createLinearGradient(ax - 20, 0, ax + 20, 0);
  coat.addColorStop(0, '#4a3419');
  coat.addColorStop(0.5, '#7a5a34');
  coat.addColorStop(1, '#3d2a14');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(ax - 20, ay + 30);
  ctx.lineTo(ax + 20, ay + 30);
  ctx.lineTo(ax + 13, ay - 14);
  ctx.lineTo(ax - 13, ay - 14);
  ctx.closePath();
  ctx.fill();
  // Coat folds: soft vertical shading.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (const fx of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(ax + fx, ay - 12);
    ctx.quadraticCurveTo(ax + fx + 2, ay + 10, ax + fx - 1, ay + 28);
    ctx.stroke();
  }
  // Belt + buckle.
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(ax - 14, ay + 8, 28, 6);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(ax - 3, ay + 8, 6, 6);
  // Hip lantern, hanging from the belt, warm and small.
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(ax + 15, ay + 6, 3, 8);
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.arc(ax + 16, ay + 18, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(ax + 10, ay + 12, 12, 2);
  ctx.fillRect(ax + 10, ay + 22, 12, 2);
  // Head: skin with a shaded side, hat brim shadow over the face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(ax, ay - 22, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.arc(ax + 4, ay - 22, 9, -1.2, 1.2);
  ctx.fill();
  // Beard shadow and cheek.
  ctx.fillStyle = 'rgba(90, 60, 30, 0.5)';
  ctx.beginPath();
  ctx.ellipse(ax + 1, ay - 15, 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wide-brim hat: crown, brim, and the shadow it throws on the face.
  ctx.fillStyle = '#3d2a16';
  ctx.beginPath();
  ctx.ellipse(ax, ay - 29, 21, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(ax - 9, ay - 43, 18, 14);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(ax - 9, ay - 33, 18, 2.5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(ax, ay - 26, 12, 3, 0, 0, Math.PI);
  ctx.fill();
  // Arms: near arm reaching to the grip, far hand at the reel.
  const hx = ax + 14;
  const hy = ay - 6;
  ctx.strokeStyle = '#6b4e2c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + 10, ay - 10);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.strokeStyle = '#5a3d20';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(ax - 6, ay - 10);
  ctx.quadraticCurveTo(ax + 2, ay + 2, hx + 2, hy + 8);
  ctx.stroke();
  // Hands on the grip and reel.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hx + 2, hy + 8, 4, 0, Math.PI * 2);
  ctx.fill();
  // Rod: tapered, bent under load, with line guides and a reel spool.
  const mx = (hx + rodTip.x) / 2;
  const my = (hy + rodTip.y) / 2 - 10 - bend * 14;
  ctx.strokeStyle = '#6e4f2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.quadraticCurveTo(mx, my, rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.strokeStyle = '#a8824f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.quadraticCurveTo(mx, my, rodTip.x, rodTip.y);
  ctx.stroke();
  // Guides: small rings along the rod.
  ctx.strokeStyle = '#d8c090';
  ctx.lineWidth = 1.6;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    const qx = (1 - t) * (1 - t) * hx + 2 * (1 - t) * t * mx + t * t * rodTip.x;
    const qy = (1 - t) * (1 - t) * hy + 2 * (1 - t) * t * my + t * t * rodTip.y;
    ctx.beginPath();
    ctx.arc(qx, qy, 3.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Reel: body, spool, crank handle.
  ctx.fillStyle = '#8a6b42';
  ctx.beginPath();
  ctx.arc(hx + 8, hy + 10, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8c090';
  ctx.beginPath();
  ctx.arc(hx + 8, hy + 10, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3419';
  ctx.beginPath();
  ctx.arc(hx + 8, hy + 10, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx + 13, hy + 14);
  ctx.lineTo(hx + 18, hy + 18);
  ctx.stroke();
}
