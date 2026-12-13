// render/hud.js — tide clock, panels, ledger UI. All text is 16px or larger,
// high contrast, and every panel sits on sky or wood — never floating mid-water.

export function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(8, 16, 34, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.55)';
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

// Top bar over the sky: title, tide clock, moon phase, day, gold.
export function drawTopBar(ctx, view, env) {
  const { W } = view;
  ctx.fillStyle = 'rgba(6, 12, 30, 0.82)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(0, 64, W, 3);
  text(ctx, 'MOONWAKE', 24, 42, 30, '#ffd27a', 'left', 800);
  // Tide clock: a dial with a needle for the height, plus rising/falling.
  const cx = 330;
  const cy = 32;
  ctx.strokeStyle = '#9ec5e8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 22, Math.PI, 0);
  ctx.stroke();
  const frac = env.tideHeight / 100;
  const ang = Math.PI + frac * Math.PI;
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
  ctx.stroke();
  text(ctx, 'TIDE ' + (env.tideRising ? 'RISING' : 'FALLING') + ' ' + Math.round(env.tideHeight), cx + 34, 40, 18, '#e8f2ff');
  text(ctx, env.tideBand.toUpperCase() + ' TIDE', cx + 34, 58, 16, '#9ec5e8');
  // Moon phase.
  text(ctx, env.moonLabel, 640, 40, 20, '#f4f1e6', 'center');
  text(ctx, env.zoneName.toUpperCase(), 640, 60, 16, '#ffd27a', 'center');
  // Day + gold, right side.
  text(ctx, 'DAY ' + env.dayNumber, W - 260, 40, 20, '#e8f2ff', 'left');
  text(ctx, env.gold + ' coins', W - 260, 60, 16, '#ffd27a', 'left');
}

// Ledger panel on the right pier: counted catches, weights, prices, day total.
export function drawLedgerPanel(ctx, view, ledger, dayTotalValue, highlight) {
  const p = view.pierR;
  const x = p.x + 14;
  const y = view.water.y + 12;
  const w = p.w - 28;
  const h = 420;
  panel(ctx, x, y, w, h, 'rgba(10, 18, 38, 0.92)');
  text(ctx, 'LEDGER', x + 16, y + 34, 24, '#ffd27a', 'left', 800);
  text(ctx, 'the day’s worth', x + 16, y + 56, 16, '#9ec5e8');
  let yy = y + 92;
  const shown = ledger.catches.slice(-4);
  if (shown.length === 0) {
    text(ctx, 'No catch yet.', x + 16, yy, 18, '#e8f2ff');
    text(ctx, 'Cast and read the water.', x + 16, yy + 26, 16, '#9ec5e8');
    yy += 60;
  }
  for (let i = 0; i < shown.length; i++) {
    const c = shown[i];
    const isLast = i === shown.length - 1 && highlight;
    text(ctx, c.name, x + 16, yy, 18, isLast ? '#ffd27a' : '#f4f1e6');
    text(ctx, c.weightKg.toFixed(1) + ' kg', x + 16, yy + 22, 16, '#9ec5e8');
    text(ctx, c.price + ' c', x + w - 16, yy, 20, '#ffd27a', 'right');
    yy += 52;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 16, yy - 14);
    ctx.lineTo(x + w - 16, yy - 14);
    ctx.stroke();
  }
  // Day total in big numerals.
  const ty = y + h - 84;
  ctx.fillStyle = 'rgba(255, 210, 122, 0.14)';
  ctx.fillRect(x + 10, ty - 30, w - 20, 74);
  text(ctx, 'DAY TOTAL', x + 16, ty, 16, '#ffd27a');
  text(ctx, dayTotalValue + ' coins', x + 16, ty + 34, 32, '#ffd27a', 'left', 800);
  text(ctx, ledger.catches.length + ' caught · ' + ledger.seenIds.length + ' species seen', x + 16, y + h - 14, 16, '#9ec5e8');
}

// Line-tension gauge on the left pier, next to the rod.
export function drawTensionGauge(ctx, view, duel) {
  const x = view.pierL.x + 18;
  const y = view.water.y + 330;
  const w = view.pierL.w - 36;
  const h = 26;
  text(ctx, 'LINE', x, y - 10, 16, '#f4f1e6');
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  const frac = Math.max(0, Math.min(1, duel.tension / duel.tolerance));
  ctx.fillStyle = duelColor(frac);
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, (w - 4) * frac, h - 4, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.stroke();
  text(ctx, frac < 0.55 ? 'HOLDING' : frac < 0.8 ? 'STRAINING' : 'ABOUT TO SNAP', x, y + h + 22, 16, duelColor(frac));
}

