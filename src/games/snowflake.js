import { nightSky, rect, rand, particles, C, clamp } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'snowflake',
  icon: 'mitten',
  duration: 30,
  scoreLabel: 'FLAKES',
  help: ['MOVE THE MITTEN', 'CATCH SNOWFLAKES', 'GOLD +5 · COAL -5!'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const floaters = [];
    let x = W / 2;
    let items = [];
    let spawn = 0;
    let t = 0;
    let flash = 0;
    const MY = H - 34;

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        // movement: keys or pointer
        const dir = (input.key('ArrowRight') || input.key('d') ? 1 : 0) - (input.key('ArrowLeft') || input.key('a') ? 1 : 0);
        if (dir) { x += dir * 170 * dt; input.x = x; } else x += (input.x - x) * Math.min(1, dt * 14);
        x = clamp(x, 12, W - 12);

        spawn -= dt;
        if (spawn <= 0) {
          spawn = Math.max(0.16, 0.48 - t * 0.012);
          const r = Math.random();
          const type = r < 0.32 ? 'coal' : r < 0.38 ? 'goldflake' : 'flake';
          items.push({ x: rand(12, W - 12), y: 10, vy: rand(75, 115) + t * 3.2, type, wob: rand(0, 6) });
        }
        for (const it of items) {
          it.y += it.vy * dt;
          it.wob += dt * 3;
          if (it.type !== 'coal') it.x += Math.sin(it.wob) * 22 * dt;
          if (!it.gone && Math.abs(it.x - x) < 13 && it.y > MY - 12 && it.y < MY + 8) {
            it.gone = true;
            if (it.type === 'coal') {
              g.score = Math.max(0, g.score - 5); flash = 0.25; shake(0.25); sfx.hit();
              fx.burst(it.x, it.y, 8, [C.e, C.d, C.k]);
              floaters.push({ x: it.x, y: it.y, txt: '-3', c: C.r, life: 0.8 });
            } else {
              const pts = it.type === 'goldflake' ? 5 : 1;
              g.score += pts;
              if (pts > 1) sfx.coin(); else sfx.pop();
              fx.burst(it.x, it.y, pts > 1 ? 14 : 6, pts > 1 ? [C.y, C.w] : [C.w, C.c]);
              floaters.push({ x: it.x, y: it.y, txt: `+${pts}`, c: pts > 1 ? C.y : C.w, life: 0.6 });
            }
          }
        }
        items = items.filter((it) => !it.gone && it.y < H + 10);
        fx.update(dt);
        floaters.forEach((f) => { f.y -= 30 * dt; f.life -= dt; });
        for (let i = floaters.length - 1; i >= 0; i--) if (floaters[i].life <= 0) floaters.splice(i, 1);
        flash = Math.max(0, flash - dt);
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        rect(ctx, 0, H - 16, W, 16, C.w);
        rect(ctx, 0, H - 16, W, 2, C.S);
        for (const it of items) {
          if (it.type === 'coal') rect(ctx, it.x - 9, it.y - 8, 18, 16, 'rgba(239,125,87,.35)'); // ember glow
          drawSprite(ctx, it.type, it.x, it.y, { scale: 2, recolor: it.type === 'coal' ? { e: 'd', d: 'S', k: 'o' } : null });
        }
        drawSprite(ctx, 'mitten', x, MY, { scale: 2 });
        fx.draw(ctx);
        ctx.font = '8px "Press Start 2P"';
        for (const f of floaters) { ctx.fillStyle = f.c; ctx.textAlign = 'center'; ctx.fillText(f.txt, f.x, f.y - 16); }
        if (flash > 0) rect(ctx, 0, 0, W, H, 'rgba(177,62,83,.35)');
      },
    };
    return g;
  },
};
