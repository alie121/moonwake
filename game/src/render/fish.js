// render/fish.js — per-species silhouettes and colors. A fish must read as
// its species at contact-sheet size: strong shape, 2–3 colors, unmistakable fins.

export function drawFish(ctx, species, x, y, scale, angle, opts) {
  const o = opts || {};
  const size = species.size * scale;
  const c = species.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  if (o.glow) {
    const glow = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 1.1);
    glow.addColorStop(0, hexA(c[0], 0.35));
    glow.addColorStop(1, hexA(c[0], 0));
    ctx.fillStyle = glow;
    ctx.fillRect(-size * 1.2, -size * 1.2, size * 2.4, size * 2.4);
  }
  const L = size; // body length
  const H = size * 0.34; // body height

  if (species.shape === 'eel') {
    drawEel(ctx, c, L, H, o);
  } else if (species.shape === 'round') {
    drawRound(ctx, c, L, H, o);
  } else if (species.shape === 'flat') {
    drawFlat(ctx, c, L, H, o);
  } else if (species.shape === 'angler') {
    drawAngler(ctx, c, L, H, o);
  } else if (species.shape === 'whale') {
    drawWhale(ctx, c, L, H, o);
  } else {
    drawTorpedo(ctx, c, L, H, o);
  }
  ctx.restore();
}

function drawTorpedo(ctx, c, L, H, o) {
  // Tail fin.
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.68, -H * 0.85);
  ctx.lineTo(-L * 0.68, H * 0.85);
  ctx.closePath();
  ctx.fill();
  // Dorsal fin.
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.42);
  ctx.lineTo(L * 0.12, -H * 1.05);
  ctx.lineTo(L * 0.3, -H * 0.42);
  ctx.closePath();
  ctx.fill();
  // Body.
  ctx.fillStyle = c[0];
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.48, H * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly.
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.ellipse(L * 0.04, H * 0.22, L * 0.36, H * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripe for bass-like species.
  if (o.stripe) {
    ctx.fillStyle = c[2];
    ctx.fillRect(-L * 0.1, -H * 0.5, L * 0.06, H);
  }
  drawEye(ctx, L * 0.32, -H * 0.14, o);
  drawGlowDots(ctx, c, L, H, o);
}

function drawEel(ctx, c, L, H, o) {
  ctx.strokeStyle = c[0];
  ctx.lineWidth = H * 0.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-L * 0.55, 0);
  ctx.bezierCurveTo(-L * 0.25, -H * 0.9, L * 0.05, H * 0.9, L * 0.45, -H * 0.2);
  ctx.stroke();
  ctx.strokeStyle = c[1];
  ctx.lineWidth = H * 0.3;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, -H * 0.12);
  ctx.bezierCurveTo(-L * 0.22, -H * 0.95, L * 0.06, H * 0.8, L * 0.44, -H * 0.28);
  ctx.stroke();
  // Head.
  ctx.fillStyle = c[0];
  ctx.beginPath();
  ctx.ellipse(L * 0.48, -H * 0.2, H * 0.55, H * 0.42, 0.3, 0, Math.PI * 2);
  ctx.fill();
  drawEye(ctx, L * 0.52, -H * 0.32, o);
  drawGlowDots(ctx, c, L, H, o);
}

function drawRound(ctx, c, L, H, o) {
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(-L * 0.3, 0);
  ctx.lineTo(-L * 0.55, -H * 0.8);
  ctx.lineTo(-L * 0.55, H * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c[0];
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.42, H * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.ellipse(0, H * 0.25, L * 0.3, H * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.8);
  ctx.lineTo(L * 0.1, -H * 1.25);
  ctx.lineTo(L * 0.24, -H * 0.8);
  ctx.closePath();
  ctx.fill();
  drawEye(ctx, L * 0.24, -H * 0.3, o);
  drawGlowDots(ctx, c, L, H, o);
}

function drawFlat(ctx, c, L, H, o) {
  // Wide diamond wings.
  ctx.fillStyle = c[0];
  ctx.beginPath();
  ctx.moveTo(0, -H * 1.5);
  ctx.quadraticCurveTo(L * 0.55, -H * 0.5, L * 0.42, 0);
  ctx.quadraticCurveTo(L * 0.55, H * 0.5, 0, H * 1.5);
  ctx.quadraticCurveTo(-L * 0.55, H * 0.5, -L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.55, -H * 0.5, 0, -H * 1.5);
  ctx.fill();
  // Belly stripe.
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.3, H * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long tail.
  ctx.strokeStyle = c[2];
  ctx.lineWidth = H * 0.22;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.95, H * 0.15);
  ctx.stroke();
  drawEye(ctx, L * 0.16, -H * 0.35, o);
  drawEye(ctx, L * 0.16, H * 0.35, o);
}

function drawAngler(ctx, c, L, H, o) {
  // Lure stalk with glowing dot.
  ctx.strokeStyle = c[1];
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(L * 0.2, -H * 0.5);
  ctx.quadraticCurveTo(L * 0.45, -H * 1.3, L * 0.62, -H * 1.0);
  ctx.stroke();
  ctx.fillStyle = '#fff6b0';
  ctx.beginPath();
  ctx.arc(L * 0.62, -H * 1.0, 6, 0, Math.PI * 2);
  ctx.fill();
  // Round body, big mouth.
  ctx.fillStyle = c[0];
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.42, H * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0618';
  ctx.beginPath();
  ctx.ellipse(L * 0.28, H * 0.3, L * 0.2, H * 0.34, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.moveTo(-L * 0.32, 0);
  ctx.lineTo(-L * 0.58, -H * 0.7);
  ctx.lineTo(-L * 0.58, H * 0.7);
  ctx.closePath();
  ctx.fill();
  drawEye(ctx, L * 0.18, -H * 0.35, o);
  drawGlowDots(ctx, c, L, H, o);
}

function drawWhale(ctx, c, L, H, o) {
  // Tail fluke.
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(-L * 0.4, 0);
  ctx.lineTo(-L * 0.62, -H * 1.1);
  ctx.lineTo(-L * 0.5, 0);
  ctx.lineTo(-L * 0.62, H * 1.1);
  ctx.closePath();
  ctx.fill();
  // Huge body.
  ctx.fillStyle = c[0];
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.48, H * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.ellipse(L * 0.05, H * 0.28, L * 0.36, H * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pectoral fin.
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, H * 0.3);
  ctx.lineTo(L * 0.15, H * 1.15);
  ctx.lineTo(L * 0.28, H * 0.3);
  ctx.closePath();
  ctx.fill();
  drawEye(ctx, L * 0.34, -H * 0.16, o);
  drawGlowDots(ctx, c, L, H, o);
}

function drawEye(ctx, x, y, o) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#101018';
  ctx.beginPath();
  ctx.arc(x + 1.5, y, 2.4, 0, Math.PI * 2);
  ctx.fill();
  if (o && o.glowEye) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x + 1.5, y, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGlowDots(ctx, c, L, H, o) {
  if (!o || !o.glowDots) return;
  ctx.fillStyle = '#fff6b0';
  const dots = [[-0.15, -0.1], [0.05, 0.12], [0.22, -0.05]];
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(L * dx, H * dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function hexA(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
