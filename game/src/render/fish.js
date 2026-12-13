// render/fish.js — per-species silhouettes and colors. A fish must read as
// its species at contact-sheet size: strong shape, 2–3 colors, unmistakable fins.

export function drawFish(ctx, species, x, y, scale, angle, opts) {
  const o = opts || {};
  const size = species.size * scale;
  const c = species.colors;
  ctx.save();
  ctx.translate(x, y);
  const L = size; // body length
  // Shape-specific depth: carp are deep, whales and torpedoes stay long.
  const depth = { eel: 0.18, flat: 0.36, round: 0.25, whale: 0.21, angler: 0.29 }[species.shape] || 0.23;
  const H = size * depth;

  // Breaking the surface: shadow, foam collar and expanding rings stay on
  // the real waterline while the animal tilts through it.
  if (o.breaking) {
    const sy = Number.isFinite(o.surfaceY) ? o.surfaceY : H * 0.55;
    ctx.fillStyle = 'rgba(2, 12, 22, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, sy + 12, L * 0.52, Math.max(12, H * 0.2), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(238, 250, 255, 0.88)';
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const px = (t - 0.5) * L * 0.92;
      const py = sy + Math.sin(t * Math.PI * 3.2) * 5 + (i % 2) * 5;
      ctx.beginPath();
      ctx.ellipse(px, py, L * (0.055 + (i % 3) * 0.012), 6 + (i % 2) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(230, 248, 255, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, sy + 8, L * 0.6, Math.max(13, H * 0.18), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230, 248, 255, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, sy + 13, L * 0.78, Math.max(18, H * 0.26), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.rotate(angle || 0);
  if (o.facing && o.facing < 0) ctx.scale(-1, 1);
  if (o.glow) {
    const glow = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 1.1);
    glow.addColorStop(0, hexA(c[0], 0.35));
    glow.addColorStop(1, hexA(c[0], 0));
    ctx.fillStyle = glow;
    ctx.fillRect(-size * 1.2, -size * 1.2, size * 2.4, size * 2.4);
  }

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
  // Wet sheen along the back + species markings, over every body shape.
  drawSheen(ctx, L, H);
  drawMarkings(ctx, species, L, H, o);
  ctx.restore();
}

// ---- realism helpers: countershading, scales, gills, fin rays, wet sheen ----

// Lighten (f > 0) or darken (f < 0) a #rrggbb color by a fraction.
export function shade(hex, f) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const mix = (v) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return 'rgb(' + mix(r) + ',' + mix(g) + ',' + mix(b) + ')';
}

// Countershading: dark back fading to a pale belly, as a real fish is lit
// from above. Returns a vertical gradient spanning the body height.
function bodyGrad(ctx, c, top, bottom) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, shade(c[0], -0.45));
  g.addColorStop(0.45, c[0]);
  g.addColorStop(0.8, c[1]);
  g.addColorStop(1, shade(c[1], 0.35));
  return g;
}

