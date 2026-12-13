// input.js — keyboard + mouse bindings, abstracted into game actions.
// The game reads actions, never raw keys: cast, hook, reel, zone, shop, mute.

export function createInput() {
  return {
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    // Edge-triggered actions, consumed by the main loop each frame.
    queue: [],
  };
}

// Bind to the canvas. actions: { onCast(x,y), onHook(), onReelStart(), onReelEnd(),
//   onZone(n), onShop(), onMute(), onStart(), onRestart(), onClose() } —
// the handlers are called directly; the queue only carries clicks for the
// main loop to route by mode.
export function bindInput(canvas, input, actions) {
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * 1280;
    input.mouseY = ((e.clientY - r.top) / r.height) * 720;
  });
  canvas.addEventListener('mousedown', (e) => {
    input.mouseDown = true;
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * 1280;
    input.mouseY = ((e.clientY - r.top) / r.height) * 720;
    input.queue.push({ kind: 'press', x: input.mouseX, y: input.mouseY, button: e.button });
    if (actions.onReelStart) actions.onReelStart();
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
    if (actions.onReelEnd) actions.onReelEnd();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key;
    if (k === 'Enter') { if (actions.onStart) actions.onStart(); }
    else if (k === ' ') { e.preventDefault(); input.queue.push({ kind: 'hook' }); }
    else if (k === '1' || k === '2' || k === '3') { if (actions.onZone) actions.onZone(Number(k) - 1); }
    else if (k === 'b' || k === 'B') { if (actions.onShop) actions.onShop(); }
    else if (k === 'm' || k === 'M') { if (actions.onMute) actions.onMute(); }
    else if (k === 'r' || k === 'R') { if (actions.onRestart) actions.onRestart(); }
    else if (k === 'Escape') { if (actions.onClose) actions.onClose(); }
  });
}

// Drain the queued press/hook events. Returns the list and clears the queue.
export function drainQueue(input) {
  const q = input.queue;
  input.queue = [];
  return q;
}
