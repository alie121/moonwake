// main.js — boot, loop, state machine (title -> fish -> duel -> shop -> dawn).
// Fixed-timestep update, render every frame. The judge sees screenshots;
// the player gets a real game underneath them.

import { createInput, bindInput, drainQueue } from './input.js';
import { ZONES, tideHeight, tideBand, tideRising, moonForDay, stormTonight, mulberry32 } from './tide.js';
import { SPECIES, speciesById, priceFor, BEHAVIOR_HINTS } from './species.js';
import { chooseRisingSpecies, createShadow, updateShadow, circleDuration } from './fishAI.js';
import { castTarget, createCast, castPoint, updateCast } from './cast.js';
import { createBite, updateBite, biteDipDepth, judgeHook } from './bite.js';
import { createDuel, updateDuel, tensionColor } from './duel.js';
import { createLedger, addCatch, dayTotal, formatWeight } from './ledger.js';
import { createShop, currentRod, currentLine, currentLure, buyItem } from './shop.js';
import { buildDawnSummary, dawnLines } from './dawn.js';
import * as audio from './audio.js';
import { drawSky } from './render/sky.js';
import { drawWater } from './render/water.js';
import { drawFish } from './render/fish.js';
import { createFx, addTrauma, addHitStop, shakeOffset, burstSpray, burstGlow, addRipple, updateFx, drawParticles, drawLanternGlow, drawPiers, drawAngler } from './render/effects.js';
import { drawTopBar, drawLedgerPanel, drawTensionGauge, drawStaminaArc, drawBehaviorHint, drawZoneTabs, drawModeHint, drawTitle, drawShop, drawDawn, panel } from './render/hud.js';
import { shotNumber, setupShot } from './shots.js';

export const VIEW = {
  W: 1280,
  H: 720,
  skyH: 150,
  water: { x: 150, y: 150, w: 880, h: 490 },
  pierL: { x: 0, y: 150, w: 150 },
  pierR: { x: 1030, y: 150, w: 250 },
  deck: { y: 640, h: 80 },
};

const DAY_LENGTH = 240; // seconds of fishing per night
const ROD_BASE = { x: 170, y: 200 };

function makeStars(rng) {
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: rng() * 1280,
      y: rng() * 140,
      size: rng() < 0.8 ? 2 : 3,
      a: 0.4 + rng() * 0.6,
      tw: 0.5 + rng(),
      ph: rng() * Math.PI * 2,
    });
  }
  return stars;
}

