// render/sky.js — the broad night above MOONWAKE: stars, a phase-true moon,
// low cloud banks, distant headlands and, when the channel turns, storm light.
// The horizon is deliberately low and wide so the lagoon feels like a place,
// not a tank behind the interface.

function moonPath(ctx, x, y, r, lit) {
  const f = Math.max(0.02, Math.min(1, lit));
  ctx.beginPath();
  if (f > 0.985) {
    ctx.arc(x, y, r, 0, Math.PI * 2);
    return;
  }
  // Waxing moon: the right limb is always lit. The terminator is an ellipse
  // whose width collapses to a straight line at half moon, then opens toward
  // the dark limb for gibbous phases.
  ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false);
  const rx = Math.max(0.01, Math.abs(1 - f * 2) * r);
  ctx.ellipse(x, y, rx, r, 0, Math.PI / 2, -Math.PI / 2, f < 0.5);
  ctx.closePath();
}

function drawCloud(ctx, x, y, w, h, body, rim) {
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.5, h * 0.52, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.27, y + h * 0.12, w * 0.3, h * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.28, y + h * 0.1, w * 0.32, h * 0.45, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.02, y - h * 0.22, w * 0.28, h * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.03, y - h * 0.12, w * 0.42, h * 0.5, 0, Math.PI * 1.08, Math.PI * 1.72);
  ctx.stroke();
}

