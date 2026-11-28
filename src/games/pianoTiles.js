import { rect, text, randInt, particles, floaters, C } from '../engine/engine.js';

// "Deck the Halls" melody (public domain), played one note per correct tile.
const MELODY = [784, 698, 659, 587, 523, 587, 659, 523, 587, 659, 698, 587, 659, 587, 523, 494, 523];
const COLS = 4;
const KEYS = [['a', 'ArrowLeft'], ['s', 'ArrowDown'], ['d', 'ArrowUp'], ['f', 'ArrowRight']];

export default {
  id: 'pianoTiles',
  icon: 'piano',
  duration: null,
  scoreLabel: 'TILES',
  help: ['TAP THE GOLD TILES', 'NEVER THE WHITE ONES!', 'KEYS: A S D F'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const TOP = 18;
    const CW = W / COLS;
    const RH = 64;
    let rows = [];
    let speed = 120;
    let note = 0;
    let t = 0;
    let flash = null;

    for (let i = 0; i < 6; i++) rows.push({ y: H - RH * (i + 2), col: randInt(0, 3), hit: false });

    function tap(col, py = null) {
      // the lowest row that hasn't been hit yet is the one you must play
      const pending = rows.filter((r) => !r.hit).sort((a, b) => b.y - a.y)[0];
      if (!pending) return;
      const inRow = py === null || (py >= pending.y && py <= pending.y + RH);
      if (col === pending.col && inRow) {
        pending.hit = true;
        g.score++;
        sfx.note(MELODY[note % MELODY.length], 0.18);
        note++;
        fx.burst(col * CW + CW / 2, pending.y + RH / 2, 6, [C.y, C.w]);
      } else {
        g.lives--;
        flash = { col, y: py ?? pending.y, life: 0.3 };
        sfx.miss(); shake(0.25);
        fl.add(col * CW + CW / 2, (py ?? pending.y) + 10, 'WRONG!', C.r);
      }
    }

    const g = {
      score: 0, lives: 3, maxLives: 3,
      update(dt) {
        t += dt;
        speed = Math.min(330, 120 + g.score * 3.2);
        KEYS.forEach((ks, col) => { if (input.keyPressed(...ks)) tap(col); });
        if (input.pressed && input.y > TOP) tap(Math.min(COLS - 1, Math.floor(input.x / CW)), input.y);
        for (const r of rows) r.y += speed * dt;
        // a gold tile that leaves the screen unplayed costs a life
        for (const r of rows) {
          if (!r.hit && !r.missed && r.y > H) { r.missed = true; g.lives--; sfx.miss(); shake(0.2); fl.add(W / 2, H - 40, 'TOO SLOW!', C.r); }
        }
        rows = rows.filter((r) => r.y < H + RH);
        while (rows.length < 7) {
          const topY = Math.min(...rows.map((r) => r.y));
          rows.push({ y: topY - RH, col: randInt(0, 3), hit: false });
        }
        if (flash) { flash.life -= dt; if (flash.life <= 0) flash = null; }
        fx.update(dt);
        fl.update(dt);
        if (g.lives <= 0) { g.done = true; g.doneText = 'WRONG NOTE!'; }
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.w);
        for (let c = 1; c < COLS; c++) rect(ctx, c * CW - 1, 0, 2, H, C.S);
        for (const r of rows) {
          const x = r.col * CW + 2;
          if (r.hit) { rect(ctx, x, r.y + 2, CW - 4, RH - 4, C.S); continue; }
          rect(ctx, x, r.y + 2, CW - 4, RH - 4, r.missed ? C.r : C.k);
          rect(ctx, x + 4, r.y + 6, CW - 12, RH - 12, r.missed ? C.r : C.y);
          rect(ctx, x + 4, r.y + RH - 10, CW - 12, 4, C.o);
        }
        if (flash) { ctx.globalAlpha = 0.5; rect(ctx, flash.col * CW, flash.y - 10, CW, 40, C.r); ctx.globalAlpha = 1; }
        fx.draw(ctx);
        fl.draw(ctx);
        text(ctx, 'ASDF'.split('').join('   '), W / 2, H - 14, { color: C.d, shadow: null });
      },
    };
    return g;
  },
};