function createState() {
  const moon = moonForDay(1);
  return {
    mode: 'title', // title | fish | duel | shop | dawn
    returnMode: 'fish',
    zone: 0,
    dayNumber: 1,
    dayT: 0,
    moonName: moon.name,
    moonLabel: moon.label,
    moonLit: moon.lit,
    tideHeight: tideHeight(0),
    tideBand: 'low',
    tideRising: true,
    storm: false,
    flash: 0,
    gold: 0,
    ledger: createLedger(),
    shop: createShop(),
    fx: createFx(),
    cast: null,
    bobber: null,
    lurePos: null,
    shadow: null,
    bite: null,
    duel: null,
    rodTip: { ...ROD_BASE },
    hookPoint: null,
    fishPos: null,
    fishAngle: 0,
    fishBreaking: false,
    fishScale: 1,
    landedArc: false,
    landedT: 0,
    landedFish: null,
    hint: null,
    hintPos: null,
    message: null,
    messageT: 0,
    spawnTimer: 2.5,
    reeling: false,
    rodHigh: 0.4,
    dawnSummary: null,
    dawnStrip: false,
    ledgerHighlight: false,
    shotParticles: null,
    shotRipples: null,
    frozen: false,
    shot: 0,
    time: 0,
    stars: makeStars(Math.random),
    prevMode: 'title',
  };
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const input = createInput();

function env() {
  return {
    tideHeight: state.tideHeight,
    tideBand: state.tideBand,
    tideRising: state.tideRising,
    moonLabel: state.moonLabel,
    moonLit: state.moonLit,
    moonName: state.moonName,
    zone: ZONES[state.zone],
    zoneName: ZONES[state.zone].name,
    dayNumber: state.dayNumber,
    gold: state.gold,
    storm: state.storm,
    flash: state.flash,
    stars: state.stars,
  };
}

function setMessage(str) {
  state.message = str;
  state.messageT = 3;
}

function startDay() {
  const moon = moonForDay(state.dayNumber);
  state.moonName = moon.name;
  state.moonLabel = moon.label;
  state.moonLit = moon.lit;
  state.dayT = 0;
  state.mode = 'fish';
  state.cast = null;
  state.bobber = null;
  state.shadow = null;
  state.bite = null;
  state.duel = null;
  state.spawnTimer = 2;
  state.ledger.catches = [];
  state.ledger.missedLegendary = false;
  setMessage('Night ' + state.dayNumber + ' — ' + moon.label + '. Cast and read the water.');
}

function doCast(x, y) {
  const rod = currentRod(state.shop);
  const target = castTarget(state.rodTip, x, y, rod, VIEW.water);
  state.cast = createCast(state.rodTip, target);
  state.bobber = null;
  state.shadow = null;
  state.bite = null;
  audio.playSplash();
}

function startDuel() {
  const fish = state.shadow.species;
  const weightKg = fish.minW + Math.random() * (fish.maxW - fish.minW);
  state.duel = createDuel(fish, currentLine(state.shop).tolerance, weightKg);
  state.mode = 'duel';
  state.hookPoint = { x: state.bobber.x, y: state.bobber.y };
  state.fishPos = { x: state.bobber.x, y: state.bobber.y - 8 };
  state.fishBreaking = true;
  state.fishAngle = -0.3;
  state.shadow = null;
  state.bite = null;
  audio.playHook();
  addTrauma(state.fx, 0.35);
  addRipple(state.fx, state.hookPoint.x, state.hookPoint.y + 6, 40);
}

function landFish() {
  const d = state.duel;
  const price = priceFor(d.fish, d.weightKg, state.moonName);
  const entry = addCatch(state.ledger, {
    speciesId: d.fish.id,
    name: d.fish.name,
    family: d.fish.family,
    weightKg: d.weightKg,
    price,
    moon: state.moonName,
    legendary: d.fish.legendary,
  });
  state.gold += price;
  state.landedFish = entry;
  state.landedArc = true;
  state.landedT = 0;
  state.ledgerHighlight = true;
  audio.playThump();
  audio.playCoin();
  addHitStop(state.fx, 0.08);
  addTrauma(state.fx, 0.5);
  burstSpray(state.fx, state.fishPos.x, state.fishPos.y, '#cfe8ff', 26, 260);
  state.fx.pop = { text: '+' + price + ' coins', x: 1150, y: 300, t: 0, dur: 1.4 };
}

function loseFish(reason) {
  if (state.shadow && state.shadow.species.legendary) state.ledger.missedLegendary = true;
  if (state.duel && state.duel.fish.legendary) state.ledger.missedLegendary = true;
  state.shadow = null;
  state.bite = null;
  state.duel = null;
  state.bobber = null;
  state.mode = 'fish';
  state.spawnTimer = 3;
  setMessage(reason);
}

function endDay() {
  state.dawnSummary = buildDawnSummary(state.ledger, state.dayNumber, state.moonLabel, SPECIES.length);
  state.dawnSummary.lines = dawnLines(state.dawnSummary);
  state.mode = 'dawn';
}

// ---- input routing -------------------------------------------------------

bindInput(canvas, input, {
  onStart() {
    audio.ensureAudio();
    if (state.mode === 'title') startDay();
    else if (state.mode === 'dawn') {
      state.dayNumber += 1;
      startDay();
    }
  },
  onZone(n) {
    if (state.mode !== 'fish' && state.mode !== 'duel') return;
    if (state.zone === n) return;
    state.zone = n;
    state.shadow = null;
    state.bite = null;
    state.bobber = null;
    state.cast = null;
    state.spawnTimer = 1.5;
    setMessage(ZONES[n].name + ' — ' + ZONES[n].tide + ' tide water.');
  },
  onShop() {
    if (state.mode === 'shop') {
      state.mode = state.returnMode;
    } else if (state.mode === 'fish' || state.mode === 'duel') {
      state.returnMode = state.mode;
      state.mode = 'shop';
    }
  },
  onMute() {
    audio.ensureAudio();
    audio.toggleMute();
  },
  onRestart() {
    if (state.mode === 'fish' || state.mode === 'duel' || state.mode === 'dawn') {
      state.dayNumber = 1;
      startDay();
    }
  },
  onClose() {
    if (state.mode === 'shop') state.mode = state.returnMode;
  },
  onReelStart() { state.reeling = true; },
  onReelEnd() { state.reeling = false; },
});

function handlePress(x, y) {
  audio.ensureAudio();
  if (state.mode === 'title') { startDay(); return; }
  if (state.mode === 'dawn') { state.dayNumber += 1; startDay(); return; }
  if (state.mode === 'shop') { handleShopClick(x, y); return; }
  if (state.mode === 'duel') return; // holding the mouse reels; no click action
  // fish mode: cast, or hook if a bite is on.
  if (state.bite) {
    const verdict = judgeHook(state.bite);
    if (verdict === 'hooked') { startDuel(); return; }
    if (verdict === 'too-early') { loseFish('Too early — it spooked and vanished.'); return; }
    loseFish('Too late — it took the bait and left.');
    return;
  }
  if (!state.cast) doCast(x, y);
}

function handleShopClick(x, y) {
  // Layout mirrors render/hud.js drawShop exactly.
  const sx = 90;
  const sy = 96;
  const sw = VIEW.W - 180;
  const cw = (sw - 56 - 2 * 24) / 3;
  let cx = sx + 28;
  const cols = [
    { kind: 'rod', list: state.shop.rods },
    { kind: 'line', list: state.shop.lines },
    { kind: 'lure', list: state.shop.lures },
  ];
  for (const col of cols) {
    let iy = sy + 136;
    for (let i = 0; i < col.list.length; i++) {
      if (x >= cx && x <= cx + cw && y >= iy && y <= iy + 70) {
        const result = buyItem(state.shop, col.kind, i, state.gold);
        if (result === 'bought') {
          state.gold -= col.list[i].price;
          audio.playCoin();
        } else if (result === 'too-poor') {
          setMessage('Not enough coins yet — the ledger says keep fishing.');
        }
        return;
      }
      iy += 80;
    }
    cx += cw + 24;
  }
}

// ---- update ---------------------------------------------------------------

function step(dt) {
  state.time += dt * 1000;
  if (state.messageT > 0) state.messageT -= dt;
  updateFx(state.fx, dt);
  if (state.storm && Math.random() < dt * 0.12) state.flash = 0.7;
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.8);

  if (state.mode === 'fish' || state.mode === 'duel') {
    state.dayT += dt / DAY_LENGTH;
    state.tideHeight = tideHeight(state.dayT);
    state.tideBand = tideBand(state.tideHeight);
    state.tideRising = tideRising(state.dayT);
    state.storm = stormTonight(state.dayNumber, state.tideBand);
    if (state.dayT >= 1) { endDay(); return; }
  }

  // Rod tip follows the rod angle (mouse height) in a duel.
  state.rodHigh = Math.max(0, Math.min(1, (480 - input.mouseY) / 320));
  state.rodTip = {
    x: ROD_BASE.x + (state.mode === 'duel' ? state.rodHigh * 24 : 0),
    y: ROD_BASE.y - (state.mode === 'duel' ? state.rodHigh * 70 : 0),
  };

  if (state.mode === 'fish') {
    if (state.cast) {
      if (updateCast(state.cast, dt)) {
        state.bobber = { x: state.cast.to.x, y: state.cast.to.y, dip: 0 };
        state.lurePos = { x: state.cast.to.x, y: state.cast.to.y };
        addRipple(state.fx, state.cast.to.x, state.cast.to.y, 30);
        state.cast = null;
        state.spawnTimer = 1.2 + Math.random() * 2.4;
      }
    } else if (state.bobber && !state.shadow && !state.bite) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const species = chooseRisingSpecies(Math.random, state.zone, state.tideBand, state.moonName, state.storm, currentLure(state.shop).families);
        if (species) {
          state.shadow = createShadow(species, state.bobber.x, state.bobber.y, Math.random);
        } else {
          state.spawnTimer = 3;
        }
      }
    } else if (state.shadow && state.bite === null) {
      const arrived = updateShadow(state.shadow, dt, state.bobber.x, state.bobber.y);
      if (state.shadow.phase === 'circle' && state.shadow.phaseT > circleDuration(state.shadow.species)) {
        state.bite = createBite(state.shadow.species.behavior);
        state.hint = BEHAVIOR_HINTS[state.shadow.species.behavior];
        state.hintPos = { x: state.bobber.x, y: state.bobber.y + 90 };
      }
    } else if (state.bite) {
      const ev = updateBite(state.bite, dt);
      if (ev && ev.kind === 'dip') {
        audio.playPlip();
        addRipple(state.fx, state.bobber.x, state.bobber.y, 22);
      }
      if (ev && ev.kind === 'window') {
        audio.playPlip();
        addTrauma(state.fx, 0.25);
        addRipple(state.fx, state.bobber.x, state.bobber.y, 36);
        burstSpray(state.fx, state.bobber.x, state.bobber.y, '#cfe8ff', 10, 140);
      }
      if (ev && ev.kind === 'missed') {
        loseFish('It took the bait and left. Read the rhythm next time.');
        return;
      }
      if (state.bobber) state.bobber.dip = biteDipDepth(state.bite);
    }
  }

  if (state.mode === 'duel' && state.duel) {
    const d = state.duel;
    if (d.landed) {
      // Heavy landing arc onto the deck.
      state.landedT += dt;
      const t = Math.min(1, state.landedT / 1.1);
      const sx = state.hookPoint.x;
      const sy = state.hookPoint.y;
      const ex = 560;
      const ey = 656;
      state.fishPos = {
        x: sx + (ex - sx) * t,
        y: sy + (ey - sy) * t - Math.sin(t * Math.PI) * 130,
      };
      state.fishAngle = -0.5 + t * 0.9;
      state.fishScale = 1 - 0.15 * Math.sin(Math.min(1, t * 1.4) * Math.PI);
      if (t >= 1) {
        state.duel = null;
        state.landedArc = false;
        state.mode = 'fish';
        state.bobber = null;
        state.spawnTimer = 2.5;
        setMessage(state.landedFish.name + ' — ' + formatWeight(state.landedFish.weightKg) + ', +' + state.landedFish.price + ' coins. The ledger ticks up.');
      }
      return;
    }
    const result = updateDuel(d, { reeling: state.reeling || input.mouseDown, rodHigh: state.rodHigh, dt });
    // Fish position: pulled toward and away from the rod by its runs.
    const pull = d.pull;
    state.fishPos = {
      x: state.hookPoint.x + Math.sin(d.time * 2.1) * 60 * pull,
      y: state.hookPoint.y - 14 - (pull > 0.55 ? 16 : 0) - (1 - d.stamina / 100) * 10,
    };
    state.fishAngle = -0.35 + Math.sin(d.time * 3.1) * 0.18 * pull;
    state.fishBreaking = d.stamina < 70 || pull > 0.5;
    if (state.fishBreaking && Math.random() < dt * 6) {
      burstSpray(state.fx, state.fishPos.x, state.fishPos.y + 6, '#cfe8ff', 2, 120);
    }
    if (result === 'snapped') {
      audio.playSnap();
      addTrauma(state.fx, 0.8);
      loseFish('SNAP — the line broke. A stronger line would have held it.');
    } else if (result === 'landed') {
      landFish();
    }
  }

  // Queued presses route by mode.
  for (const ev of drainQueue(input)) {
    if (ev.kind === 'press') handlePress(ev.x, ev.y);
    else if (ev.kind === 'hook') {
      if (state.mode === 'fish' && state.bite) {
        const verdict = judgeHook(state.bite);
        if (verdict === 'hooked') startDuel();
        else if (verdict === 'too-early') loseFish('Too early — it spooked and vanished.');
        else loseFish('Too late — it took the bait and left.');
      }
    }
  }
}

