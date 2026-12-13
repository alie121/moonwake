// render/effects.js — juice, dock, lantern and the angler. Trauma shake and
// hit-stop stay purely visual; the foreground figure and horizontal pier give
// every state a human scale against the lagoon.

export function createFx() {
  return { particles: [], ripples: [], trauma: 0, hitStop: 0, shakeT: 0, pop: null };
}

export function addTrauma(fx, amount) {
  fx.trauma = Math.min(1, fx.trauma + amount);
}

export function addHitStop(fx, seconds) {
  fx.hitStop = Math.max(fx.hitStop, seconds);
}

export function shakeOffset(fx, dtReal) {
  if (fx.trauma <= 0) return { x: 0, y: 0 };
  fx.trauma = Math.max(0, fx.trauma - 1.4 * dtReal);
  fx.shakeT += dtReal * 30;
  const s = fx.trauma * fx.trauma;
  return { x: 13 * s * Math.sin(fx.shakeT * 1.7), y: 9 * s * Math.sin(fx.shakeT * 2.3) };
}

export function burstSpray(fx, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.25;
    const v = speed * (0.38 + Math.random() * 0.82);
    fx.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.5 + Math.random() * 0.5, maxLife: 1,
      size: 2 + Math.random() * 4, color: color || '#cfe8ff', gravity: 540,
    });
  }
}

export function burstGlow(fx, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 30 + Math.random() * 90;
    fx.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.4 + Math.random() * 0.4, maxLife: 0.8,
      size: 2 + Math.random() * 3, color: color || '#ffd27a', gravity: 0,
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
  ctx.lineCap = 'round';
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1.6, p.size * 0.62);
    ctx.beginPath();
    ctx.moveTo(p.x - (p.vx || 0) * 0.035, p.y - (p.vy || 0) * 0.035);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawLanternGlow(ctx, view, time) {
  const x = 338;
  const y = 262;
  const fl = 0.9 + Math.sin(time * 0.009) * Math.sin(time * 0.0043 + 2) * 0.1;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 60 * fl);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.42)');
  glow.addColorStop(0.42, 'rgba(255, 192, 92, 0.14)');
  glow.addColorStop(1, 'rgba(255, 192, 92, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 210, y - 210, 420, 420);

  // Hanging cage lantern at the end of the dock.
  ctx.strokeStyle = '#2b1b0f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 232);
  ctx.lineTo(x, 244);
  ctx.stroke();
  ctx.fillStyle = '#2b1b0f';
  ctx.beginPath();
  ctx.moveTo(x - 18, 250);
  ctx.lineTo(x, 240);
  ctx.lineTo(x + 18, 250);
  ctx.closePath();
  ctx.fill();
  const glass = ctx.createRadialGradient(x, y, 1, x, y, 20 * fl);
  glass.addColorStop(0, '#fff6cf');
  glass.addColorStop(0.45, '#ffd27a');
  glass.addColorStop(1, 'rgba(255, 166, 54, 0.25)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 14, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffbe2';
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 27, 15, 0.92)';
  ctx.lineWidth = 2.5;
  for (const dx of [-13, -5, 5, 13]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, 248);
    ctx.quadraticCurveTo(x + dx * 1.12, y + 2, x + dx, 282);
    ctx.stroke();
  }
  ctx.fillStyle = '#2b1b0f';
  ctx.fillRect(x - 17, 280, 34, 6);
}

function woodStrip(ctx, x, y, w, h, base, seam) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  for (let xx = x + 104; xx < x + w; xx += 104) {
    ctx.beginPath();
    ctx.moveTo(xx, y);
    ctx.lineTo(xx, y + h);
    ctx.stroke();
  }

}