export function duelColor(frac) {
  if (frac < 0.55) return '#f4f1e6';
  if (frac < 0.8) return '#ffb703';
  return '#ff3b30';
}

// Fish stamina arc drawn near the fish, in the water but attached to it.
export function drawStaminaArc(ctx, fishX, fishY, fishSize, staminaFrac, name) {
  const r = Math.min(fishSize * 0.75 + 26, 120);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(fishX, fishY, r, -Math.PI * 0.85, Math.PI * 0.85);
  ctx.stroke();
  ctx.strokeStyle = staminaFrac > 0.5 ? '#7fe0a8' : staminaFrac > 0.25 ? '#ffb703' : '#ff3b30';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(fishX, fishY, r, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 1.7 * staminaFrac);
  ctx.stroke();
  text(ctx, name.toUpperCase(), fishX, fishY - r - 12, 18, '#ffffff', 'center', 800);
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('STAMINA', fishX, fishY + r + 22);
}

// Behavior hint while a shadow reads the lure.
export function drawBehaviorHint(ctx, view, hint, x, y) {
  const w = 430;
  const px = Math.max(view.water.x + 8, Math.min(x - w / 2, view.water.x + view.water.w - w - 8));
  const py = Math.max(view.water.y + 10, y - 64);
  panel(ctx, px, py, w, 44, 'rgba(8, 16, 34, 0.85)');
  text(ctx, hint, px + 16, py + 29, 17, '#ffe9a8');
}

// Zone tabs on the bottom deck strip.
export function drawZoneTabs(ctx, view, zoneId, tideBand) {
  const y = view.deck.y + 14;
  const zones = ['1 · LANTERN SHALLOWS', '2 · CORAL DROP', '3 · DEEP CHANNEL'];
  let x = 24;
  for (let i = 0; i < 3; i++) {
    const w = 250;
    const active = zoneId === i;
    ctx.fillStyle = active ? '#ffd27a' : 'rgba(10, 18, 38, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 44, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 210, 122, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, zones[i], x + w / 2, y + 29, 16, active ? '#1a2438' : '#f4f1e6', 'center');
    x += w + 14;
  }
  text(ctx, 'B shop · M mute · R new day', 1080, y + 29, 16, '#e8f2ff', 'right');
}

// Hint line for the current mode, on the deck.
export function drawModeHint(ctx, view, str) {
  text(ctx, str, 24, view.deck.y + 72, 16, '#9ec5e8');
}

// Title screen over the whole frame.
export function drawTitle(ctx, view, env) {
  ctx.fillStyle = 'rgba(4, 8, 22, 0.55)';
  ctx.fillRect(0, 0, view.W, view.H);
  text(ctx, 'MOONWAKE', view.W / 2, 250, 84, '#ffd27a', 'center', 800);
  text(ctx, 'night-tide angler', view.W / 2, 300, 28, '#e8f2ff', 'center');
  text(ctx, '3 tide zones · 28 species · 12 gear upgrades', view.W / 2, 348, 22, '#ffe9a8', 'center');
  text(ctx, 'The tide and the moon decide what bites. Read the shadow,', view.W / 2, 400, 20, '#f4f1e6', 'center');
  text(ctx, 'the rhythm and the pull — then win the duel, don’t mash it.', view.W / 2, 428, 20, '#f4f1e6', 'center');
  text(ctx, 'Click the water to cast · Space to hook · Hold mouse to reel', view.W / 2, 486, 20, '#9ec5e8', 'center');
  text(ctx, 'Press ENTER or click to begin the night', view.W / 2, 540, 24, '#ffd27a', 'center', 800);
}