// Overlapping scale arcs, clipped to the body ellipse. Denser near the back.
function drawScales(ctx, L, H, alpha) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.48, H * 0.55, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0, 0, 0, ' + alpha + ')';
  ctx.lineWidth = 1;
  const stepX = L * 0.17;
  const stepY = H * 0.44;
  const rad = L * 0.06;
  for (let row = 0, y = -H * 0.42; y < H * 0.5; y += stepY, row++) {
    for (let x = -L * 0.44 + (row % 2 ? stepX / 2 : 0); x < L * 0.42; x += stepX) {
      ctx.beginPath();
      ctx.arc(x, y, rad, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Lateral line: the sensory stripe running mid-body, nose to tail.
function drawLateralLine(ctx, L, H) {
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, H * 0.02);
  ctx.quadraticCurveTo(0, -H * 0.1, L * 0.42, -H * 0.06);
  ctx.stroke();
  ctx.setLineDash([]);
}

// Gill cover curve + the dark gill slit behind the head.
function drawGill(ctx, L, H) {
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(L * 0.16, H * 0.05, H * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(L * 0.12, H * 0.05, H * 0.36, -0.7, 0.7);
  ctx.stroke();
}

// Fin rays: thin lines fanning from a fin's base toward its edge.
function drawFinRays(ctx, bx, by, ex, ey, n, color) {
  ctx.strokeStyle = color || 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const px = bx + (ex - bx) * (0.25 + t * 0.75);
    const py = by + (ey - by) * (0.25 + t * 0.75);
    ctx.beginPath();
    ctx.moveTo(bx + (ex - bx) * 0.1, by + (ey - by) * 0.1);
    ctx.lineTo(px, py);
    ctx.stroke();
  }
}

// Wet sheen: a soft pale highlight along the back where moonlight catches it.
function drawSheen(ctx, L, H) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, -H * 0.28, L * 0.4, H * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Species markings, deterministic from the id: soft spots or short bars in
// the accent color, kept faint so the silhouette stays the readable part.
function drawMarkings(ctx, species, L, H, o) {
  if (!species || !species.id || species.shape === 'eel') return;
  let h = 0;
  for (let i = 0; i < species.id.length; i++) h = (h * 31 + species.id.charCodeAt(i)) % 997;
  if (species.shape === 'whale') return;
  ctx.fillStyle = hexA(species.colors[2], 0.2);
  if (h % 2 === 0) {
    // Spots down the flank.
    for (let i = 0; i < 4; i++) {
      const px = -L * 0.25 + i * L * 0.16 + ((h >> (i * 2)) % 3) * L * 0.02;
      const py = -H * 0.15 + ((h >> (i * 3 + 1)) % 3) * H * 0.14;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, L * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Short vertical bars across the back.
    for (let i = 0; i < 3; i++) {
      const px = -L * 0.18 + i * L * 0.18;
      ctx.beginPath();
      ctx.ellipse(px, -H * 0.18, L * 0.032, H * 0.34, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTorpedo(ctx, c, L, H, o) {
  // Forked tail and swept dorsal fin: speed is in the silhouette.
  ctx.fillStyle = hexA(c[2], 0.94);
  ctx.beginPath();
  ctx.moveTo(-L * 0.4, 0);
  ctx.lineTo(-L * 0.64, -H * 0.86);
  ctx.quadraticCurveTo(-L * 0.55, 0, -L * 0.64, H * 0.86);
  ctx.closePath();
  ctx.fill();
  drawFinRays(ctx, -L * 0.42, 0, -L * 0.64, -H * 0.8, 5, 'rgba(255,255,255,0.3)');
  drawFinRays(ctx, -L * 0.42, 0, -L * 0.64, H * 0.8, 5, 'rgba(255,255,255,0.3)');
  ctx.beginPath();
  ctx.moveTo(-L * 0.12, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.02, L * 0.2, -H * 0.78);
  ctx.quadraticCurveTo(L * 0.14, -H * 0.46, L * 0.04, -H * 0.42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = bodyGrad(ctx, c, -H * 0.58, H * 0.58);
  ctx.beginPath();
  ctx.moveTo(-L * 0.48, 0);
  ctx.bezierCurveTo(-L * 0.28, -H * 0.58, L * 0.12, -H * 0.62, L * 0.36, -H * 0.34);
  ctx.quadraticCurveTo(L * 0.54, -H * 0.12, L * 0.54, 0);
  ctx.quadraticCurveTo(L * 0.5, H * 0.22, L * 0.3, H * 0.42);
  ctx.bezierCurveTo(L * 0.02, H * 0.64, -L * 0.3, H * 0.5, -L * 0.48, 0);
  ctx.fill();
  drawScales(ctx, L, H, 0.12);
  drawLateralLine(ctx, L, H);
  drawGill(ctx, L, H);

  ctx.fillStyle = hexA(c[2], 0.86);
  ctx.beginPath();
  ctx.moveTo(L * 0.08, H * 0.26);
  ctx.quadraticCurveTo(L * 0.14, H * 0.88, L * 0.28, H * 0.86);
  ctx.quadraticCurveTo(L * 0.26, H * 0.42, L * 0.2, H * 0.2);
  ctx.closePath();
  ctx.fill();
  if (o.stripe) {
    ctx.fillStyle = hexA(c[2], 0.62);
    ctx.beginPath();
    ctx.moveTo(-L * 0.08, -H * 0.52);
    ctx.quadraticCurveTo(0, 0, -L * 0.08, H * 0.52);
    ctx.lineTo(L * 0.015, H * 0.52);
    ctx.quadraticCurveTo(L * 0.08, 0, L * 0.015, -H * 0.52);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.48)';
  ctx.lineWidth = Math.max(2, L * 0.007);
  ctx.beginPath();
  ctx.moveTo(L * 0.45, H * 0.08);
  ctx.quadraticCurveTo(L * 0.54, H * 0.12, L * 0.52, H * 0.2);
  ctx.stroke();
  drawEye(ctx, L * 0.38, -H * 0.16, o, L);
  drawGlowDots(ctx, c, L, H, o);
}

function drawEel(ctx, c, L, H, o) {
  // Sinuous body: dark-backed gradient stroke, pale belly line inside.
  const body = ctx.createLinearGradient(0, -H, 0, H);
  body.addColorStop(0, shade(c[0], -0.4));
  body.addColorStop(0.5, c[0]);
  body.addColorStop(1, shade(c[1], 0.2));
  ctx.strokeStyle = body;
  ctx.lineWidth = H * 0.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-L * 0.55, 0);
  ctx.bezierCurveTo(-L * 0.25, -H * 0.9, L * 0.05, H * 0.9, L * 0.45, -H * 0.2);
  ctx.stroke();
  ctx.strokeStyle = hexA(c[1], 0.8);
  ctx.lineWidth = H * 0.3;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, -H * 0.12);
  ctx.bezierCurveTo(-L * 0.22, -H * 0.95, L * 0.06, H * 0.8, L * 0.44, -H * 0.28);
  ctx.stroke();
  // Dorsal fin fringe along the back, translucent.
  ctx.strokeStyle = hexA(c[2], 0.55);
  ctx.lineWidth = H * 0.22;
  ctx.beginPath();
  ctx.moveTo(-L * 0.3, -H * 0.75);
  ctx.bezierCurveTo(-L * 0.05, -H * 1.25, L * 0.15, H * 0.55, L * 0.42, -H * 0.55);
  ctx.stroke();
  // Head, shaded like the body.
  ctx.fillStyle = bodyGrad(ctx, c, -H * 0.6, H * 0.2);
  ctx.beginPath();
  ctx.ellipse(L * 0.48, -H * 0.2, H * 0.55, H * 0.42, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Mouth line.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(L * 0.62, -H * 0.28);
  ctx.quadraticCurveTo(L * 0.78, -H * 0.18, L * 0.72, -H * 0.05);
  ctx.stroke();
  drawEye(ctx, L * 0.52, -H * 0.32, o, L);
  drawGlowDots(ctx, c, L, H, o);
}

function drawRound(ctx, c, L, H, o) {
  // Moon carp are deep-bodied, not round: a long back, blunt head, narrow
  // wrist and a broad forked tail keep the koi unmistakable in a leap.
  ctx.fillStyle = hexA(c[2], 0.92);
  ctx.beginPath();
  ctx.moveTo(-L * 0.38, 0);
  ctx.lineTo(-L * 0.62, -H * 0.82);
  ctx.quadraticCurveTo(-L * 0.52, 0, -L * 0.62, H * 0.82);
  ctx.closePath();
  ctx.fill();
  drawFinRays(ctx, -L * 0.4, 0, -L * 0.62, -H * 0.76, 5, 'rgba(255,220,180,0.38)');
  drawFinRays(ctx, -L * 0.4, 0, -L * 0.62, H * 0.76, 5, 'rgba(255,220,180,0.38)');

  // Long dorsal fin follows the back instead of sitting on top like a sail.
  ctx.fillStyle = hexA(c[2], 0.88);
  ctx.beginPath();
  ctx.moveTo(-L * 0.24, -H * 0.48);
  ctx.quadraticCurveTo(-L * 0.02, -H * 0.92, L * 0.18, -H * 0.72);
  ctx.quadraticCurveTo(L * 0.08, -H * 0.5, -L * 0.02, -H * 0.46);
  ctx.closePath();
  ctx.fill();
  drawFinRays(ctx, -L * 0.02, -H * 0.5, L * 0.08, -H * 0.82, 5, 'rgba(255,220,180,0.34)');

  ctx.fillStyle = bodyGrad(ctx, c, -H * 0.68, H * 0.68);
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.bezierCurveTo(-L * 0.34, -H * 0.58, -L * 0.02, -H * 0.72, L * 0.24, -H * 0.58);
  ctx.bezierCurveTo(L * 0.42, -H * 0.46, L * 0.52, -H * 0.2, L * 0.52, 0);
  ctx.bezierCurveTo(L * 0.52, H * 0.24, L * 0.4, H * 0.5, L * 0.2, H * 0.62);
  ctx.bezierCurveTo(-L * 0.05, H * 0.74, -L * 0.34, H * 0.5, -L * 0.46, 0);
  ctx.fill();
  drawScales(ctx, L, H * 1.12, 0.13);
  drawLateralLine(ctx, L, H);
  drawGill(ctx, L, H * 1.08);

  // Pectoral and pelvic fins, translucent enough to feel wet.
  ctx.fillStyle = hexA(c[2], 0.82);
  ctx.beginPath();
  ctx.moveTo(L * 0.1, H * 0.3);
  ctx.quadraticCurveTo(L * 0.16, H * 0.92, L * 0.3, H * 0.9);
  ctx.quadraticCurveTo(L * 0.28, H * 0.48, L * 0.22, H * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-L * 0.12, H * 0.52);
  ctx.lineTo(-L * 0.02, H * 0.92);
  ctx.lineTo(L * 0.08, H * 0.52);
  ctx.closePath();
  ctx.fill();

  // Small downturned mouth and carp barbels at the hook point.
  ctx.strokeStyle = 'rgba(55, 24, 8, 0.72)';
  ctx.lineWidth = Math.max(2, L * 0.008);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(L * 0.44, H * 0.12);
  ctx.quadraticCurveTo(L * 0.52, H * 0.16, L * 0.5, H * 0.26);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.6, L * 0.006);
  ctx.beginPath();
  ctx.moveTo(L * 0.49, H * 0.2);
  ctx.quadraticCurveTo(L * 0.58, H * 0.3, L * 0.55, H * 0.42);
  ctx.stroke();
  drawEye(ctx, L * 0.36, -H * 0.2, o, L);
  drawGlowDots(ctx, c, L, H, o);
}

function drawFlat(ctx, c, L, H, o) {
  // Wide diamond wings: countershaded, with ray ridges fanning from the spine.
  ctx.fillStyle = bodyGrad(ctx, c, -H * 1.5, H * 1.5);
  ctx.beginPath();
  ctx.moveTo(0, -H * 1.5);
  ctx.quadraticCurveTo(L * 0.55, -H * 0.5, L * 0.42, 0);
  ctx.quadraticCurveTo(L * 0.55, H * 0.5, 0, H * 1.5);
  ctx.quadraticCurveTo(-L * 0.55, H * 0.5, -L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.55, -H * 0.5, 0, -H * 1.5);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -H * 1.3 + t * H * 0.4);
    ctx.quadraticCurveTo(L * 0.3, -H * 0.4 + t * H * 0.5, L * 0.4, -H * 0.1 + t * H * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, H * 1.3 - t * H * 0.4);
    ctx.quadraticCurveTo(L * 0.3, H * 0.4 - t * H * 0.5, L * 0.4, H * 0.1 - t * H * 0.3);
    ctx.stroke();
  }
  // Pale belly patch down the middle.
  ctx.fillStyle = hexA(c[1], 0.75);
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.3, H * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long whip tail.
  ctx.strokeStyle = c[2];
  ctx.lineWidth = H * 0.22;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.95, H * 0.15);
  ctx.stroke();
  drawEye(ctx, L * 0.16, -H * 0.35, o, L);
  drawEye(ctx, L * 0.16, H * 0.35, o, L);
}

function drawAngler(ctx, c, L, H, o) {
  // Lure stalk with glowing dot.
  ctx.strokeStyle = c[1];
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(L * 0.2, -H * 0.5);
  ctx.quadraticCurveTo(L * 0.45, -H * 1.3, L * 0.62, -H * 1.0);
  ctx.stroke();
  const lureGlow = ctx.createRadialGradient(L * 0.62, -H * 1.0, 1, L * 0.62, -H * 1.0, 14);
  lureGlow.addColorStop(0, 'rgba(255, 246, 176, 0.9)');
  lureGlow.addColorStop(1, 'rgba(255, 246, 176, 0)');
  ctx.fillStyle = lureGlow;
  ctx.fillRect(L * 0.62 - 14, -H * 1.0 - 14, 28, 28);
  ctx.fillStyle = '#fff6b0';
  ctx.beginPath();
  ctx.arc(L * 0.62, -H * 1.0, 6, 0, Math.PI * 2);
  ctx.fill();
  // Round body, countershaded and scaled, big mouth with teeth.
  ctx.fillStyle = bodyGrad(ctx, c, -H * 0.85, H * 0.85);
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.42, H * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  drawScales(ctx, L * 0.85, H, 0.09);
  ctx.fillStyle = '#0a0618';
  ctx.beginPath();
  ctx.ellipse(L * 0.28, H * 0.3, L * 0.2, H * 0.34, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4d8';
  for (let i = 0; i < 4; i++) {
    const tx = L * 0.14 + i * L * 0.09;
    ctx.beginPath();
    ctx.moveTo(tx, H * 0.08);
    ctx.lineTo(tx + L * 0.03, H * 0.08);
    ctx.lineTo(tx + L * 0.015, H * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  // Tail fin with rays.
  ctx.fillStyle = c[1];
  ctx.beginPath();
  ctx.moveTo(-L * 0.32, 0);
  ctx.lineTo(-L * 0.58, -H * 0.7);
  ctx.lineTo(-L * 0.58, H * 0.7);
  ctx.closePath();
  ctx.fill();
  drawFinRays(ctx, -L * 0.34, 0, -L * 0.58, -H * 0.65, 4);
  drawFinRays(ctx, -L * 0.34, 0, -L * 0.58, H * 0.65, 4);
  drawEye(ctx, L * 0.18, -H * 0.35, o, L);
  drawGlowDots(ctx, c, L, H, o);
}

function drawWhale(ctx, c, L, H, o) {
  // Broad fluke, long tapered body and a huge pectoral fin. The animal is
  // pale against the storm, but countershading keeps it from becoming a blob.
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(-L * 0.38, 0);
  ctx.bezierCurveTo(-L * 0.5, -H * 0.42, -L * 0.6, -H * 0.9, -L * 0.66, -H * 1.08);
  ctx.quadraticCurveTo(-L * 0.52, -H * 0.28, -L * 0.48, 0);
  ctx.quadraticCurveTo(-L * 0.52, H * 0.3, -L * 0.66, H * 1.08);
  ctx.bezierCurveTo(-L * 0.58, H * 0.72, -L * 0.48, H * 0.34, -L * 0.38, 0);
  ctx.fill();
  drawFinRays(ctx, -L * 0.4, 0, -L * 0.64, -H * 1.0, 5, 'rgba(220,238,255,0.34)');
  drawFinRays(ctx, -L * 0.4, 0, -L * 0.64, H * 1.0, 5, 'rgba(220,238,255,0.34)');

  // Small dorsal fin far back, as on a real whale.
  ctx.beginPath();
  ctx.moveTo(-L * 0.28, -H * 0.38);
  ctx.quadraticCurveTo(-L * 0.2, -H * 0.78, -L * 0.1, -H * 0.48);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = bodyGrad(ctx, c, -H * 0.66, H * 0.7);
  ctx.beginPath();
  ctx.moveTo(-L * 0.48, 0);
  ctx.bezierCurveTo(-L * 0.34, -H * 0.52, -L * 0.02, -H * 0.7, L * 0.24, -H * 0.6);
  ctx.bezierCurveTo(L * 0.43, -H * 0.52, L * 0.54, -H * 0.24, L * 0.54, 0);
  ctx.bezierCurveTo(L * 0.54, H * 0.3, L * 0.4, H * 0.58, L * 0.16, H * 0.68);
  ctx.bezierCurveTo(-L * 0.12, H * 0.76, -L * 0.36, H * 0.48, -L * 0.48, 0);
  ctx.fill();

  // Throat pleats follow the jaw instead of floating as short ticks.
  ctx.strokeStyle = 'rgba(35, 52, 78, 0.3)';
  ctx.lineWidth = Math.max(2, L * 0.006);
  for (let i = 0; i < 6; i++) {
    const x = -L * 0.02 + i * L * 0.07;
    ctx.beginPath();
    ctx.moveTo(x, H * 0.18);
    ctx.quadraticCurveTo(x + L * 0.035, H * 0.44, x - L * 0.01, H * 0.64);
    ctx.stroke();
  }
  // Long pectoral fin with a pale leading edge.
  ctx.fillStyle = c[2];
  ctx.beginPath();
  ctx.moveTo(L * 0.02, H * 0.3);
  ctx.bezierCurveTo(L * 0.08, H * 0.78, L * 0.16, H * 1.12, L * 0.28, H * 1.22);
  ctx.bezierCurveTo(L * 0.28, H * 0.78, L * 0.24, H * 0.44, L * 0.18, H * 0.24);
  ctx.closePath();
  ctx.fill();
  drawFinRays(ctx, L * 0.1, H * 0.32, L * 0.26, H * 1.14, 5, 'rgba(220,238,255,0.36)');

  // Jaw line, blowhole and eye.
  ctx.strokeStyle = 'rgba(35,52,78,0.62)';
  ctx.lineWidth = Math.max(2.5, L * 0.008);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(L * 0.18, H * 0.28);
  ctx.quadraticCurveTo(L * 0.42, H * 0.3, L * 0.53, H * 0.12);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(L * 0.34, -H * 0.52, L * 0.035, H * 0.07, -0.2, 0, Math.PI * 2);
  ctx.stroke();
  drawEye(ctx, L * 0.38, -H * 0.12, o, L);
  drawGlowDots(ctx, c, L, H, o);
}

function drawEye(ctx, x, y, o, L) {
  // A real fish eye: dark rim, amber iris ring, black pupil, one hard
  // moonlight highlight — no cartoon white ball.
  const r = Math.min(11, Math.max(3.5, (L || 100) * 0.027));
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.08, 0, Math.PI * 2);
  ctx.fill();
  const iris = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  iris.addColorStop(0, '#3a2a10');
  iris.addColorStop(0.55, '#c8952a');
  iris.addColorStop(1, '#6b4d12');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a0a12';
  ctx.beginPath();
  ctx.arc(x + r * 0.12, y, r * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.beginPath();
  ctx.arc(x - r * 0.32, y - r * 0.38, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  if (o && o.glowEye) {
    ctx.fillStyle = 'rgba(255, 233, 168, 0.9)';
    ctx.beginPath();
    ctx.arc(x + r * 0.12, y, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGlowDots(ctx, c, L, H, o) {
  if (!o || !o.glowDots) return;
  // Photophores: soft halos with a hot core, not flat dots.
  const dots = [[-0.15, -0.1], [0.05, 0.12], [0.22, -0.05]];
  for (const [dx, dy] of dots) {
    const px = L * dx;
    const py = H * dy;
    const halo = ctx.createRadialGradient(px, py, 0.5, px, py, 9);
    halo.addColorStop(0, 'rgba(255, 246, 176, 0.85)');
    halo.addColorStop(0.4, 'rgba(255, 246, 176, 0.35)');
    halo.addColorStop(1, 'rgba(255, 246, 176, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(px - 9, py - 9, 18, 18);
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function hexA(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
