// render/water.js — a full-bleed lagoon rather than a blue rectangle:
// moon glitter, depth contours, living seabed, distant fish, the readable
// shadow under the surface, ripples, bobber and lure.

function surfaceY(view, x, time, storm) {
  const amp = storm ? 6.5 : 3.2;
  return view.water.y + Math.sin(x * 0.018 + time * 0.0012) * amp
    + Math.sin(x * 0.047 - time * 0.0017) * amp * 0.36;
}

function depthContour(ctx, view, baseY, amp, color, time, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, view.water.y + view.water.h);
  for (let x = 0; x <= view.W; x += 24) {
    const y = baseY + Math.sin(x * 0.008 + phase + time * 0.00012) * amp
      + Math.sin(x * 0.021 + phase * 2) * amp * 0.28;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(view.W, view.water.y + view.water.h);
  ctx.closePath();
  ctx.fill();
}

function distantFish(ctx, x, y, len, dir, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.08, -len * 0.17, len * 0.28, -len * 0.1);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.03, len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.28, len * 0.12, -len * 0.08, len * 0.15);
  ctx.quadraticCurveTo(-len * 0.3, len * 0.08, -len * 0.42, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, 0);
  ctx.lineTo(-len * 0.62, -len * 0.18);
  ctx.lineTo(-len * 0.56, 0);
  ctx.lineTo(-len * 0.62, len * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function rock(ctx, x, y, w, h, color, rim) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y);
  ctx.lineTo(x - w * 0.38, y - h * 0.58);
  ctx.lineTo(x - w * 0.12, y - h);
  ctx.lineTo(x + w * 0.18, y - h * 0.82);
  ctx.lineTo(x + w * 0.42, y - h * 0.42);
  ctx.lineTo(x + w * 0.52, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.38, y - h * 0.58);
  ctx.lineTo(x - w * 0.12, y - h);
  ctx.lineTo(x + w * 0.18, y - h * 0.82);
  ctx.stroke();
}

