import { nightSky, rect, rand, particles, floaters, clamp, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'icicleDodge',
  icon: 'icicle',
  duration: 40,
  scoreLabel: 'DODGED',
  help: ['MOVE THE PENGUIN', 'DODGE FALLING ICICLES', 'FISH = +5'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const GROUND = H - 22;
    let x = W / 2;
    let face = 1;
    let items = [];
    let spawn = 0.8;
    let t = 0;
    let hurt = 0;

    const g = {
      score: 0, lives: 3, maxLives: 3,
      update(dt) {
        t += dt;
        const dir = (input.key('ArrowRight') || input.key('d') ? 1 : 0) - (input.key('ArrowLeft') || input.key('a') ? 1 : 0);
        const before = x;
        if (dir) { x += dir * 150 * dt; input.x = x; } else x += (input.x - x) * Math.min(1, dt * 10);
        x = clamp(x, 12, W - 12);
        if (Math.abs(x - before) > 0.3) face = x > before ? 1 : -1;

        spawn -= dt;
        if (spawn <= 0) {
          spawn = Math.max(0.28, 0.75 - t * 0.014);
          const fish = Math.random() < 0.1;
          items.push({ x: fish ? rand(16, W - 16) : (Math.random() < 0.35 ? x + rand(-20, 20) : rand(10, W - 10)), y: 22, vy: 0, warn: fish ? 0 : 0.45, fish });
        }
        for (const it of items) {
          if (it.warn > 0) { it.warn -= dt; continue; }
          it.vy += (it.fish ? 160 : 420 + t * 6) * dt;
          it.y += it.vy * dt;
          if (!it.gone && Math.abs(it.x - x) < (it.fish ? 14 : 9) && it.y > GROUND - 26 && it.y < GROUND) {
            it.gone = true;
            if (it.fish) { g.score += 5; sfx.coin(); fl.add(it.x, it.y - 10, '+5', C.y); fx.burst(it.x, it.y, 10, [C.B, C.c]); }
            else if (hurt <= 0) { g.lives--; hurt = 0.8; sfx.hit(); shake(0.3); fx.burst(it.x, it.y, 12, [C.c, C.w]); }
          }
          if (!it.gone && it.y >= GROUND) {
            it.gone = true;
            if (!it.fish) { g.score++; fx.burst(it.x, GROUND, 6, [C.c, C.w], 50); }
          }
        }
        items = items.filter((it) => !it.gone);
        hurt = Math.max(0, hurt - dt);
        fx.update(dt);
        fl.update(dt);
        if (g.lives <= 0) { g.done = true; g.doneText = 'BONK! GAME OVER'; }
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        // cave ceiling
        rect(ctx, 0, 18, W, 6, C.c);
        for (let i = 0; i < W; i += 12) rect(ctx, i + 2, 24, 6, 3 + (i % 5), C.c);
        rect(ctx, 0, GROUND, W, H - GROUND, C.w);
        rect(ctx, 0, GROUND, W, 2, C.S);
        for (const it of items) {
          if (it.fish) { drawSprite(ctx, 'fish', it.x, it.y, { scale: 2 }); continue; }
          const jiggle = it.warn > 0 ? Math.round(Math.sin(t * 60) * 1.5) : 0;
          drawSprite(ctx, 'icicle', it.x + jiggle, it.y + 8, { scale: 2 });
        }
        if (!(hurt > 0 && Math.floor(t * 12) % 2)) drawSprite(ctx, 'penguin', x, GROUND - 12, { scale: 2, flip: face < 0 });
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
