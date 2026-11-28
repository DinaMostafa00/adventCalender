import { rect, text, rand, particles, hitBox, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'sleighRun',
  icon: 'sleigh',
  duration: null,
  scoreLabel: 'SCORE',
  help: ['TAP TO JUMP (TWICE', 'FOR A DOUBLE JUMP)', 'DODGE CHIMNEYS, GRAB GIFTS'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const ROOF = H - 60;
    const SX = 54;
    let y = ROOF - 9;
    let vy = 0;
    let jumps = 0;
    let speed = 110;
    let dist = 0;
    let gifts = 0;
    let chimneys = [];
    let presents = [];
    let floaters = [];
    let nextChimney = 1.2;
    let nextGift = 2;
    let t = 0;
    let dead = 0;

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        if (dead) {
          dead -= dt;
          fx.update(dt);
          if (dead <= 0) { g.done = true; g.doneText = 'CRASH!'; }
          return;
        }
        speed = Math.min(310, 135 + t * 5.5);
        dist += speed * dt;
        if (input.anyPress() || input.keyPressed('ArrowUp', 'w')) {
          if (jumps < 2) { vy = jumps === 0 ? -300 : -250; jumps++; sfx.jump(); }
        }
        vy += 900 * dt;
        y += vy * dt;
        if (y >= ROOF - 9) { y = ROOF - 9; vy = 0; jumps = 0; }

        nextChimney -= dt;
        if (nextChimney <= 0) {
          const h = rand(18, 34 + Math.min(16, t));
          chimneys.push({ x: W + 10, w: 14 + Math.round(rand(0, 6)), h });
          nextChimney = rand(0.75, 1.5) * (130 / speed) + 0.32;
        }
        nextGift -= dt;
        if (nextGift <= 0) {
          presents.push({ x: W + 10, y: ROOF - rand(40, 90) });
          nextGift = rand(1.4, 2.6);
        }
        chimneys.forEach((c) => (c.x -= speed * dt));
        presents.forEach((p) => (p.x -= speed * dt));
        chimneys = chimneys.filter((c) => c.x + c.w > -10);
        presents = presents.filter((p) => p.x > -10 && !p.got);

        // sleigh hitbox (a bit forgiving)
        const bx = SX - 12; const by = y - 7; const bw = 24; const bh = 14;
        for (const c of chimneys) {
          if (hitBox(bx, by, bw, bh, c.x, ROOF - c.h, c.w, c.h)) {
            dead = 0.9; sfx.hit(); sfx.lose(); shake(0.4);
            fx.burst(SX, y, 24, [C.r, C.y, C.w, C.b], 110);
          }
        }
        for (const p of presents) {
          if (Math.abs(p.x - SX) < 16 && Math.abs(p.y - y) < 16) {
            p.got = true; gifts++; sfx.coin();
            fx.burst(p.x, p.y, 12, [C.y, C.r]);
            floaters.push({ x: p.x, y: p.y, life: 0.7 });
          }
        }
        floaters.forEach((f) => { f.y -= 30 * dt; f.life -= dt; });
        floaters = floaters.filter((f) => f.life > 0);
        g.score = Math.floor(dist / 20) + gifts * 10;
        fx.update(dt);
      },
      draw(ctx) {
        // sky
        rect(ctx, 0, 0, W, H, C.k);
        for (let i = 0; i < 30; i++) rect(ctx, (i * 89 - dist * 0.05) % W + (i * 89 - dist * 0.05 < 0 ? W : 0), (i * 41) % 150, 1, 1, i % 4 ? C.S : C.w);
        // moon
        for (let yy = -10; yy <= 10; yy += 2) for (let xx = -10; xx <= 10; xx += 2) {
          const inMoon = xx * xx + yy * yy <= 100;
          const inBite = (xx - 6) * (xx - 6) + (yy + 3) * (yy + 3) <= 64;
          if (inMoon && !inBite) rect(ctx, 40 + xx, 50 + yy, 2, 2, C.y);
        }
        // far houses (parallax)
        for (let i = -1; i < 8; i++) {
          const x = Math.round(i * 44 - ((dist * 0.3) % 44));
          const h = 30 + ((i * 7 + Math.floor((dist * 0.3) / 44)) % 3) * 12;
          rect(ctx, x, ROOF - h + 10, 36, h, C.n);
          rect(ctx, x + 8, ROOF - h + 20, 6, 6, (i % 2 ? C.y : C.e));
        }
        // roofline
        rect(ctx, 0, ROOF, W, H - ROOF, C.r);
        for (let x = -((dist) % 16); x < W; x += 16) rect(ctx, x, ROOF + 6, 14, 3, C.v);
        rect(ctx, 0, ROOF - 3, W, 4, C.w);
        // chimneys
        for (const c of chimneys) {
          rect(ctx, c.x, ROOF - c.h, c.w, c.h, C.b);
          rect(ctx, c.x - 2, ROOF - c.h - 4, c.w + 4, 5, C.d);
          rect(ctx, c.x - 2, ROOF - c.h - 6, c.w + 4, 2, C.w);
          for (let yy = ROOF - c.h + 4; yy < ROOF; yy += 6) rect(ctx, c.x + 2, yy, c.w - 4, 1, 'rgba(0,0,0,.3)');
        }
        for (const p of presents) drawSprite(ctx, 'present', p.x, p.y + Math.round(Math.sin(t * 6 + p.x) * 2));
        if (!dead) drawSprite(ctx, 'sleigh', SX, y - 4, { scale: 2, rotate: vy < 0 ? -0.12 : vy > 60 ? 0.1 : 0 });
        fx.draw(ctx);
        for (const f of floaters) text(ctx, '+10', f.x, f.y - 16, { color: C.y });
        text(ctx, `GIFTS ${gifts}`, W - 6, 22, { align: 'right', color: C.y });
      },
    };
    return g;
  },
};