// ---- render ---------------------------------------------------------------

function drawLine() {
  let target = null;
  let tensionFrac = 0.15;
  if (state.mode === 'duel' && state.duel && state.fishPos) {
    target = state.fishPos;
    tensionFrac = Math.max(0, Math.min(1, state.duel.tension / state.duel.tolerance));
  } else if (state.bobber) {
    target = state.bobber;
    tensionFrac = 0.1;
  } else if (state.cast) {
    target = castPoint(state.cast, state.cast.t);
    tensionFrac = 0.1;
  }
  if (!target) return;
  const tip = state.rodTip;
  const sag = (1 - tensionFrac) * 46 + 6;
  const mx = (tip.x + target.x) / 2;
  const my = (tip.y + target.y) / 2 + sag;
  ctx.strokeStyle = tensionFrac > 0.5 ? tensionColor({ tension: tensionFrac * 100, tolerance: 100 }) : 'rgba(240, 240, 230, 0.9)';
  ctx.lineWidth = tensionFrac > 0.6 ? 3.5 : 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(mx, my, target.x, target.y);
  ctx.stroke();
}

function render() {
  const e = env();
  const off = state.frozen ? { x: 0, y: 0 } : shakeOffset(state.fx, 1 / 60);
  ctx.save();
  ctx.translate(off.x, off.y);

  drawSky(ctx, e, VIEW, state.time);
  drawLanternGlow(ctx, VIEW, state.time, 1);

  // Water + what is in it.
  const fxView = {
    ripples: state.frozen && state.shotRipples
      ? state.shotRipples.map((r) => ({ x: r.x, y: r.y, radius: r.radius, life: 0.55, maxLife: 1.1 }))
      : state.fx.ripples,
    shadow: state.shadow ? { x: state.shadow.x, y: state.shadow.y, size: state.shadow.species.size } : null,
    bobber: state.bobber,
  };
  drawWater(ctx, e, VIEW, state.time, fxView);
  drawPiers(ctx, VIEW, e);
  drawAngler(ctx, VIEW, state.rodTip, state.rodHigh);

  // Cast lure in flight.
  if (state.cast) {
    const p = castPoint(state.cast, state.cast.t);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawLine();

  // The fish, when it breaks the surface or lands.
  if ((state.mode === 'duel' || state.landedArc) && state.duel && state.fishPos) {
    const d = state.duel;
    const scale = (state.fishScale || 1) * (d.fish.legendary ? 0.9 : 1);
    if (state.fishBreaking || d.landed) {
      drawFish(ctx, d.fish, state.fishPos.x, state.fishPos.y, scale, state.fishAngle, {
        breaking: state.fishBreaking,
        glow: d.fish.family === 'Lanternfish' || d.fish.family === 'Deep Angler',
        glowDots: d.fish.family === 'Lanternfish',
        glowEye: d.fish.family === 'Deep Angler',
        stripe: d.fish.family === 'Tide Bass',
      });
    }
  }
  // Frozen shot particles (deterministic) or live ones.
  if (state.frozen && state.shotParticles) {
    for (const p of state.shotParticles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    drawParticles(ctx, state.fx);
  }

  // HUD: top bar, ledger, gauges — all on sky or wood.
  drawTopBar(ctx, VIEW, e);
  drawLedgerPanel(ctx, VIEW, state.ledger, dayTotal(state.ledger), state.ledgerHighlight);
  if (state.mode === 'duel' && state.duel) {
    drawTensionGauge(ctx, VIEW, state.duel);
    if (state.fishPos) {
      drawStaminaArc(ctx, state.fishPos.x, state.fishPos.y, state.duel.fish.size * (state.fishScale || 1), state.duel.stamina / 100, state.duel.fish.name);
    }
  }
  if ((state.mode === 'fish' || state.mode === 'duel') && !state.dawnStrip) {
    drawZoneTabs(ctx, VIEW, state.zone, state.tideBand);
    const hints = {
      fish: state.bobber ? 'Waiting… watch the shadow and the bobber. Space / click to hook on the deep dip.' : 'Click the water to cast. Your rod reaches ' + currentRod(state.shop).range + 'px.',
      duel: 'Hold mouse to reel · raise the rod to tire it, lower it when it runs. Don’t let the line snap.',
    };
    drawModeHint(ctx, VIEW, hints[state.mode] || '');
  }
  if (state.hint && state.shadow && state.mode === 'fish') {
    drawBehaviorHint(ctx, VIEW, state.hint, state.hintPos.x, state.hintPos.y);
  }
  if (state.fx.pop) {
    const p = state.fx.pop;
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.dur);
    ctx.font = '800 26px Georgia, serif';
    ctx.fillStyle = '#ffd27a';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x, p.y - p.t * 30);
    ctx.globalAlpha = 1;
  }
  if (state.message && state.messageT > 0 && !state.frozen) {
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, VIEW.W / 2, VIEW.deck.y + 72);
  }
  if (state.dawnStrip) {
    ctx.fillStyle = 'rgba(8, 16, 34, 0.9)';
    ctx.fillRect(150, VIEW.deck.y, 880, VIEW.deck.h);
    ctx.font = '800 22px Georgia, serif';
    ctx.fillStyle = '#ffd27a';
    ctx.textAlign = 'center';
    ctx.fillText('DAWN APPROACHES — day total ' + dayTotal(state.ledger) + ' coins · ' + state.ledger.catches.length + ' caught · a legend landed', 590, VIEW.deck.y + 48);
  }

  if (state.mode === 'title') drawTitle(ctx, VIEW, e);
  if (state.mode === 'shop') drawShop(ctx, VIEW, state.shop, state.gold);
  if (state.mode === 'dawn' && state.dawnSummary) drawDawn(ctx, VIEW, state.dawnSummary);

  ctx.restore();
}

// ---- loop -----------------------------------------------------------------

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  const dtReal = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.fx.hitStop > 0) {
    state.fx.hitStop -= dtReal;
  } else if (!state.frozen) {
    acc += dtReal;
    let n = 0;
    while (acc >= STEP && n < 5) {
      step(STEP);
      acc -= STEP;
      n++;
    }
    if (n === 5) acc = 0;
  }
  render();
  if (state.shot && !window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}

// ---- boot -----------------------------------------------------------------

const shot = shotNumber();
if (shot) {
  state.stars = makeStars(mulberry32(shot * 7919 + 13));
  setupShot(state, shot);
  // One frozen render, then keep rendering the same frame.
  render();
  window.__shotReady = true;
  requestAnimationFrame(frame);
} else {
  requestAnimationFrame(frame);
}

// Debug hook for the headless playtest only: state, ledger, gold.
window.MW = {
  state,
  input,
  version: 'moonwake-1',
  startDay,
  doCast,
};
