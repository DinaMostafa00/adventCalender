import { rect, text, particles, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const TOOLS = [
  { name: 'ornament', recolor: null },
  { name: 'ornament', recolor: { r: 'u' } },
  { name: 'ornament', recolor: { r: 'y', v: 'o' } },
  { name: 'bell', recolor: null },
  { name: 'candy', recolor: null },
  { name: 'flake', recolor: null },
  { name: 'light', recolor: null },
  { name: 'star', recolor: null },
];

export default {
  id: 'deckTree',
  icon: 'tree',
  duration: 45,
  scoreLabel: 'POINTS',
  compactOver: true,
  timeUpText: 'GUESTS ARRIVED!',
  help: ['GUESTS ARRIVE IN 45 SEC!', 'TAP THE TREE TO DECORATE', 'STAR ON TOP = +10'],
  create(api) {
    const { W, H, input, sfx } = api;
    const fx = particles();
    const APEX = { x: W / 2, y: 40 };
    const BASE_Y = 218;
    const HALF = 92;
    const TRAY_Y = H - 56;
    let tool = 0;
    let placed = [];
    let hasStar = false;
    let t = 0;
    let note = null;

    const inTree = (x, y) => {
      if (y < APEX.y + 6 || y > BASE_Y - 4) return false;
      const half = ((y - APEX.y) / (BASE_Y - APEX.y)) * HALF;
      return Math.abs(x - APEX.x) < half - 4;
    };
    const btn = (x, y, w, h, label, color) => ({ x, y, w, h, label, color });
    const undoBtn = btn(8, H - 22, 70, 16, 'UNDO', C.e);
    const doneBtn = btn(W - 78, H - 22, 70, 16, 'DONE', C.g);
    const inBtn = (b) => input.x >= b.x && input.x <= b.x + b.w && input.y >= b.y && input.y <= b.y + b.h;

    const g = {
      score: 0,
      hud: false,
      update(dt) {
        t += dt;
        if (note) { note.life -= dt; if (note.life <= 0) note = null; }
        // keyboard: left/right choose, enter = done
        if (input.keyPressed('ArrowRight')) { tool = (tool + 1) % TOOLS.length; sfx.select(); }
        if (input.keyPressed('ArrowLeft')) { tool = (tool + TOOLS.length - 1) % TOOLS.length; sfx.select(); }
        if (input.pressed) {
          const slot = Math.floor((input.x - 4) / ((W - 8) / TOOLS.length));
          if (input.y > TRAY_Y && input.y < TRAY_Y + 30 && slot >= 0 && slot < TOOLS.length) {
            tool = slot; sfx.select();
          } else if (inBtn(undoBtn)) {
            const last = placed.pop();
            if (last?.name === 'star') hasStar = false;
            sfx.miss();
          } else if (inBtn(doneBtn)) {
            finish();
          } else {
            const tl = TOOLS[tool];
            if (tl.name === 'star') {
              if (Math.hypot(input.x - APEX.x, input.y - APEX.y) < 26) {
                placed = placed.filter((p) => p.name !== 'star');
                placed.push({ ...tl, x: APEX.x, y: APEX.y - 4, phase: 0 });
                hasStar = true; sfx.coin();
                fx.burst(APEX.x, APEX.y, 20, [C.y, C.w]);
              } else note = { txt: 'STAR GOES ON TOP!', life: 1 };
            } else if (inTree(input.x, input.y)) {
              placed.push({ ...tl, x: input.x, y: input.y, phase: Math.random() * 6 });
              sfx.pop();
              fx.burst(input.x, input.y, 5, [C.y, C.w]);
            }
          }
        }
        if (input.keyPressed('Enter')) finish();
        g.score = placed.length + (hasStar ? 10 : 0);
        fx.update(dt);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.v);
        // wallpaper stripes
        for (let x = 0; x < W; x += 16) rect(ctx, x, 0, 8, TRAY_Y, 'rgba(0,0,0,.12)');
        rect(ctx, 0, BASE_Y + 14, W, TRAY_Y - BASE_Y - 14, C.b);
        rect(ctx, 0, BASE_Y + 14, W, 2, C.o);
        // tree (stepped pixel triangle)
        for (let y = APEX.y; y < BASE_Y; y += 4) {
          const half = ((y - APEX.y) / (BASE_Y - APEX.y)) * HALF;
          const tier = Math.floor((y - APEX.y) / 45);
          const inset = ((y - APEX.y) % 45) < 8 ? 10 : 0;
          const w = Math.max(4, half * 2 - inset);
          rect(ctx, APEX.x - w / 2, y, w, 4, tier % 2 ? C.g : C.t);
          rect(ctx, APEX.x + w / 2 - 6, y, 6, 4, C.t);
        }
        rect(ctx, APEX.x - 10, BASE_Y, 20, 16, C.b);
        rect(ctx, APEX.x - 22, BASE_Y + 10, 44, 12, C.r);
        // decorations
        for (const p of placed) {
          if (p.name === 'light') {
            const on = Math.floor(t * 3 + p.phase) % 2 === 0;
            rect(ctx, p.x - 3, p.y - 3, 6, 6, on ? [C.y, C.r, C.B, C.l][Math.floor(p.phase) % 4] : C.e);
          } else drawSprite(ctx, p.name, p.x, p.y, { scale: 2, recolor: p.recolor });
        }
        if (!hasStar && Math.floor(t * 2) % 2 === 0) rect(ctx, APEX.x - 1, APEX.y - 10, 2, 2, C.y);
        fx.draw(ctx);
        // tray
        rect(ctx, 0, TRAY_Y - 4, W, H - TRAY_Y + 4, C.k);
        const sw = (W - 8) / TOOLS.length;
        TOOLS.forEach((tl, i) => {
          const cx = 4 + sw * i + sw / 2;
          if (i === tool) rect(ctx, cx - sw / 2 + 2, TRAY_Y, sw - 4, 28, C.d);
          if (tl.name === 'light') rect(ctx, cx - 3, TRAY_Y + 11, 6, 6, C.y);
          else drawSprite(ctx, tl.name, cx, TRAY_Y + 14, { recolor: tl.recolor });
        });
        for (const b of [undoBtn, doneBtn]) {
          rect(ctx, b.x, b.y, b.w, b.h, b.color);
          text(ctx, b.label, b.x + b.w / 2, b.y + 4, { color: C.w });
        }
        text(ctx, `${g.score} POINTS`, 8, 8, { align: 'left', color: C.y });
        const frac = api.timeLeft / 45;
        rect(ctx, W - 66, 9, 60, 6, C.e);
        rect(ctx, W - 66, 9, 60 * frac, 6, frac < 0.25 ? C.r : C.l);
        if (note) text(ctx, note.txt, W / 2, 26, { color: C.r });
      },
    };
    function finish() {
      if (!placed.length) { note = { txt: 'DECORATE FIRST!', life: 1 }; return; }
      g.done = true;
      g.doneText = hasStar ? 'MASTERPIECE!' : 'NICE TREE!';
    }
    return g;
  },
};
