// Tiny shared canvas engine: low-res pixel canvas, game loop, pointer + keyboard input, helpers.
import { PALETTE } from '../pixel.js';

export const C = PALETTE;
export const FONT = '"Press Start 2P", monospace';

export function createEngine(container, { width = 240, height = 320 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.className = 'game-canvas';
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'application');
  container.append(canvas);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const input = {
    x: width / 2, y: height / 2,
    down: false,
    pressed: false,      // pointer went down this frame
    released: false,
    keys: new Set(),
    keysPressed: new Set(),
    swipe: null,         // 'left' | 'right' | 'up' | 'down' this frame
    key(k) { return this.keys.has(k); },
    keyPressed(...ks) { return ks.some((k) => this.keysPressed.has(k)); },
    anyPress() { return this.pressed || this.keyPressed(' ', 'Enter'); },
  };

  let swipeStart = null;
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    input.x = ((e.clientX - r.left) / r.width) * width;
    input.y = ((e.clientY - r.top) / r.height) * height;
  };
  const onDown = (e) => {
    toLocal(e);
    input.down = true;
    input.pressed = true;
    swipeStart = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const onMove = (e) => toLocal(e);
  const onUp = (e) => {
    toLocal(e);
    input.down = false;
    input.released = true;
    if (swipeStart) {
      const dx = e.clientX - swipeStart.x;
      const dy = e.clientY - swipeStart.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
        input.swipe = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      }
    }
    swipeStart = null;
  };
  const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter', 'a', 's', 'd', 'w', 'r'];
  const onKeyDown = (e) => {
    // Only steal keys when the game canvas has focus, so BACK / ✕ buttons keep working.
    if (e.target !== canvas) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (GAME_KEYS.includes(k)) e.preventDefault();
    if (!input.keys.has(k)) input.keysPressed.add(k);
    input.keys.add(k);
  };
  const onKeyUp = (e) => input.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let raf = 0;
  let running = false;
  let last = 0;

  function start(update, draw) {
    running = true;
    last = performance.now();
    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      draw(ctx);
      input.pressed = false;
      input.released = false;
      input.swipe = null;
      input.keysPressed.clear();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  function destroy() {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.remove();
  }

  return { canvas, ctx, input, width, height, start, destroy };
}

/* ---------- Drawing helpers ---------- */

export function text(ctx, str, x, y, { size = 8, color = C.w, align = 'center', shadow = C.k } = {}) {
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const px = Math.round(x);
  const py = Math.round(y);
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(str, px + 1, py + 1);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, px, py);
}

/** Word-wrap text into lines that fit `maxWidth`. */
export function wrap(ctx, str, maxWidth, size = 8) {
  ctx.font = `${size}px ${FONT}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Chunky pixel panel with border. */
export function panel(ctx, x, y, w, h, { fill = C.k, border = C.d } = {}) {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, border);
  rect(ctx, x, y, w, h, fill);
}

export function nightSky(ctx, w, h, t = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, C.k);
  g.addColorStop(1, C.n);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // twinkling stars (deterministic positions)
  for (let i = 0; i < 26; i++) {
    const sx = (i * 97) % w;
    const sy = (i * 53) % Math.floor(h * 0.6);
    if ((Math.floor(t * 2) + i) % 5 !== 0) rect(ctx, sx, sy, 1, 1, i % 3 ? C.S : C.w);
  }
}

/* ---------- Particles ---------- */
export function particles() {
  const list = [];
  return {
    burst(x, y, n = 10, colors = [C.y, C.w, C.r], speed = 70) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = speed * (0.4 + Math.random() * 0.8);
        list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: 0.5 + Math.random() * 0.5, color: colors[i % colors.length], size: Math.random() < 0.3 ? 3 : 2 });
      }
    },
    update(dt, gravity = 120) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += gravity * dt; p.life -= dt;
        if (p.life <= 0) list.splice(i, 1);
      }
    },
    draw(ctx) { for (const p of list) rect(ctx, p.x, p.y, p.size, p.size, p.color); },
    get count() { return list.length; },
  };
}

/* ---------- Floating score text ("+1", "MISS") ---------- */
export function floaters() {
  const list = [];
  return {
    add(x, y, txt, color = C.w, life = 0.7) { list.push({ x, y, txt, color, life }); },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        list[i].y -= 28 * dt; list[i].life -= dt;
        if (list[i].life <= 0) list.splice(i, 1);
      }
    },
    draw(ctx) { for (const f of list) text(ctx, f.txt, f.x, f.y, { color: f.color }); },
  };
}

/* ---------- Math ---------- */
export const rand = (a, b) => a + Math.random() * (b - a);
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hitBox = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
