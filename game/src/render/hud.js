// render/hud.js — compact tide bar, dock ledger, duel instruments, tackle
// stall and dawn summary. Interface pieces are physical objects in the scene
// where possible; every label remains at least 16px and high contrast.

import { SPECIES, speciesById } from '../species.js';

export const SHOP_LAYOUT = {
  x: 70,
  y: 112,
  w: 1140,
  h: 536,
  columnsX: [92, 464, 836],
  cardW: 350,
  cardH: 66,
  gap: 7,
  itemsY: 196,
};

export function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(8, 18, 36, 0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.62)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px Georgia, serif';
  ctx.fillStyle = color || '#f4f1e6';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function drawTopBar(ctx, view, env) {
  ctx.fillStyle = 'rgba(5, 11, 28, 0.86)';
  ctx.fillRect(0, 0, view.W, 60);
  ctx.fillStyle = '#e7b95f';
  ctx.fillRect(0, 60, view.W, 3);
  text(ctx, 'MOONWAKE', 24, 40, 30, '#ffd27a', 'left', 800);

  const cx = 318;
  const cy = 34;
  ctx.strokeStyle = '#8fc7dc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 21, Math.PI, 0);
  ctx.stroke();
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI + i * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17);
    ctx.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
    ctx.stroke();
  }
  const ang = Math.PI + (env.tideHeight / 100) * Math.PI;
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
  ctx.stroke();
  text(ctx, 'TIDE ' + (env.tideRising ? 'RISING' : 'FALLING') + ' ' + Math.round(env.tideHeight), 352, 29, 18, '#e8f2ff');
  text(ctx, env.tideBand.toUpperCase() + ' TIDE', 352, 52, 16, '#8fc7dc');

  text(ctx, env.moonLabel, 664, 29, 20, '#ffffff', 'center', 800);
  text(ctx, env.zoneName.toUpperCase(), 664, 52, 16, '#ffd27a', 'center');
  text(ctx, 'DAY ' + env.dayNumber, 1082, 29, 20, '#e8f2ff');
  text(ctx, env.gold + ' coins', 1082, 52, 16, '#ffd27a');
}