// Shop panel: gear tiers on the deck.
export function drawShop(ctx, view, shop, gold) {
  ctx.fillStyle = 'rgba(4, 8, 22, 0.72)';
  ctx.fillRect(0, 0, view.W, view.H);
  const x = 90;
  const y = 96;
  const w = view.W - 180;
  const h = 556;
  panel(ctx, x, y, w, h, 'rgba(12, 20, 42, 0.96)');
  text(ctx, 'THE TACKLE STALL', x + 28, y + 46, 30, '#ffd27a', 'left', 800);
  text(ctx, 'Spending power: ' + gold + ' coins  (the day’s worth, so far)', x + 28, y + 76, 18, '#e8f2ff');
  text(ctx, 'Click an item to buy or equip · B to close', x + w - 28, y + 46, 16, '#9ec5e8', 'right');
  const cols = [
    { kind: 'rod', title: 'RODS — cast farther', list: shop.rods },
    { kind: 'line', title: 'LINES — hold more tension', list: shop.lines },
    { kind: 'lure', title: 'LURES — call new families', list: shop.lures },
  ];
  let cx = x + 28;
  const cw = (w - 56 - 2 * 24) / 3;
  for (const col of cols) {
    text(ctx, col.title, cx, y + 116, 18, '#ffe9a8');
    let iy = y + 136;
    for (let i = 0; i < col.list.length; i++) {
      const item = col.list[i];
      const equipped = (col.kind === 'rod' && shop.rod === i) || (col.kind === 'line' && shop.line === i) || (col.kind === 'lure' && shop.lure === i);
      const affordable = item.owned || gold >= item.price;
      ctx.fillStyle = equipped ? 'rgba(255, 210, 122, 0.22)' : 'rgba(255, 255, 255, 0.06)';
      ctx.beginPath();
      ctx.roundRect(cx, iy, cw, 70, 8);
      ctx.fill();
      ctx.strokeStyle = equipped ? '#ffd27a' : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, item.name, cx + 12, iy + 24, 18, equipped ? '#ffd27a' : '#f4f1e6');
      text(ctx, item.desc, cx + 12, iy + 46, 16, '#9ec5e8');
      const price = item.price === 0 ? 'FREE' : item.price + ' c';
      const state = equipped ? 'EQUIPPED' : item.owned ? 'OWNED' : affordable ? price + ' — BUY' : price + ' — need ' + (item.price - gold);
      text(ctx, state, cx + 12, iy + 66, 16, equipped ? '#ffd27a' : affordable ? '#7fe0a8' : '#ff8a80');
      iy += 80;
    }
    cx += cw + 24;
  }
  text(ctx, 'Rod: ' + shop.rods[shop.rod].name + '  ·  Line: ' + shop.lines[shop.line].name + '  ·  Lure: ' + shop.lures[shop.lure].name, x + 28, y + h - 16, 18, '#e8f2ff');
}

// Dawn summary panel.
export function drawDawn(ctx, view, summary) {
  ctx.fillStyle = 'rgba(6, 10, 28, 0.78)';
  ctx.fillRect(0, 0, view.W, view.H);
  const x = 290;
  const y = 120;
  const w = 700;
  const h = 480;
  panel(ctx, x, y, w, h, 'rgba(12, 20, 42, 0.96)');
  text(ctx, 'DAWN — DAY ' + summary.dayNumber + ' ENDS', x + 36, y + 52, 30, '#ffd27a', 'left', 800);
  text(ctx, summary.moonLabel, x + 36, y + 82, 18, '#9ec5e8');
  let yy = y + 140;
  text(ctx, 'Day total', x + 36, yy, 18, '#9ec5e8');
  text(ctx, summary.total + ' coins', x + 36, yy + 44, 44, '#ffd27a', 'left', 800);
  yy += 96;
  text(ctx, summary.catches + ' catches · ' + summary.speciesSeen + ' / ' + summary.totalSpecies + ' species seen', x + 36, yy, 20, '#f4f1e6');
  yy += 40;
  text(ctx, 'Best catch: ' + summary.bestName + ' — ' + summary.bestWeight.toFixed(1) + ' kg, ' + summary.bestPrice + ' coins', x + 36, yy, 20, '#f4f1e6');
  yy += 40;
  if (summary.missedLegendary) text(ctx, 'A legend rose tonight — and got away.', x + 36, yy, 20, '#ff8a80');
  else text(ctx, 'The ledger is inked. The tide will turn again.', x + 36, yy, 20, '#ffe9a8');
  text(ctx, 'Press ENTER for one more night', x + w / 2, y + h - 28, 22, '#ffd27a', 'center', 800);
}
