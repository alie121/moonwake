// render/sky.js — gradient night sky, stars, and a moon that tracks the phase.
// The moon is the game's clock face: its light and color say which night it is.

export function drawSky(ctx, env, view, time) {
  const { W, skyH } = view;
  const storm = env.storm;
  // Deep indigo to teal dusk gradient; storm nights go darker and greener.
  const g = ctx.createLinearGradient(0, 0, 0, skyH + 60);
  if (storm) {
    g.addColorStop(0, '#0a0f2e');
    g.addColorStop(0.6, '#12233d');
    g.addColorStop(1, '#1d3a4a');
  } else if (env.moonName === 'golden') {
    g.addColorStop(0, '#0b1030');
    g.addColorStop(0.6, '#1a2a52');
    g.addColorStop(1, '#2c4a63');
  } else {
    g.addColorStop(0, '#070b24');
    g.addColorStop(0.6, '#12233f');
    g.addColorStop(1, '#1e3d55');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, skyH + 60);

  // Stars, twinkling slowly.
  for (const s of env.stars) {
    const tw = 0.45 + 0.55 * Math.sin(time * 0.0012 * s.tw + s.ph);
    ctx.globalAlpha = Math.max(0.15, tw) * s.a;
    ctx.fillStyle = '#e8f2ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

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
  // Shadow bite for the phase: lit fraction from the right.
  const lit = env.moonLit;
  if (lit < 0.98) {
    ctx.beginPath();
    const off = (1 - lit) * mr * 1.7;
    ctx.arc(mx - off, my, mr * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1030';
    ctx.fill();
  }
  // Craters.
  ctx.fillStyle = golden ? 'rgba(190, 130, 40, 0.5)' : 'rgba(160, 175, 205, 0.55)';
  ctx.beginPath(); ctx.arc(mx - 14, my - 8, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 12, my + 12, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 16, my - 16, 4, 0, Math.PI * 2); ctx.fill();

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

  // Low cloud wisps drifting over the moon.
  ctx.fillStyle = 'rgba(120, 150, 200, 0.10)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 0.008 * (i + 1) + i * 420) % (W + 320)) - 160;
    ctx.beginPath();
    ctx.ellipse(cx, 44 + i * 34, 150, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