function drawHeadlands(ctx, view, env) {
  const y = view.water.y;
  const storm = env.storm;

  // Far islands first: blue silhouettes softened by distance.
  ctx.fillStyle = storm ? '#10283c' : '#173b52';
  ctx.beginPath();
  ctx.moveTo(238, y + 2);
  ctx.quadraticCurveTo(300, y - 34, 370, y - 25);
  ctx.quadraticCurveTo(430, y - 48, 500, y - 22);
  ctx.quadraticCurveTo(560, y - 30, 618, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(690, y + 2);
  ctx.quadraticCurveTo(760, y - 28, 828, y - 20);
  ctx.quadraticCurveTo(900, y - 38, 972, y - 16);
  ctx.quadraticCurveTo(1020, y - 22, 1062, y + 2);
  ctx.closePath();
  ctx.fill();

  // Near rocks have a harder edge and a few wind-bent trees. They frame the
  // open water without competing with the dock or the fish.
  ctx.fillStyle = storm ? '#071827' : '#0a2436';
  ctx.beginPath();
  ctx.moveTo(318, y + 3);
  ctx.lineTo(356, y - 22);
  ctx.lineTo(398, y - 15);
  ctx.lineTo(438, y - 31);
  ctx.lineTo(492, y - 12);
  ctx.lineTo(540, y + 3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(742, y + 3);
  ctx.lineTo(782, y - 18);
  ctx.lineTo(824, y - 11);
  ctx.lineTo(866, y - 26);
  ctx.lineTo(930, y - 9);
  ctx.lineTo(986, y + 3);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = storm ? '#071827' : '#0a2436';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const [x, h, lean] of [[392, 34, 10], [424, 27, 7], [846, 31, -8], [884, 24, -6]]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.quadraticCurveTo(x + lean * 0.3, y - 12 - h * 0.55, x + lean, y - 12 - h);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (const a of [-0.8, -0.25, 0.35, 0.85]) {
      ctx.beginPath();
      ctx.moveTo(x + lean, y - 12 - h);
      ctx.quadraticCurveTo(
        x + lean + Math.sin(a) * 18,
        y - 18 - h - Math.cos(a) * 5,
        x + lean + Math.sin(a) * 29,
        y - 8 - h + Math.abs(a) * 7,
      );
      ctx.stroke();
    }
    ctx.lineWidth = 4;
  }

  // A tiny keeper's beacon on the far rock: one warm point in the blue.
  const bx = 792;
  const by = y - 18;
  ctx.fillStyle = '#081c2c';
  ctx.fillRect(bx - 6, by - 34, 12, 36);
  ctx.beginPath();
  ctx.moveTo(bx - 10, by - 34);
  ctx.lineTo(bx, by - 45);
  ctx.lineTo(bx + 10, by - 34);
  ctx.closePath();
  ctx.fill();
  const lamp = ctx.createRadialGradient(bx, by - 31, 1, bx, by - 31, 30);
  lamp.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
  lamp.addColorStop(0.28, 'rgba(255, 190, 90, 0.32)');
  lamp.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(bx - 30, by - 61, 60, 60);
  ctx.fillStyle = '#ffe0a0';
  ctx.beginPath();
  ctx.arc(bx, by - 31, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSky(ctx, env, view, time) {
  const { W, water } = view;
  const storm = env.storm;
  const golden = env.moonName === 'golden';

  const g = ctx.createLinearGradient(0, 0, 0, water.y + 8);
  if (storm) {
    g.addColorStop(0, '#050a20');
    g.addColorStop(0.48, '#0b1832');
    g.addColorStop(0.82, '#17334b');
    g.addColorStop(1, '#245064');
  } else if (golden) {
    g.addColorStop(0, '#070b2a');
    g.addColorStop(0.46, '#12204c');
    g.addColorStop(0.8, '#27476a');
    g.addColorStop(1, '#6d6a68');
  } else {
    g.addColorStop(0, '#050822');
    g.addColorStop(0.48, '#0d1d42');
    g.addColorStop(0.82, '#1d4166');
    g.addColorStop(1, '#32647a');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, water.y + 8);

  // Stars stay sparse enough to compress cleanly; storm cloud hides most.
  for (let i = 0; i < env.stars.length; i++) {
    if (i % 3 !== 0 || (storm && i % 9 !== 0)) continue;
    const s = env.stars[i];
    const tw = 0.58 + 0.42 * Math.sin(time * 0.0011 * s.tw + s.ph);
    ctx.globalAlpha = Math.max(0.14, tw * s.a);
    ctx.fillStyle = i % 9 === 0 ? '#ffe2a8' : '#e8f2ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
    if (s.size >= 3 && i % 7 === 0) {
      ctx.globalAlpha *= 0.65;
      ctx.strokeStyle = '#e8f2ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.x - 5, s.y + 1);
      ctx.lineTo(s.x + 8, s.y + 1);
      ctx.moveTo(s.x + 1, s.y - 5);
      ctx.lineTo(s.x + 1, s.y + 8);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // The moon sits clear of the ledger and high enough for its reflection to
  // become part of the composition.
  const mx = 912;
  const my = 150;
  const mr = 57;
  const glow = ctx.createRadialGradient(mx, my, 12, mx, my, 72);
  glow.addColorStop(0, golden ? 'rgba(255, 198, 86, 0.46)' : 'rgba(205, 228, 255, 0.34)');
  glow.addColorStop(0.48, golden ? 'rgba(255, 190, 90, 0.13)' : 'rgba(190, 218, 255, 0.1)');
  glow.addColorStop(1, 'rgba(190, 218, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 72, my - 72, 144, 144);

  // Earthshine disc, then the lit phase clipped over it.
  ctx.fillStyle = 'rgba(112, 140, 180, 0.2)';
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190, 216, 246, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const face = ctx.createRadialGradient(mx - 18, my - 20, 8, mx, my, mr + 8);
  if (golden) {
    face.addColorStop(0, '#fff0bc');
    face.addColorStop(0.55, '#ffd36f');
    face.addColorStop(1, '#d99a35');
  } else {
    face.addColorStop(0, '#ffffff');
    face.addColorStop(0.58, '#dfeaff');
    face.addColorStop(1, '#9db4d2');
  }
  ctx.save();
  moonPath(ctx, mx, my, mr, env.moonLit);
  ctx.clip();
  ctx.fillStyle = face;
  ctx.fillRect(mx - mr - 2, my - mr - 2, mr * 2 + 4, mr * 2 + 4);
  const craters = [[-22, -12, 10], [16, 18, 8], [24, -22, 6], [-4, 28, 5], [4, -34, 4], [-34, 18, 5]];
  for (const [cx, cy, cr] of craters) {
    ctx.fillStyle = golden ? 'rgba(174, 116, 35, 0.34)' : 'rgba(126, 150, 186, 0.34)';
    ctx.beginPath();
    ctx.arc(mx + cx, my + cy, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = golden ? 'rgba(255, 238, 180, 0.5)' : 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(mx + cx, my + cy, cr, -2.5, -0.7);
    ctx.stroke();
  }
  ctx.restore();

  // Cloud banks: calm nights get two silver-edged shelves; storms get a
  // heavier ceiling, but never a noisy texture.
  if (storm) {
    drawCloud(ctx, 190, 82, 430, 72, 'rgba(8, 15, 36, 0.88)', 'rgba(170, 205, 245, 0.2)');
    drawCloud(ctx, 560, 66, 470, 80, 'rgba(6, 12, 31, 0.92)', 'rgba(170, 205, 245, 0.16)');
    drawCloud(ctx, 940, 84, 430, 74, 'rgba(8, 15, 38, 0.86)', 'rgba(190, 220, 255, 0.24)');
    drawCloud(ctx, 690, 128, 360, 48, 'rgba(13, 27, 52, 0.72)', 'rgba(180, 215, 250, 0.18)');
  } else {
    const drift = Math.sin(time * 0.00008) * 14;
    drawCloud(ctx, 430 + drift, 116, 330, 42, 'rgba(35, 58, 96, 0.5)', golden ? 'rgba(255, 214, 140, 0.34)' : 'rgba(205, 230, 255, 0.3)');
    drawCloud(ctx, 735 - drift, 218, 285, 34, 'rgba(28, 52, 88, 0.42)', golden ? 'rgba(255, 214, 140, 0.26)' : 'rgba(205, 230, 255, 0.24)');
    drawCloud(ctx, 150 + drift * 0.5, 226, 240, 30, 'rgba(24, 48, 82, 0.36)', 'rgba(205, 230, 255, 0.18)');
  }

  drawHeadlands(ctx, view, env);

  if (storm) {
    // One readable fork, then restrained rain. The flash value is frozen in
    // shot mode and brief in live play.
    if (env.flash > 0.08) {
      ctx.fillStyle = 'rgba(185, 216, 255, ' + (env.flash * 0.16).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, water.y + 4);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const [width, color] of [[8, 'rgba(150, 200, 255, 0.24)'], [3.5, 'rgba(245, 250, 255, 0.96)']]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(778, 66);
        ctx.lineTo(758, 108);
        ctx.lineTo(780, 112);
        ctx.lineTo(752, 166);
        ctx.lineTo(772, 170);
        ctx.lineTo(748, 218);
        ctx.moveTo(758, 108);
        ctx.lineTo(720, 134);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(190, 224, 255, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      const x = (i * 83 + ((time * 0.11) % 83)) % (W + 80) - 30;
      const y = 66 + ((i * 47 + time * 0.16) % 225);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 8, y + 20);
      ctx.stroke();
    }
  }
}