function kelp(ctx, x, baseY, h, lean, color, leaf) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.bezierCurveTo(x - 18, baseY - h * 0.34, x + 22, baseY - h * 0.68, x + lean, baseY - h);
  ctx.stroke();
  ctx.fillStyle = leaf;
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const px = x + Math.sin(t * 5.2) * 13 + lean * t * t;
    const py = baseY - h * t;
    const side = i % 2 ? 1 : -1;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(side * 0.72);
    ctx.beginPath();
    ctx.ellipse(side * 15, 0, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function coralBranch(ctx, x, y, h, color, spread) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const limbs = [
    [0, -h, 9], [-spread, -h * 0.78, 7], [spread, -h * 0.84, 7],
    [-spread * 0.55, -h * 1.02, 6], [spread * 0.62, -h * 1.08, 6],
  ];
  for (const [dx, dy, w] of limbs) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dx * 0.25, y + dy * 0.55, x + dx, y + dy);
    ctx.stroke();
    ctx.fillStyle = '#ffe3ec';
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSeabed(ctx, env, view, time) {
  const bottom = view.water.y + view.water.h;
  const zone = env.zone.id;
  const top = zone === 1 ? 562 : zone === 2 ? 588 : 576;

  // Sand or stone shelf with a soft, irregular lip.
  ctx.fillStyle = zone === 0 ? '#27545a' : zone === 1 ? '#173f52' : '#0b1d33';
  ctx.beginPath();
  ctx.moveTo(0, bottom);
  for (let x = 0; x <= view.W; x += 32) {
    ctx.lineTo(x, top + Math.sin(x * 0.011 + zone * 2) * 10 + Math.sin(x * 0.037) * 3);
  }
  ctx.lineTo(view.W, bottom);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = zone === 0 ? 'rgba(255, 220, 160, 0.24)' : 'rgba(160, 220, 240, 0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= view.W; x += 32) {
    const y = top + Math.sin(x * 0.011 + zone * 2) * 10 + Math.sin(x * 0.037) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (zone === 0) {
    rock(ctx, 410, 622, 170, 58, '#12343f', 'rgba(150, 225, 215, 0.28)');
    rock(ctx, 930, 626, 210, 66, '#102f3c', 'rgba(150, 225, 215, 0.24)');
    kelp(ctx, 382, 620, 132, 24, '#0d5b4c', '#17806a');
    kelp(ctx, 452, 624, 96, -18, '#0b5046', '#14735f');
    kelp(ctx, 886, 622, 118, -22, '#0d5b4c', '#17806a');
    kelp(ctx, 990, 626, 82, 16, '#0b5046', '#14735f');
    // Pale shells catch the lantern light on the sand.
    ctx.fillStyle = 'rgba(255, 226, 184, 0.72)';
    for (const [x, y, r] of [[540, 606, 8], [650, 618, 6], [760, 604, 7], [1018, 612, 6]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.55, -0.25, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  } else if (zone === 1) {
    rock(ctx, 392, 624, 190, 76, '#102f46', 'rgba(150, 225, 240, 0.26)');
    rock(ctx, 690, 628, 230, 62, '#0d2a40', 'rgba(150, 225, 240, 0.2)');
    rock(ctx, 970, 624, 190, 82, '#102f46', 'rgba(150, 225, 240, 0.24)');
    coralBranch(ctx, 382, 606, 104, '#e85d8a', 48);
    coralBranch(ctx, 468, 618, 78, '#ff8a5c', 38);
    coralBranch(ctx, 902, 610, 112, '#d94f7d', 52);
    coralBranch(ctx, 992, 620, 82, '#2fb7a3', 40);
    kelp(ctx, 540, 624, 126, 22, '#0b5d58', '#15917f');
    kelp(ctx, 820, 626, 104, -20, '#0b5d58', '#15917f');
    // Sea fans: bold translucent silhouettes, not filigree.
    for (const [x, y, w, h, c] of [[610, 612, 76, 92, 'rgba(255, 126, 168, 0.5)'], [760, 618, 62, 76, 'rgba(255, 170, 92, 0.46)']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - w, y - h * 0.45, x - w * 0.62, y - h);
      ctx.quadraticCurveTo(x, y - h * 1.12, x + w * 0.62, y - h);
      ctx.quadraticCurveTo(x + w, y - h * 0.45, x, y);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 230, 238, 0.34)';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + i * w * 0.2, y - h * 0.55, x + i * w * 0.28, y - h * 0.96);
        ctx.stroke();
      }
    }
  } else {
    rock(ctx, 390, 628, 150, 112, '#07182b', 'rgba(150, 205, 245, 0.24)');
    rock(ctx, 610, 630, 210, 72, '#091d31', 'rgba(150, 205, 245, 0.18)');
    rock(ctx, 940, 628, 180, 126, '#07182b', 'rgba(150, 205, 245, 0.22)');
    kelp(ctx, 470, 626, 104, 28, '#073c42', '#0d5c60');
    kelp(ctx, 856, 628, 92, -24, '#073c42', '#0d5c60');
    // Cold anemone lights in the channel floor.
    for (const [x, y, c] of [[520, 604, '#7fe8ff'], [700, 616, '#b7a6ff'], [800, 602, '#7fe8ff'], [1010, 612, '#ffd27a']]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x, y + 12);
        ctx.quadraticCurveTo(x + i * 5, y, x + i * 8, y - 10 - Math.abs(i));
        ctx.stroke();
      }
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y + 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawShadow(ctx, fx, time) {
  const s = fx.shadow;
  const len = Math.max(196, Math.min(462, s.size * 4.8));
  const h = len * 0.27;
  const facing = s.facing || (fx.bobber && fx.bobber.x < s.x ? -1 : 1);
  const sway = Math.sin(time * 0.0016 + s.x * 0.01) * 0.035;

  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(sway * facing);
  ctx.scale(facing, 1);

  // A pale halo of disturbed water makes the dark animal readable even in
  // the small contact-sheet cells.
  ctx.fillStyle = 'rgba(170, 235, 245, 0.1)';
  ctx.beginPath();
  ctx.ellipse(0, 4, len * 0.58, h * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.65);
  body.addColorStop(0, 'rgba(7, 35, 48, 0.88)');
  body.addColorStop(0.55, 'rgba(3, 18, 30, 0.92)');
  body.addColorStop(1, 'rgba(2, 10, 20, 0.96)');
  ctx.fillStyle = body;
  // Forked tail and dorsal fin first, then the long body over their bases.
  ctx.beginPath();
  ctx.moveTo(-len * 0.36, 0);
  ctx.lineTo(-len * 0.58, -h * 0.72);
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * 0.58, h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -h * 0.38);
  ctx.quadraticCurveTo(len * 0.04, -h * 0.86, len * 0.18, -h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, 0);
  ctx.bezierCurveTo(-len * 0.2, -h * 0.58, len * 0.18, -h * 0.62, len * 0.42, -h * 0.18);
  ctx.quadraticCurveTo(len * 0.54, 0, len * 0.42, h * 0.2);
  ctx.bezierCurveTo(len * 0.14, h * 0.58, -len * 0.22, h * 0.52, -len * 0.44, 0);
  ctx.fill();
  // Pectoral fin, gill curve, moonlit back and one visible eye.
  ctx.beginPath();
  ctx.moveTo(len * 0.08, h * 0.22);
  ctx.quadraticCurveTo(len * 0.18, h * 0.78, len * 0.3, h * 0.72);
  ctx.quadraticCurveTo(len * 0.25, h * 0.34, len * 0.2, h * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(170, 235, 245, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-len * 0.34, -h * 0.2);
  ctx.bezierCurveTo(-len * 0.08, -h * 0.56, len * 0.2, -h * 0.56, len * 0.42, -h * 0.18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(170, 235, 245, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(len * 0.18, 0, h * 0.42, -1.05, 1.05);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 248, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(len * 0.38, -h * 0.1, Math.max(3, len * 0.014), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBobber(ctx, view, b, time, storm) {
  const dip = b.dip || 0;
  const y = b.y + dip * 16 + Math.sin(time * 0.0014 + b.x * 0.02) * (storm ? 4 : 2);
  const lureY = Math.min(view.water.y + view.water.h - 58, y + 68 + dip * 16);

  // Leader and glowing lure below the float: this is the point the shadow
  // is reading, so it stays visible at small size.
  ctx.strokeStyle = 'rgba(240, 248, 255, 0.62)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(b.x, y + 10);
  ctx.quadraticCurveTo(b.x + 8, (y + lureY) / 2, b.x, lureY);
  ctx.stroke();
  const glow = ctx.createRadialGradient(b.x, lureY, 1, b.x, lureY, 34);
  glow.addColorStop(0, 'rgba(255, 226, 150, 0.9)');
  glow.addColorStop(0.35, 'rgba(255, 196, 90, 0.34)');
  glow.addColorStop(1, 'rgba(255, 196, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(b.x - 34, lureY - 34, 68, 68);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.ellipse(b.x, lureY, 13, 6, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff0c0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(b.x + 10, lureY + 7, 7, 0.2, Math.PI * 1.25);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(235, 250, 255, 0.62)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(b.x, y + 9, 30 + dip * 14, 7 + dip * 3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(b.x, y);
  ctx.rotate(Math.sin(time * 0.0012 + b.x) * 0.08 + dip * 0.18);
  ctx.fillStyle = '#6b3418';
  ctx.fillRect(-2, -34, 4, 24);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(0, -36, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e23b2e';
  ctx.beginPath();
  ctx.arc(0, 0, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff7e8';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.ellipse(-5, -7, 4, 7, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWater(ctx, env, view, time, fx) {
  const { water } = view;
  const zone = env.zone;
  const bottom = water.y + water.h;

  const g = ctx.createLinearGradient(0, water.y, 0, bottom);
  g.addColorStop(0, zone.waterTop);
  g.addColorStop(0.24, zone.waterTop);
  g.addColorStop(0.58, zone.waterDeep);
  g.addColorStop(1, env.zone.id === 2 ? '#030b1c' : '#041a26');
  ctx.fillStyle = g;
  ctx.fillRect(0, water.y, view.W, water.h);

  // Broad depth shelves replace the old vertical bands and ruler ticks.
  depthContour(ctx, view, water.y + 112, 18, 'rgba(255,255,255,0.045)', time, 1.2);
  depthContour(ctx, view, water.y + 196, 24, 'rgba(0,0,0,0.13)', time, 4.1);
  depthContour(ctx, view, water.y + 272, 18, 'rgba(0,0,0,0.16)', time, 2.4);

  // Distant fish give the lower water a population without stealing focus.
  const school = env.zone.id === 1
    ? [[430, 468, 72, 1], [510, 492, 58, 1], [940, 462, 66, -1], [1010, 492, 52, -1]]
    : env.zone.id === 2
      ? [[450, 492, 86, 1], [560, 526, 64, 1], [950, 500, 92, -1]]
      : [[460, 486, 68, 1], [545, 512, 54, 1], [930, 482, 62, -1], [1005, 514, 48, -1]];
  for (let i = 0; i < school.length; i++) {
    const [x, y, len, dir] = school[i];
    distantFish(ctx, x + Math.sin(time * 0.00035 + i * 2) * 12, y, len, dir,
      env.zone.id === 1 && i < 2 ? 'rgba(255, 150, 180, 0.28)' : 'rgba(4, 28, 42, 0.42)');
  }

  drawSeabed(ctx, env, view, time);

  // Plankton: enough sparkle to feel alive, far too little to become noise.
  for (let i = 0; i < 8; i++) {
    const x = 360 + ((i * 173) % 690) + Math.sin(time * 0.0005 + i) * 5;
    const y = water.y + 42 + ((i * 97) % 250);
    ctx.globalAlpha = 0.14 + (i % 4) * 0.05;
    ctx.fillStyle = i % 6 === 0 ? '#ffd27a' : '#bfefff';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Broken moon reflection under x=912 and a smaller lantern reflection at
  // the dock post. Rounded dashes, wider near the surface.
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = water.y + 18 + i * 17;
    const w = 118 - i * 6 + Math.sin(i * 2.3) * 14;
    const x = 912 + Math.sin(time * 0.0013 + i * 1.8) * (10 + i * 1.4);
    ctx.strokeStyle = env.moonName === 'golden'
      ? 'rgba(255, 214, 130, ' + (0.5 - i * 0.031).toFixed(3) + ')'
      : 'rgba(215, 238, 255, ' + (0.42 - i * 0.026).toFixed(3) + ')';
    ctx.lineWidth = i < 4 ? 5 : 4;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x - w * 0.08, y);
    ctx.moveTo(x + w * 0.12, y + 2);
    ctx.lineTo(x + w / 2, y + 2);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const y = water.y + 24 + i * 20;
    const x = 326 + Math.sin(time * 0.0015 + i * 2.1) * 12;
    ctx.strokeStyle = 'rgba(255, 205, 110, ' + (0.42 - i * 0.04).toFixed(3) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 28 + i * 2, y);
    ctx.lineTo(x + 28 - i * 2, y);
    ctx.stroke();
  }

  if (fx.shadow) drawShadow(ctx, fx, time);

  // Surface skin: a bright broken crest over a darker wave shadow.
  for (const [dy, color, width] of [[7, 'rgba(2, 24, 38, 0.34)', 5], [0, env.storm ? 'rgba(220, 242, 255, 0.78)' : 'rgba(255, 232, 180, 0.72)', 3.5]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let x = 0; x <= view.W; x += 14) {
      const y = surfaceY(view, x, time, env.storm) + dy;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Short crest highlights, especially useful when the frame is shrunk.
  ctx.strokeStyle = 'rgba(240, 252, 255, 0.5)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) {
    const x = 350 + i * 42 + Math.sin(time * 0.0007 + i) * 8;
    const y = surfaceY(view, x, time, env.storm) + 13 + (i % 3) * 7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 4, x + 30, y);
    ctx.stroke();
  }

  for (const r of fx.ripples) {
    const age = 1 - r.life / r.maxLife;
    ctx.strokeStyle = 'rgba(230, 248, 255, ' + (0.72 * (1 - age * 0.55)).toFixed(3) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius * (0.55 + age * 0.75), r.radius * (0.13 + age * 0.16), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (env.storm) {
    ctx.strokeStyle = 'rgba(205, 235, 255, 0.42)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 12; i++) {
      const x = 360 + ((i * 131 + time * 0.05) % 700);
      const y = water.y + 12 + ((i * 53) % 92);
      ctx.beginPath();
      ctx.ellipse(x, y, 9 + (i % 3) * 4, 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (fx.bobber) drawBobber(ctx, view, fx.bobber, time, env.storm);
}
