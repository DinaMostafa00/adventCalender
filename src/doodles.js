// Animated pixel doodles (looping scenes) for the 'doodle' doors.
import { rect, text, C } from './engine/engine.js';
import { drawSprite } from './pixel.js';

const W = 240;
const H = 160;

const BULBS = [C.r, C.y, C.B, C.l, C.p];

function note(ctx, x, y, color) {
  rect(ctx, x, y + 6, 4, 3, color);
  rect(ctx, x + 3, y, 1, 8, color);
  rect(ctx, x + 3, y, 4, 2, color);
}

const SCENES = {
  catLights(ctx, t) {
    rect(ctx, 0, 0, W, H, C.v);
    for (let x = 0; x < W; x += 20) rect(ctx, x, 0, 10, 120, 'rgba(0,0,0,.12)');
    rect(ctx, 0, 120, W, 40, C.b);
    rect(ctx, 0, 120, W, 3, C.o);
    // window with snow
    rect(ctx, 20, 20, 50, 46, C.k); rect(ctx, 24, 24, 42, 38, C.n);
    for (let i = 0; i < 8; i++) rect(ctx, 26 + ((i * 13) % 38), 24 + ((i * 17 + Math.floor(t * 20)) % 36), 1, 1, C.w);
    rect(ctx, 44, 24, 2, 38, C.k); rect(ctx, 24, 42, 42, 2, C.k);
    const tail = Math.sin(t * 6) * 0.15;
    drawSprite(ctx, 'cat', 130, 92, { scale: 5, rotate: tail });
    // tangled lights: wire loops around the cat
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * Math.PI * 6;
      const x = 130 + Math.cos(a) * (34 - i * 0.12) + Math.sin(a * 0.5) * 6;
      const y = 60 + i * 0.85 + Math.sin(a) * 8;
      rect(ctx, x, y, 2, 2, C.t);
      if (i % 5 === 0) {
        const on = (Math.floor(t * 4) + i / 5) % 2 === 0;
        rect(ctx, x - 1, y - 1, 4, 4, on ? BULBS[(i / 5) % BULBS.length] : C.e);
      }
    }
    // blink
    if (Math.floor(t * 10) % 30 === 0) rect(ctx, 113, 78, 50, 5, C.d);
    text(ctx, '?!', 172, 40 + Math.round(Math.sin(t * 8)), { size: 12, color: C.y });
  },

  penguinSkate(ctx, t) {
    const T = t % 4.2;
    rect(ctx, 0, 0, W, H, C.n);
    for (let i = 0; i < 20; i++) rect(ctx, (i * 53) % W, (i * 29) % 60, 1, 1, C.w);
    // rink
    rect(ctx, 0, 90, W, 70, C.c);
    rect(ctx, 0, 90, W, 3, C.w);
    for (let i = 0; i < 6; i++) rect(ctx, 20 + i * 40, 110 + (i % 2) * 20, 18, 1, C.w);
    // boards
    rect(ctx, 0, 80, W, 10, C.r); rect(ctx, 0, 80, W, 2, C.w);
    let x; let y = 100; let rot = 0; let lying = false;
    if (T < 1.6) { x = -20 + (T / 1.6) * 140; rot = Math.sin(T * 12) * 0.25; }
    else if (T < 2.3) { const k = (T - 1.6) / 0.7; x = 120 + k * 50; rot = k * Math.PI * 2.5; y = 100 - Math.sin(k * Math.PI) * 26; }
    else { x = 170; rot = Math.PI / 2; y = 108; lying = true; }
    // skid marks
    for (let sx = 0; sx < Math.min(x, 170); sx += 6) rect(ctx, sx, 118, 4, 1, C.S);
    drawSprite(ctx, 'penguin', x, y, { scale: 3, rotate: rot });
    if (lying) {
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + (i * Math.PI * 2) / 3;
        drawSprite(ctx, 'star', 170 + Math.cos(a) * 18, 88 + Math.sin(a) * 5);
      }
      text(ctx, 'OOF.', 120, 40, { size: 12, color: C.y });
    } else if (T > 0.3 && T < 1.6) text(ctx, 'WHEEE!', 70, 40, { size: 10, color: C.w });
  },

  santaTreadmill(ctx, t) {
    rect(ctx, 0, 0, W, H, C.t);
    for (let x = 0; x < W; x += 24) rect(ctx, x, 0, 12, 112, 'rgba(0,0,0,.1)');
    rect(ctx, 0, 112, W, 48, C.e);
    // treadmill
    rect(ctx, 50, 112, 150, 14, C.k);
    for (let x = 0; x < 150; x += 12) rect(ctx, 50 + ((x - t * 90) % 150 + 150) % 150, 114, 6, 2, C.d);
    rect(ctx, 186, 56, 6, 58, C.d);
    rect(ctx, 170, 50, 36, 18, C.k);
    text(ctx, `${Math.floor(t * 7) % 1000}`, 188, 55, { color: C.l, shadow: null });
    const bob = Math.abs(Math.sin(t * 10)) * 4;
    drawSprite(ctx, 'santa', 120, 82 - bob, { scale: 4, flip: Math.floor(t * 5) % 2 === 0 });
    // sweat drops
    for (let i = 0; i < 3; i++) {
      const k = (t * 1.5 + i / 3) % 1;
      rect(ctx, 100 - k * 30, 50 + k * 20 - Math.sin(k * Math.PI) * 10, 2, 3, C.c);
    }
    text(ctx, 'KCAL', 188, 40, { color: C.y });
    // mince pie on the floor, out of reach
    rect(ctx, 14, 124, 22, 8, C.o); rect(ctx, 14, 122, 22, 3, C.y);
  },

  bearDance(ctx, t) {
    rect(ctx, 0, 0, W, H, C.k);
    // disco spots
    for (let i = 0; i < 5; i++) {
      const x = 120 + Math.sin(t * 1.3 + i * 1.7) * 100;
      const y = 60 + Math.cos(t * 1.1 + i) * 40;
      ctx.globalAlpha = 0.35;
      rect(ctx, x - 14, y - 14, 28, 28, BULBS[i]);
      ctx.globalAlpha = 1;
    }
    // disco ball
    rect(ctx, 119, 0, 2, 14, C.S);
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) rect(ctx, 112 + xx * 4, 14 + yy * 4, 3, 3, (xx + yy + Math.floor(t * 6)) % 2 ? C.w : C.S);
    // floor tiles
    for (let i = 0; i < 8; i++) rect(ctx, i * 30, 130, 30, 30, (i + Math.floor(t * 3)) % 2 ? C.v : C.u);
    const frame = Math.floor(t * 2.8) % 2;
    drawSprite(ctx, frame ? 'bear2' : 'bear', 120, 98 - frame * 3, { scale: 5, flip: Math.floor(t * 1.4) % 2 === 0 });
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.6 + i / 3) % 1;
      note(ctx, 40 + i * 70 + Math.sin(k * 8) * 6, 110 - k * 90, [C.y, C.p, C.c][i]);
    }
  },
};

export function mountDoodle(container, scene) {
  const draw = SCENES[scene];
  if (!draw) throw new Error(`Unknown doodle ${scene}`);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  canvas.className = 'doodle-canvas';
  canvas.setAttribute('role', 'img');
  container.append(canvas);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  const t0 = performance.now();
  const loop = (now) => {
    draw(ctx, (now - t0) / 1000);
    if (!still) raf = requestAnimationFrame(loop);
  };
  document.fonts.load('8px "Press Start 2P"').finally(() => { raf = requestAnimationFrame(loop); });
  return () => cancelAnimationFrame(raf);
}