export function drawPiers(ctx, view) {
  const deckY = view.dock.y;

  // Control deck first: a dark foreground band, clearly separate from water.
  woodStrip(ctx, 0, view.deck.y, view.W, view.deck.h, '#172238', 'rgba(0,0,0,0.34)');
  ctx.fillStyle = '#c9964f';
  ctx.fillRect(0, view.deck.y, view.W, 3);

  // Piles and braces disappear into the lagoon. Their reflections are simple
  // dark columns, enough to anchor the dock without visual noise.
  for (const x of [42, 148, 254, 338]) {
    ctx.fillStyle = 'rgba(2, 18, 30, 0.34)';
    ctx.fillRect(x + 5, deckY + 28, 20, 238);
    ctx.fillStyle = '#3a2718';
    ctx.fillRect(x, deckY + 12, 19, 268);
    ctx.fillStyle = '#6a4a2d';
    ctx.fillRect(x + 3, deckY + 12, 5, 268);
    ctx.fillStyle = 'rgba(190, 235, 240, 0.2)';
    ctx.fillRect(x, view.water.y + 8, 19, 5);
  }
  ctx.strokeStyle = '#2e1f13';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[58, 392, 148, 486], [164, 486, 254, 392], [270, 392, 338, 468]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Horizontal deck with a lit top edge and a shadowed front face.
  ctx.fillStyle = '#2c1c11';
  ctx.fillRect(0, deckY + 14, 366, 24);
  woodStrip(ctx, 0, deckY, 366, 17, '#7a5636', 'rgba(35,20,10,0.58)');
  ctx.fillStyle = '#d2a166';
  ctx.fillRect(0, deckY, 366, 4);
  ctx.fillStyle = '#4a301c';
  ctx.fillRect(354, deckY, 12, 42);

  // Lantern post and arm.
  ctx.fillStyle = '#332112';
  ctx.fillRect(316, 232, 11, 112);
  ctx.fillStyle = '#5d3e22';
  ctx.fillRect(319, 232, 4, 112);
  ctx.strokeStyle = '#332112';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(321, 238);
  ctx.quadraticCurveTo(334, 228, 346, 232);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(321, 270);
  ctx.lineTo(344, 234);
  ctx.stroke();

  // Crate, bucket and rope: working-dock props at foreground scale.
  ctx.fillStyle = '#5d3e22';
  ctx.fillRect(14, 292, 62, 46);
  ctx.strokeStyle = '#2e1d10';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 294, 58, 42);
  ctx.beginPath();
  ctx.moveTo(16, 336);
  ctx.lineTo(74, 294);
  ctx.moveTo(16, 294);
  ctx.lineTo(74, 336);
  ctx.stroke();
  ctx.fillStyle = '#31566a';
  ctx.beginPath();
  ctx.moveTo(252, 306);
  ctx.lineTo(286, 306);
  ctx.lineTo(281, 338);
  ctx.lineTo(257, 338);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9fc6d8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(269, 306, 17, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(306, 334 - i * 4, 24 - i * 4, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

export function drawAngler(ctx, view, rodTip, rodAngle) {
  const feet = view.dock.y;
  const bend = 0.3 + (rodAngle || 0) * 0.7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Contact shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(154, feet + 5, 76, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Staggered legs in side profile: back leg braced, front leg toward water.
  ctx.strokeStyle = '#1d2233';
  ctx.lineWidth = 19;
  ctx.beginPath();
  ctx.moveTo(142, 276);
  ctx.quadraticCurveTo(128, 304, 112, 332);
  ctx.stroke();
  ctx.strokeStyle = '#29324a';
  ctx.beginPath();
  ctx.moveTo(158, 278);
  ctx.quadraticCurveTo(178, 302, 194, 332);
  ctx.stroke();
  // Boots with toes, not ovals under a sprite.
  ctx.fillStyle = '#17100b';
  for (const [x, dir] of [[112, -1], [194, 1]]) {
    ctx.beginPath();
    ctx.moveTo(x - 10, 318);
    ctx.lineTo(x + 9, 318);
    ctx.lineTo(x + 10, 334);
    ctx.lineTo(x + dir * 24, 338);
    ctx.lineTo(x - 13, 338);
    ctx.closePath();
    ctx.fill();
  }

  // Long coat leaning into the pull. The back is dark, the lantern side warm.
  const coat = ctx.createLinearGradient(112, 0, 188, 0);
  coat.addColorStop(0, '#332313');
  coat.addColorStop(0.52, '#6d4c2b');
  coat.addColorStop(1, '#9a6c3c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(134, 198);
  ctx.bezierCurveTo(118, 226, 112, 262, 108, 298);
  ctx.quadraticCurveTo(142, 308, 184, 300);
  ctx.bezierCurveTo(178, 264, 176, 228, 168, 202);
  ctx.quadraticCurveTo(152, 190, 134, 198);
  ctx.closePath();
  ctx.fill();
  // Open front, teal sweater and coat folds.
  ctx.fillStyle = '#14505a';
  ctx.beginPath();
  ctx.moveTo(154, 200);
  ctx.lineTo(174, 210);
  ctx.lineTo(168, 262);
  ctx.lineTo(148, 254);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2.5;
  for (const [x1, x2] of [[128, 122], [142, 140], [176, 182]]) {
    ctx.beginPath();
    ctx.moveTo(x1, 218);
    ctx.quadraticCurveTo(x1 - 5, 258, x2, 298);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 214, 150, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(168, 204);
  ctx.bezierCurveTo(178, 232, 180, 266, 184, 298);
  ctx.stroke();
  // Belt, buckle and a small tackle pouch.
  ctx.fillStyle = '#241608';
  ctx.fillRect(120, 252, 62, 10);
  ctx.fillStyle = '#d8b46e';
  ctx.fillRect(156, 252, 12, 10);
  ctx.fillStyle = '#3d2815';
  ctx.beginPath();
  ctx.roundRect(116, 262, 28, 32, 5);
  ctx.fill();
  ctx.fillStyle = '#c9964f';
  ctx.fillRect(116, 262, 28, 5);

  // Scarf tail gives the silhouette motion even in a frozen frame.
  ctx.fillStyle = '#b94e35';
  ctx.beginPath();
  ctx.moveTo(142, 198);
  ctx.quadraticCurveTo(104, 190, 82, 206);
  ctx.quadraticCurveTo(108, 218, 140, 214);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d46645';
  ctx.beginPath();
  ctx.ellipse(151, 202, 20, 10, -0.12, 0, Math.PI * 2);
  ctx.fill();

  // Head in profile: nose, beard and hat shadow.
  ctx.fillStyle = '#d99c6c';
  ctx.beginPath();
  ctx.arc(154, 181, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(168, 178);
  ctx.lineTo(180, 185);
  ctx.lineTo(168, 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2d18';
  ctx.beginPath();
  ctx.moveTo(150, 188);
  ctx.quadraticCurveTo(174, 188, 172, 204);
  ctx.quadraticCurveTo(158, 214, 146, 202);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(158, 174, 18, 7, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#1b120c';
  ctx.beginPath();
  ctx.arc(164, 181, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Wide-brim hat.
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath();
  ctx.ellipse(151, 167, 39, 8, -0.05, 0, Math.PI * 2);
  ctx.fill();
  const crown = ctx.createLinearGradient(126, 0, 176, 0);
  crown.addColorStop(0, '#2c1c10');
  crown.addColorStop(0.65, '#5d3e22');
  crown.addColorStop(1, '#7a5636');
  ctx.fillStyle = crown;
  ctx.beginPath();
  ctx.moveTo(128, 167);
  ctx.quadraticCurveTo(130, 140, 148, 136);
  ctx.quadraticCurveTo(172, 138, 174, 167);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9964f';
  ctx.fillRect(129, 158, 44, 5);

  const butt = { x: 172, y: 248 };
  const c1 = {
    x: butt.x + (rodTip.x - butt.x) * 0.36,
    y: butt.y + (rodTip.y - butt.y) * 0.36 - 12 - bend * 10,
  };
  const c2 = {
    x: butt.x + (rodTip.x - butt.x) * 0.74,
    y: butt.y + (rodTip.y - butt.y) * 0.74 - 18 - bend * 24,
  };
  const rearHand = cubic(butt, c1, c2, rodTip, 0.13);
  const frontHand = cubic(butt, c1, c2, rodTip, 0.3);

  // Far arm to the reel, near arm extended along the rod.
  ctx.strokeStyle = '#4a301c';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(146, 210);
  ctx.quadraticCurveTo(168, 244, rearHand.x, rearHand.y + 5);
  ctx.stroke();
  ctx.strokeStyle = '#7a5636';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(158, 208);
  ctx.quadraticCurveTo(196, 214, frontHand.x, frontHand.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,150,0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(160, 202);
  ctx.quadraticCurveTo(198, 208, frontHand.x, frontHand.y - 5);
  ctx.stroke();

  // Rod: dark core, warm highlight, guides and the line running through them.
  for (const [w, color] of [[7, '#2e1d10'], [4, '#7a5636'], [1.8, '#d2a166']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(butt.x, butt.y);
    ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, rodTip.x, rodTip.y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(245,248,240,0.82)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rearHand.x + 8, rearHand.y + 15);
  for (const t of [0.3, 0.48, 0.66, 0.82, 0.94, 1]) {
    const p = cubic(butt, c1, c2, rodTip, t);
    ctx.lineTo(p.x, p.y + (t < 1 ? 7 : 0));
  }
  ctx.stroke();
  ctx.strokeStyle = '#e3c58c';
  ctx.lineWidth = 2;
  for (const t of [0.48, 0.66, 0.82, 0.94]) {
    const p = cubic(butt, c1, c2, rodTip, t);
    ctx.beginPath();
    ctx.arc(p.x, p.y + 7, 5 - t * 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Reel under the rear hand.
  const rx = rearHand.x + 10;
  const ry = rearHand.y + 17;
  ctx.fillStyle = '#243447';
  ctx.beginPath();
  ctx.arc(rx, ry, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(rx, ry, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#172238';
  ctx.beginPath();
  ctx.arc(rx, ry, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e3c58c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx + 8, ry + 8);
  ctx.lineTo(rx + 20, ry + 16);
  ctx.stroke();
  ctx.fillStyle = '#2e1d10';
  ctx.beginPath();
  ctx.ellipse(rx + 23, ry + 17, 7, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Hands last, wrapped over the grip.
  ctx.fillStyle = '#d99c6c';
  for (const p of [rearHand, frontHand]) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 9, 7, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,50,25,0.55)';
  ctx.lineWidth = 1.6;
  for (const p of [rearHand, frontHand]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(p.x + i * 4 - 3, p.y - 5);
      ctx.lineTo(p.x + i * 4 + 2, p.y + 5);
      ctx.stroke();
    }
  }
}
