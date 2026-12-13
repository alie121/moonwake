// render/water.js — parallax water layers, moon reflections, ripples, the
// shadow under the surface and the bobber. The water fills the frame; it has
// to read as water at a glance, even shrunk.

export function drawWater(ctx, env, view, time, fx) {
  const { water } = view;
  const zone = env.zone;
  // Base gradient: zone color on top, deep dark below.
  const g = ctx.createLinearGradient(0, water.y, 0, water.y + water.h);
  g.addColorStop(0, zone.waterTop);
  g.addColorStop(0.55, zone.waterDeep);
  g.addColorStop(1, '#030a14');
  ctx.fillStyle = g;
  ctx.fillRect(water.x, water.y, water.w, water.h);

  // Parallax layer 1: slow long swells, darker.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  drawWaveBand(ctx, water, time * 0.00035, 26, 60, 0.35);
  // Parallax layer 2: faster short chop, lighter.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  drawWaveBand(ctx, water, time * 0.0009, 14, 120, 0.22);

  // Moon glitter: a broken path of light down the water under the moon.
  const gx = view.W - 300;
  for (let i = 0; i < 14; i++) {
    const y = water.y + 26 + i * 32;
    const wob = Math.sin(time * 0.0016 + i * 1.7) * 26;
    const w = 90 - i * 3.5;
    ctx.fillStyle = 'rgba(255, 225, 150, ' + (0.20 - i * 0.011).toFixed(3) + ')';
    ctx.fillRect(gx - w / 2 + wob, y, w, 5);
  }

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
