// render/sky.js — gradient night sky, stars, and a moon that tracks the phase.
// The moon is the game's clock face: its light and color say which night it is.

export function drawSky(ctx, env, view, time) {
  const { W, skyH } = view;
  const storm = env.storm;
  // Deep indigo to teal dusk gradient, four stops so the sky has depth;
  // storm nights go darker and greener.
  const g = ctx.createLinearGradient(0, 0, 0, skyH + 60);
  if (storm) {
    g.addColorStop(0, '#05081c');
    g.addColorStop(0.35, '#0a0f2e');
    g.addColorStop(0.7, '#12233d');
    g.addColorStop(1, '#1d3a4a');
  } else if (env.moonName === 'golden') {
    g.addColorStop(0, '#070b26');
    g.addColorStop(0.35, '#0b1030');
    g.addColorStop(0.7, '#1a2a52');
    g.addColorStop(1, '#2c4a63');
  } else {
    g.addColorStop(0, '#04071a');
    g.addColorStop(0.35, '#070b24');
    g.addColorStop(0.7, '#12233f');
    g.addColorStop(1, '#1e3d55');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, skyH + 60);

  // Stars of varied size and brightness; the brightest few get a cross sparkle.
  for (const s of env.stars) {
    const tw = 0.45 + 0.55 * Math.sin(time * 0.0012 * s.tw + s.ph);
    const a = Math.max(0.15, tw) * s.a;
    ctx.globalAlpha = a;
    ctx.fillStyle = '#e8f2ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
    if (s.size >= 3 && a > 0.7) {
      ctx.globalAlpha = a * 0.6;
      ctx.strokeStyle = '#e8f2ff';
      ctx.lineWidth = 1;
      const cx = s.x + s.size / 2;
      const cy = s.y + s.size / 2;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx + 5, cy);
      ctx.moveTo(cx, cy - 5);
      ctx.lineTo(cx, cy + 5);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // Storm clouds: heavy dark masses low in the sky, edges lit by lightning.
  if (storm) {
    for (let i = 0; i < 4; i++) {
      const cx = 120 + i * 300;
      const cy = 30 + (i % 2) * 26;
      ctx.fillStyle = 'rgba(8, 12, 30, 0.75)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 190, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190, 215, 255, ' + (0.10 + env.flash * 0.35).toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 22, 180, 10, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Moon: position and lit fraction follow the phase; golden moon glows amber.
  const mx = W - 300;
  const my = 74;
  const mr = 44;
  const golden = env.moonName === 'golden';
  const glow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.2);
  glow.addColorStop(0, golden ? 'rgba(255, 200, 90, 0.5)' : 'rgba(220, 235, 255, 0.35)');
  glow.addColorStop(1, 'rgba(220, 235, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);

  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fillStyle = golden ? '#ffd98a' : '#f2f6ff';
  ctx.fill();
  // Limb darkening: the disc's edge falls off, so it reads as a sphere.
  const limb = ctx.createRadialGradient(mx, my, mr * 0.55, mx, my, mr);
  limb.addColorStop(0, 'rgba(0, 0, 0, 0)');
  limb.addColorStop(1, golden ? 'rgba(150, 95, 20, 0.35)' : 'rgba(90, 110, 150, 0.3)');
  ctx.fillStyle = limb;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  // Shadow bite for the phase: lit fraction from the right.
  const lit = env.moonLit;
  if (lit < 0.98) {
    ctx.beginPath();
    const off = (1 - lit) * mr * 1.7;
    ctx.arc(mx - off, my, mr * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1030';
    ctx.fill();
  }
  // Craters: dark floors with a lit rim on the moonlit side.
  const craters = [[-14, -8, 7], [12, 12, 5], [16, -16, 4], [-4, 18, 3.5], [2, -22, 3]];
  for (const [cx, cy, cr] of craters) {
    ctx.fillStyle = golden ? 'rgba(190, 130, 40, 0.5)' : 'rgba(160, 175, 205, 0.55)';
    ctx.beginPath();
    ctx.arc(mx + cx, my + cy, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = golden ? 'rgba(255, 230, 160, 0.5)' : 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(mx + cx, my + cy, cr, -2.4, -0.6);
    ctx.stroke();
  }

  // Storm lightning: a brief wash across the sky, no more than the flash timer says.
  if (storm && env.flash > 0) {
    ctx.fillStyle = 'rgba(190, 215, 255, ' + (env.flash * 0.28).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, skyH + 60);
    // A forked bolt, drawn jagged from a fixed seed point.
    ctx.strokeStyle = 'rgba(240, 248, 255, ' + (env.flash * 0.9).toFixed(3) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    let bx = 880;
    let by = 0;
    ctx.moveTo(bx, by);
    const segs = [[-14, 26], [18, 24], [-10, 30], [14, 26], [-6, 24]];
    for (const [dx, dy] of segs) { bx += dx; by += dy; ctx.lineTo(bx, by); }
    ctx.stroke();
  }

  // Low cloud wisps drifting over the moon, silver on the moonlit edge.
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 0.008 * (i + 1) + i * 420) % (W + 320)) - 160;
    const cy = 44 + i * 34;
    ctx.fillStyle = 'rgba(120, 150, 200, 0.12)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120, 150, 200, 0.08)';
    ctx.beginPath();
    ctx.ellipse(cx - 40, cy + 8, 90, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Moonlit top edge.
    ctx.strokeStyle = golden ? 'rgba(255, 215, 130, 0.35)' : 'rgba(220, 235, 255, 0.3)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 148, 12, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
}