function ledgerFish(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 11, y);
  ctx.lineTo(x - 21, y - 8);
  ctx.lineTo(x - 21, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#081426';
  ctx.beginPath();
  ctx.arc(x + 7, y - 1, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLedgerPanel(ctx, view, ledger, dayTotalValue, highlight) {
  const { x, y, w, h } = view.ledger;

  // Posts and a heavy wooden frame turn the log into a dock board.
  ctx.fillStyle = '#2c1c11';
  ctx.fillRect(x + 18, y + h - 8, 13, 150);
  ctx.fillRect(x + w - 31, y + h - 8, 13, 150);
  ctx.fillStyle = '#4a301c';
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 6, w + 12, h + 12, 12);
  ctx.fill();
  ctx.fillStyle = '#0b1b31';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.72)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d8b46e';
  for (const [px, py] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) {
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  text(ctx, 'LEDGER', x + 18, y + 36, 25, '#ffd27a', 'left', 800);
  text(ctx, 'the day’s worth', x + 18, y + 60, 16, '#8fc7dc');
  ctx.strokeStyle = 'rgba(255,210,122,0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 72);
  ctx.lineTo(x + w - 18, y + 72);
  ctx.stroke();

  let yy = y + 102;
  const shown = ledger.catches.slice(-4);
  if (shown.length === 0) {
    text(ctx, 'No catch yet.', x + 18, yy, 18, '#f4f1e6');
    text(ctx, 'Cast and read', x + 18, yy + 26, 16, '#8fc7dc');
    text(ctx, 'the water.', x + 18, yy + 48, 16, '#8fc7dc');
    yy += 78;
  }
  for (let i = 0; i < shown.length; i++) {
    const c = shown[i];
    const species = speciesById(c.speciesId);
    const isLast = i === shown.length - 1 && highlight;
    if (isLast) {
      ctx.fillStyle = 'rgba(255,210,122,0.12)';
      ctx.beginPath();
      ctx.roundRect(x + 8, yy - 24, w - 16, 52, 7);
      ctx.fill();
    }
    ledgerFish(ctx, x + 28, yy - 5, species ? species.colors[0] : '#ffd27a');
    text(ctx, c.name, x + 50, yy, 16, isLast ? '#ffd27a' : '#f4f1e6');
    text(ctx, c.weightKg.toFixed(1) + ' kg', x + 50, yy + 21, 16, '#8fc7dc');
    text(ctx, c.price + ' c', x + w - 16, yy + 21, 19, '#ffd27a', 'right', 800);
    yy += 58;
  }

  // Collection progress fills the board with real breadth, not decoration.
  const py = y + h - 126;
  text(ctx, ledger.seenIds.length + ' / ' + SPECIES.length + ' SPECIES', x + 18, py, 16, '#8fc7dc');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(x + 18, py + 10, w - 36, 9, 5);
  ctx.fill();
  ctx.fillStyle = '#35c4a5';
  ctx.beginPath();
  ctx.roundRect(x + 18, py + 10, Math.max(8, (w - 36) * ledger.seenIds.length / SPECIES.length), 9, 5);
  ctx.fill();

  const ty = y + h - 88;
  ctx.fillStyle = 'rgba(255, 210, 122, 0.16)';
  ctx.beginPath();
  ctx.roundRect(x + 10, ty - 24, w - 20, 70, 7);
  ctx.fill();
  text(ctx, 'DAY TOTAL', x + 18, ty, 16, '#ffd27a');
  text(ctx, dayTotalValue + ' coins', x + 18, ty + 36, 32, '#ffd27a', 'left', 800);
  text(ctx, ledger.catches.length + ' caught tonight', x + 18, y + h - 14, 16, '#8fc7dc');
}

export function duelColor(frac) {
  if (frac < 0.55) return '#f4f1e6';
  if (frac < 0.8) return '#ffb703';
  return '#ff4b3e';
}

export function drawTensionGauge(ctx, view, duel) {
  const x = 24;
  const y = 466;
  const w = 198;
  const h = 84;
  panel(ctx, x, y, w, h, 'rgba(6, 16, 32, 0.9)');
  const frac = Math.max(0, Math.min(1, duel.tension / duel.tolerance));
  text(ctx, 'LINE TENSION', x + 16, y + 25, 16, '#f4f1e6', 'left', 800);
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.beginPath();
  ctx.roundRect(x + 16, y + 36, w - 32, 17, 7);
  ctx.fill();
  // Safe, straining and snap zones remain visible behind the fill.
  ctx.fillStyle = 'rgba(127,224,168,0.28)';
  ctx.fillRect(x + 18, y + 38, (w - 36) * 0.55, 13);
  ctx.fillStyle = 'rgba(255,183,3,0.3)';
  ctx.fillRect(x + 18 + (w - 36) * 0.55, y + 38, (w - 36) * 0.25, 13);
  ctx.fillStyle = 'rgba(255,75,62,0.34)';
  ctx.fillRect(x + 18 + (w - 36) * 0.8, y + 38, (w - 36) * 0.2, 13);
  ctx.fillStyle = duelColor(frac);
  ctx.beginPath();
  ctx.roundRect(x + 18, y + 38, Math.max(8, (w - 36) * frac), 13, 6);
  ctx.fill();
  text(ctx, frac < 0.55 ? 'HOLDING' : frac < 0.8 ? 'STRAINING' : 'ABOUT TO SNAP', x + 16, y + 75, 16, duelColor(frac), 'left', 800);
}

// Compact name-and-stamina pill. It identifies the animal without drawing a
// second giant circle around the action.
export function drawStaminaArc(ctx, fishX, fishY, fishSize, staminaFrac, name) {
  const w = 232;
  const h = 56;
  const x = Math.max(360, Math.min(792, fishX - w / 2));
  const y = Math.max(74, fishY - 196);
  panel(ctx, x, y, w, h, 'rgba(6, 16, 32, 0.88)');
  text(ctx, name.toUpperCase(), x + w / 2, y + 24, 18, '#ffffff', 'center', 800);
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.beginPath();
  ctx.roundRect(x + 18, y + 34, w - 36, 11, 6);
  ctx.fill();
  ctx.fillStyle = staminaFrac > 0.5 ? '#58d99a' : staminaFrac > 0.25 ? '#ffb703' : '#ff6b5e';
  if (staminaFrac > 0.01) {
    ctx.beginPath();
    ctx.roundRect(x + 18, y + 34, Math.max(8, (w - 36) * staminaFrac), 11, 6);
    ctx.fill();
  }
  // Fine tether from instrument to fish, stopping well short of the body.
  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h);
  ctx.lineTo(fishX, fishY - Math.min(82, fishSize * 0.32));
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawBehaviorHint(ctx, view, hint, x, y) {
  const w = 452;
  const h = 84;
  const px = Math.max(360, Math.min(570, x - w / 2));
  const py = Math.max(452, Math.min(526, y));
  panel(ctx, px, py, w, h, 'rgba(6, 16, 32, 0.92)');
  text(ctx, hint, px + 20, py + 29, 17, '#ffe9a8', 'left', 800);

  // The actual bite grammar as a pulse line: nibbles, pause, deep dip.
  const kind = hint.split(' ')[0];
  const pulses = kind === 'DARTER' ? [0.12, 0.3, 0.88]
    : kind === 'DIVER' ? [0.18, 0.48, 0.9]
      : kind === 'THRASHER' ? [0.1, 0.28, 0.46, 0.9]
        : [0.22, 0.9];
  const x1 = px + 24;
  const x2 = px + w - 24;
  const base = py + 64;
  ctx.strokeStyle = 'rgba(143,199,220,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x1, base);
  ctx.lineTo(x2, base);
  ctx.stroke();
  pulses.forEach((p, i) => {
    const last = i === pulses.length - 1;
    const px2 = x1 + (x2 - x1) * p;
    ctx.strokeStyle = last ? '#ffd27a' : '#8fc7dc';
    ctx.lineWidth = last ? 5 : 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px2, base);
    ctx.lineTo(px2, base - (last ? 24 : 13));
    ctx.stroke();
    ctx.fillStyle = last ? '#ffd27a' : '#bfefff';
    ctx.beginPath();
    ctx.arc(px2, base - (last ? 27 : 15), last ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
  });
  text(ctx, 'HOOK', x2, py + 29, 16, '#ffd27a', 'right', 800);
}

export function drawZoneTabs(ctx, view, zoneId) {
  const y = view.deck.y + 12;
  const zones = ['1 · LANTERN SHALLOWS', '2 · CORAL DROP', '3 · DEEP CHANNEL'];
  let x = 24;
  for (let i = 0; i < 3; i++) {
    const w = 246;
    const active = zoneId === i;
    ctx.fillStyle = active ? '#ffd27a' : 'rgba(8, 20, 40, 0.92)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 40, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffe0a0' : 'rgba(255,210,122,0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, zones[i], x + w / 2, y + 27, 16, active ? '#172238' : '#f4f1e6', 'center', 800);
    x += w + 12;
  }
  text(ctx, 'B shop · M mute · R new day', 1256, y + 27, 16, '#cfe4f2', 'right');
}

export function drawModeHint(ctx, view, str) {
  text(ctx, str, 24, view.deck.y + 78, 16, '#a9d2e6');
}

export function drawTitle(ctx, view) {
  ctx.fillStyle = 'rgba(3, 7, 20, 0.38)';
  ctx.fillRect(0, 60, view.W, view.H - 60);
  panel(ctx, 330, 126, 620, 360, 'rgba(6, 16, 36, 0.82)');
  text(ctx, 'MOONWAKE', 640, 220, 76, '#ffd27a', 'center', 800);
  text(ctx, 'night-tide angler', 640, 264, 28, '#e8f2ff', 'center');
  text(ctx, '3 tide zones · 28 species · 12 gear upgrades', 640, 310, 21, '#ffe9a8', 'center', 800);
  text(ctx, 'Read the shadow, the rhythm and the pull.', 640, 356, 20, '#f4f1e6', 'center');
  text(ctx, 'Win the tension duel — don’t mash it.', 640, 386, 20, '#f4f1e6', 'center');
  text(ctx, 'Click water to cast · Space to hook · Hold mouse to reel', 640, 430, 18, '#8fc7dc', 'center');
  text(ctx, 'Press ENTER or click to begin', 640, 468, 23, '#ffd27a', 'center', 800);
}

function shopEffect(kind, item) {
  if (kind === 'rod') return item.range + ' px cast · power ' + item.power.toFixed(2).replace(/0$/, '');
  if (kind === 'line') return 'holds ' + item.tolerance + ' tension';
  return item.families.join(' + ');
}

function drawGearIcon(ctx, kind, index, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'rod') {
    const colors = ['#9dbb7a', '#d2a166', '#dfe9ff', '#ffd27a'];
    ctx.strokeStyle = '#2e1d10';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-25, 20);
    ctx.quadraticCurveTo(2, -8, 29, -22);
    ctx.stroke();
    ctx.strokeStyle = colors[index];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-25, 20);
    ctx.quadraticCurveTo(2, -8, 29, -22);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,248,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(29, -22);
    ctx.quadraticCurveTo(34, -2, 27, 14);
    ctx.stroke();
    ctx.fillStyle = '#243447';
    ctx.beginPath();
    ctx.arc(-13, 18, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8b46e';
    ctx.beginPath();
    ctx.arc(-13, 18, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'line') {
    const colors = ['#c9a86a', '#dfe9ff', '#8fe8ff'];
    ctx.fillStyle = '#4a301c';
    ctx.fillRect(-24, -22, 48, 8);
    ctx.fillRect(-24, 15, 48, 8);
    ctx.fillStyle = colors[index];
    ctx.beginPath();
    ctx.roundRect(-18, -15, 36, 31, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,35,55,0.42)';
    ctx.lineWidth = 2;
    for (let yy = -9; yy <= 11; yy += 5) {
      ctx.beginPath();
      ctx.moveTo(-17, yy);
      ctx.quadraticCurveTo(0, yy + 3, 17, yy);
      ctx.stroke();
    }
    ctx.strokeStyle = colors[index];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(18, -4);
    ctx.quadraticCurveTo(38, 2, 30, 20);
    ctx.stroke();
  } else {
    const colors = ['#ffd27a', '#8fe8a8', '#ff8a6b', '#7fa8ff', '#ffe066'];
    const c = colors[index];
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255,226,150,0.5)');
    glow.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-34, -34, 68, 68);
    ctx.strokeStyle = 'rgba(240,248,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -24);
    ctx.quadraticCurveTo(-8, -12, -2, -4);
    ctx.stroke();
    ctx.fillStyle = c;
    if (index === 2) {
      // Coral shrimp: curled segmented body and antennae.
      ctx.strokeStyle = c;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(2, 2, 18, Math.PI * 0.75, Math.PI * 1.95);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(18, -10);
      ctx.quadraticCurveTo(34, -24, 38, -8);
      ctx.moveTo(16, -6);
      ctx.quadraticCurveTo(36, -12, 40, 2);
      ctx.stroke();
    } else if (index === 4) {
      ctx.save();
      ctx.rotate(-0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 25, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.ellipse(-4, -3, 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 10, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath();
      ctx.ellipse(-5, -5, 13, 4, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10233a';
      ctx.beginPath();
      ctx.arc(15, -6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#e8f2ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(13, 15, 10, -0.4, Math.PI * 1.15);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawShop(ctx, view, shop, gold) {
  const L = SHOP_LAYOUT;

  // Foreground deck and crates; the lagoon remains visible around the stall.
  ctx.fillStyle = '#172238';
  ctx.fillRect(0, 648, view.W, 72);
  ctx.fillStyle = '#c9964f';
  ctx.fillRect(0, 648, view.W, 3);
  ctx.strokeStyle = 'rgba(0,0,0,0.36)';
  ctx.lineWidth = 2;
  for (let x = 52; x < view.W; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 651);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }

  // Posts, back boards and a warm interior.
  ctx.fillStyle = '#2c1c11';
  ctx.fillRect(58, 92, 16, 574);
  ctx.fillRect(1206, 92, 16, 574);
  ctx.fillStyle = '#4a301c';
  ctx.beginPath();
  ctx.roundRect(L.x - 8, L.y - 6, L.w + 16, L.h + 14, 12);
  ctx.fill();
  const interior = ctx.createLinearGradient(0, L.y, 0, L.y + L.h);
  interior.addColorStop(0, '#14304a');
  interior.addColorStop(0.55, '#0d2239');
  interior.addColorStop(1, '#08182c');
  ctx.fillStyle = interior;
  ctx.beginPath();
  ctx.roundRect(L.x, L.y, L.w, L.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,122,0.18)';
  ctx.lineWidth = 2;
  for (let x = L.x + 76; x < L.x + L.w; x += 76) {
    ctx.beginPath();
    ctx.moveTo(x, L.y + 8);
    ctx.lineTo(x, L.y + L.h - 8);
    ctx.stroke();
  }

  // Striped awning with scalloped edge.
  for (let i = 0; i < 16; i++) {
    const x = 48 + i * 74;
    ctx.fillStyle = i % 2 ? '#d8b46e' : '#0f6f6a';
    ctx.beginPath();
    ctx.moveTo(x, 58);
    ctx.lineTo(x + 76, 58);
    ctx.lineTo(x + 68, 116);
    ctx.quadraticCurveTo(x + 38, 132, x + 8, 116);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(48, 108, 1184, 8);

  // Hanging lanterns at the posts.
  for (const x of [66, 1214]) {
    const glow = ctx.createRadialGradient(x, 154, 2, x, 154, 72);
    glow.addColorStop(0, 'rgba(255,214,130,0.72)');
    glow.addColorStop(1, 'rgba(255,192,92,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 72, 82, 144, 144);
    ctx.fillStyle = '#2c1c11';
    ctx.fillRect(x - 2, 112, 4, 22);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.ellipse(x, 154, 12, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1c11';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 14, 134, 28, 40);
  }

  text(ctx, 'THE TACKLE STALL', 92, 158, 30, '#ffd27a', 'left', 800);
  panel(ctx, 846, 122, 340, 46, 'rgba(6, 16, 32, 0.92)');
  text(ctx, 'DAY’S WORTH', 866, 151, 16, '#8fc7dc', 'left', 800);
  text(ctx, gold + ' coins', 1166, 154, 26, '#ffd27a', 'right', 800);

  const cols = [
    { kind: 'rod', title: 'RODS · CAST FARTHER', list: shop.rods },
    { kind: 'line', title: 'LINES · HOLD THE DUEL', list: shop.lines },
    { kind: 'lure', title: 'LURES · CALL FAMILIES', list: shop.lures },
  ];
  cols.forEach((col, ci) => {
    const cx = L.columnsX[ci];
    text(ctx, col.title, cx, 188, 17, '#ffe9a8', 'left', 800);
    col.list.forEach((item, i) => {
      const iy = L.itemsY + i * (L.cardH + L.gap);
      const equipped = (col.kind === 'rod' && shop.rod === i)
        || (col.kind === 'line' && shop.line === i)
        || (col.kind === 'lure' && shop.lure === i);
      const affordable = item.owned || gold >= item.price;
      ctx.fillStyle = equipped ? 'rgba(255,210,122,0.2)' : 'rgba(224,240,255,0.075)';
      ctx.beginPath();
      ctx.roundRect(cx, iy, L.cardW, L.cardH, 9);
      ctx.fill();
      ctx.strokeStyle = equipped ? '#ffd27a' : 'rgba(190,220,240,0.3)';
      ctx.lineWidth = equipped ? 3 : 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(4,14,28,0.58)';
      ctx.beginPath();
      ctx.roundRect(cx + 8, iy + 7, 76, 52, 7);
      ctx.fill();
      drawGearIcon(ctx, col.kind, i, cx + 46, iy + 33);
      text(ctx, item.name, cx + 96, iy + 23, 18, equipped ? '#ffd27a' : '#ffffff', 'left', 800);
      text(ctx, shopEffect(col.kind, item), cx + 96, iy + 43, 16, '#9fc6d8');
      const price = item.price === 0 ? 'FREE' : item.price + ' c';
      const state = equipped ? 'EQUIPPED' : item.owned ? 'OWNED' : affordable ? price + ' · BUY' : price + ' · NEED ' + (item.price - gold);
      text(ctx, state, cx + L.cardW - 14, iy + 61, 16,
        equipped ? '#ffd27a' : affordable ? '#62e3a4' : '#ff8a80', 'right', 800);
    });
  });

  // Counter, equipped loadout and close hint.
  ctx.fillStyle = '#3a2718';
  ctx.fillRect(70, 610, 1140, 38);
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(70, 610, 1140, 8);
  text(ctx, shop.rods[shop.rod].name + '  ·  ' + shop.lines[shop.line].name + '  ·  ' + shop.lures[shop.lure].name,
    92, 596, 18, '#e8f2ff', 'left', 800);
  text(ctx, 'Click to buy / equip · B close', 1186, 596, 16, '#8fc7dc', 'right');

  // Crates in front of the counter, kept to the edges.
  for (const [x, y, s] of [[18, 612, 58], [1200, 606, 64]]) {
    ctx.fillStyle = '#5d3e22';
    ctx.fillRect(x, y, s, s * 0.78);
    ctx.strokeStyle = '#2e1d10';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, s - 4, s * 0.78 - 4);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + s * 0.78 - 2);
    ctx.lineTo(x + s - 2, y + 2);
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + s - 2, y + s * 0.78 - 2);
    ctx.stroke();
  }
}

export function drawDawn(ctx, view, summary) {
  ctx.fillStyle = 'rgba(4, 9, 24, 0.58)';
  ctx.fillRect(0, 60, view.W, view.H - 60);
  const x = 300;
  const y = 118;
  const w = 680;
  const h = 462;
  ctx.fillStyle = '#4a301c';
  ctx.beginPath();
  ctx.roundRect(x - 7, y - 7, w + 14, h + 14, 13);
  ctx.fill();
  panel(ctx, x, y, w, h, 'rgba(9, 22, 42, 0.97)');
  text(ctx, 'DAWN — DAY ' + summary.dayNumber + ' ENDS', x + 38, y + 56, 30, '#ffd27a', 'left', 800);
  text(ctx, summary.moonLabel, x + 38, y + 88, 18, '#8fc7dc');
  text(ctx, 'DAY TOTAL', x + 38, y + 142, 16, '#8fc7dc', 'left', 800);
  text(ctx, summary.total + ' coins', x + 38, y + 192, 48, '#ffd27a', 'left', 800);
  text(ctx, summary.catches + ' catches · ' + summary.speciesSeen + ' / ' + summary.totalSpecies + ' species seen', x + 38, y + 248, 21, '#f4f1e6');
  text(ctx, 'Best catch: ' + summary.bestName, x + 38, y + 296, 21, '#ffffff', 'left', 800);
  text(ctx, summary.bestWeight.toFixed(1) + ' kg · ' + summary.bestPrice + ' coins', x + 38, y + 328, 18, '#8fc7dc');
  text(ctx, summary.missedLegendary ? 'A legend rose tonight — and got away.' : 'The ledger is inked. The tide will turn again.',
    x + 38, y + 378, 20, summary.missedLegendary ? '#ff8a80' : '#ffe9a8');
  text(ctx, 'Press ENTER for one more night', x + w / 2, y + h - 30, 22, '#ffd27a', 'center', 800);
}
