import { nightSky, rect, rand, particles, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'penguinFlap',
  icon: 'penguin',
  duration: null,
  scoreLabel: 'GAPS',
  help: ['TAP TO FLAP', 'FLY THROUGH THE GAPS', "DON'T TOUCH THE ICE!"],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const PX = 64;
    const FLOOR = H - 20;
    let y = H / 2 - 20;
    let vy = 0;
    let cols = [];
    let next = 0.4;
    let speed = 95;
    let t = 0;
    let dead = 0;

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        if (dead) {
          dead -= dt; vy += 700 * dt; y = Math.min(FLOOR - 8, y + vy * dt); fx.update(dt);
          if (dead <= 0) { g.done = true; g.doneText = 'SPLAT!'; }
          return;
        }
        speed = Math.min(150, 95 + g.score * 2.5);
        if (input.anyPress() || input.keyPressed('ArrowUp', 'w')) { vy = -215; sfx.jump(); }
        vy += 720 * dt;
        y += vy * dt;
        next -= dt;
        if (next <= 0) {
          const gap = Math.max(72, 100 - g.score * 1.6);
          cols.push({ x: W + 14, gapY: rand(50 + gap / 2, FLOOR - 20 - gap / 2), gap, passed: false });
          next = 150 / speed;
        }
        for (const c of cols) {
          c.x -= speed * dt;
          if (!c.passed && c.x + 12 < PX) { c.passed = true; g.score++; sfx.coin(); }
          const hitX = PX + 8 > c.x - 12 && PX - 8 < c.x + 12;
          if (hitX && (y - 7 < c.gapY - c.gap / 2 || y + 7 > c.gapY + c.gap / 2)) die();
        }
        cols = cols.filter((c) => c.x > -20);
        if (y > FLOOR - 8 || y < 22) die();
        fx.update(dt);
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        for (const c of cols) {
          const top = c.gapY - c.gap / 2;
          const bot = c.gapY + c.gap / 2;
          // icicle column (top)
          rect(ctx, c.x - 12, 18, 24, top - 18, C.c);
          rect(ctx, c.x - 12, 18, 6, top - 18, C.w);
          for (let i = 0; i < 24; i += 6) rect(ctx, c.x - 12 + i, top, 4, 6 + (i % 12), C.c);
          // snowbank (bottom)
          rect(ctx, c.x - 14, bot, 28, FLOOR - bot, C.w);
          rect(ctx, c.x - 14, bot, 28, 3, C.S);
          rect(ctx, c.x + 6, bot + 3, 8, FLOOR - bot - 3, C.S);
        }
        rect(ctx, 0, FLOOR, W, H - FLOOR, C.w);
        rect(ctx, 0, FLOOR, W, 2, C.S);
        drawSprite(ctx, 'penguin', PX, y, { scale: 2, rotate: Math.max(-0.5, Math.min(1.2, vy / 400)) });
        fx.draw(ctx);
      },
    };
    function die() {
      if (dead) return;
      dead = 0.8; sfx.hit(); sfx.lose(); shake(0.35);
      fx.burst(PX, y, 16, [C.w, C.c, C.k]);
    }
    return g;
  },
};
