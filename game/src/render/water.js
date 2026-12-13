// render/water.js — parallax water layers, moon reflections, ripples, the
// shadow under the surface and the bobber. The water fills the frame; it has
// to read as water at a glance, even shrunk.

export function drawWater(ctx, env, view, time, fx) {
  const { water } = view;
  const zone = env.zone;
  // Base gradient: zone color on top, deep dark below, with a cold mid band
  // so the depth reads as layered water, not a flat fill.
  const g = ctx.createLinearGradient(0, water.y, 0, water.y + water.h);
  g.addColorStop(0, zone.waterTop);
  g.addColorStop(0.28, zone.waterTop);
  g.addColorStop(0.55, zone.waterDeep);
  g.addColorStop(0.8, '#061420');
  g.addColorStop(1, '#02070e');
  ctx.fillStyle = g;
  ctx.fillRect(water.x, water.y, water.w, water.h);

  // Dark water under the deck shadow at both pier edges: stepped flat
  // bands (cheap to store) instead of a smooth gradient over the waves.
  const shadeSteps = [[0, 0.30], [40, 0.18], [80, 0.08]];
  for (const [off, a] of shadeSteps) {
    ctx.fillStyle = 'rgba(0, 0, 0, ' + a + ')';
    ctx.fillRect(water.x + off, water.y, 40, water.h);
    ctx.fillRect(water.x + water.w - off - 40, water.y, 40, water.h);
  }

  // Warm lantern reflection: a soft shimmering column under the pier lamp.
  const lanX = view.pierL.x + 78;
  const lanGlow = ctx.createLinearGradient(0, water.y, 0, water.y + 260);
  lanGlow.addColorStop(0, 'rgba(255, 195, 100, 0.16)');
  lanGlow.addColorStop(1, 'rgba(255, 195, 100, 0)');
  ctx.fillStyle = lanGlow;
  ctx.fillRect(lanX - 26, water.y, 52, 260);
  for (let i = 0; i < 8; i++) {
    const y = water.y + 14 + i * 30;
    const wob = Math.sin(time * 0.0013 + i * 2.1) * 12;
    ctx.fillStyle = 'rgba(255, 205, 110, ' + (0.22 - i * 0.02).toFixed(3) + ')';
    ctx.fillRect(lanX - 18 + wob, y, 36 - i * 2, 4);
  }

  // Parallax layer 1: slow long swells, darker.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  drawWaveBand(ctx, water, time * 0.00035, 26, 60, 0.35);
  // Parallax layer 2: faster short chop, lighter.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  drawWaveBand(ctx, water, time * 0.0009, 14, 120, 0.22);

  // Moon glitter: broken shimmering dashes down the water under the moon.
  const gx = view.W - 300;
  for (let i = 0; i < 14; i++) {
    const y = water.y + 26 + i * 32;
    const wob = Math.sin(time * 0.0016 + i * 1.7) * 26;
    const w = 90 - i * 3.5;
    ctx.fillStyle = 'rgba(255, 225, 150, ' + (0.20 - i * 0.011).toFixed(3) + ')';
    ctx.fillRect(gx - w / 2 + wob, y, w, 5);
  }

  // Caustic light flecks drifting under the surface, deterministic in time.
  for (let i = 0; i < 14; i++) {
    const hx = ((i * 197.3) % 1);
    const hy = ((i * 311.7) % 1);
    const fx2 = water.x + 60 + hx * (water.w - 120) + Math.sin(time * 0.0006 + i * 1.3) * 18;
    const fy = water.y + 40 + hy * (water.h - 120) + Math.cos(time * 0.0005 + i * 0.9) * 12;
    const fa = 0.05 + 0.05 * Math.sin(time * 0.0011 + i * 2.4);
    ctx.strokeStyle = 'rgba(180, 230, 255, ' + Math.max(0.02, fa).toFixed(3) + ')';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(fx2, fy, 6 + (i % 4) * 2.5, 0.4 + i, 2.2 + i);
    ctx.stroke();
  }

  // Surface shimmer: a second, fainter broken line just under the top edge.
  ctx.strokeStyle = 'rgba(200, 235, 255, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = water.x; x <= water.x + water.w; x += 22) {
    const y = water.y + 10 + Math.sin(x * 0.03 + time * 0.0016) * 2;
    if (x === water.x) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Surface line: bright where the lantern catches it.
  ctx.strokeStyle = 'rgba(255, 235, 180, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = water.x; x <= water.x + water.w; x += 16) {
    const y = water.y + Math.sin(x * 0.02 + time * 0.0011) * 2.5;
    if (x === water.x) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Ripple rings.
  for (const r of fx.ripples) {
    const age = 1 - r.life / r.maxLife;
    ctx.strokeStyle = 'rgba(220, 240, 255, ' + (0.55 * (1 - age)).toFixed(3) + ')';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius * (0.4 + age), r.radius * (0.16 + age * 0.4), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // The shadow under the surface: dark, elongated, unmistakably a fish.
  if (fx.shadow) {
    const s = fx.shadow;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#020608';
    ctx.beginPath();
    ctx.ellipse(0, 0, s.size * 0.62, s.size * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s.size * 0.55, 0);
    ctx.lineTo(-s.size * 0.85, -s.size * 0.16);
    ctx.lineTo(-s.size * 0.85, s.size * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // Bobber: red-and-white, dipping with the bite.
  if (fx.bobber) {
    const b = fx.bobber;
    const dip = b.dip || 0;
    const by = b.y + dip * 14;
    ctx.save();
    ctx.translate(b.x, by);
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath();
    ctx.arc(0, -6, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f8f4ea';
    ctx.beginPath();
    ctx.arc(0, -6, 9, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#7a2a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(0, -24);
    ctx.stroke();
    ctx.restore();
    // Bobber ripple.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(b.x, by + 2, 16 + dip * 8, 5 + dip * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawWaveBand(ctx, water, phase, amp, period, alpha) {
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(water.x, water.y + water.h);
  for (let x = water.x; x <= water.x + water.w; x += 12) {
    const y = water.y + 120 + Math.sin(x / period + phase * 10) * amp + Math.sin(x / 47 + phase * 23) * amp * 0.5;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(water.x + water.w, water.y + water.h);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}
