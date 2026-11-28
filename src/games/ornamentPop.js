import { nightSky, rect, rand, pick, particles, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const COLORS = ['r', 'u', 'g', 'v', 'o', 'B'];

export default {
  id: 'ornamentPop',
  icon: 'ornament',
  duration: 40,
  scoreLabel: 'POPS',
  help: ['TAP ORNAMENTS', "BEFORE THEY SMASH!", 'GOLD ONES = +3'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const floaters = [];
    let items = [];
    let shards = [];
    let spawn = 0.4;
    let t = 0;
    const FLOOR = H - 18;

    const g = {
      score: 0, lives: 3, maxLives: 3,
      update(dt) {
        t += dt;
        spawn -= dt;
        if (spawn <= 0) {
          spawn = Math.max(0.24, 0.72 - t * 0.018);
          const gold = Math.random() < 0.07;
          items.push({ x: rand(20, W - 20), y: 14, vy: rand(55, 80) + t * 3.4, color: gold ? 'y' : pick(COLORS), gold, swing: rand(0, 6) });
        }
        if (input.pressed) {
          // topmost (lowest on screen = most urgent) first
          const hit = [...items].sort((a, b) => b.y - a.y).find((it) => Math.abs(input.x - it.x) < 13 && Math.abs(input.y - it.y) < 15);
          if (hit) {
            hit.popped = true;
            const pts = hit.gold ? 3 : 1;
            g.score += pts;
            pts > 1 ? sfx.coin() : sfx.pop();
            fx.burst(hit.x, hit.y, 14, [C[hit.color], C.w, C.y]);
            floaters.push({ x: hit.x, y: hit.y, txt: `+${pts}`, c: hit.gold ? C.y : C.w, life: 0.6 });
          }
        }
        for (const it of items) {
          it.y += it.vy * dt;
          it.swing += dt * 4;
          if (!it.popped && it.y > FLOOR - 8) {
            it.smashed = true; g.lives--; sfx.miss(); shake(0.2);
            for (let i = 0; i < 6; i++) shards.push({ x: it.x, y: FLOOR - 2, vx: rand(-60, 60), vy: rand(-80, -30), c: C[it.color], life: 0.7 });
          }
        }
        items = items.filter((it) => !it.popped && !it.smashed);
        shards.forEach((s) => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.life -= dt; if (s.y > FLOOR) { s.y = FLOOR; s.vy *= -0.3; } });
        shards = shards.filter((s) => s.life > 0);
        fx.update(dt);
        floaters.forEach((f) => { f.y -= 30 * dt; f.life -= dt; });
        for (let i = floaters.length - 1; i >= 0; i--) if (floaters[i].life <= 0) floaters.splice(i, 1);
        if (g.lives <= 0) { g.done = true; g.doneText = 'SMASH! GAME OVER'; }
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        // garland along the top
        for (let x = 0; x < W; x += 8) rect(ctx, x, 20 + Math.round(Math.sin(x / 20) * 3), 8, 4, C.g);
        for (let x = 6; x < W; x += 24) rect(ctx, x, 22 + Math.round(Math.sin(x / 20) * 3), 3, 3, (x / 24) % 2 < 1 ? C.y : C.r);
        rect(ctx, 0, FLOOR, W, H - FLOOR, C.b);
        rect(ctx, 0, FLOOR, W, 2, C.o);
        for (const it of items) drawSprite(ctx, 'ornament', it.x, it.y, { scale: 2, recolor: { r: it.color }, rotate: Math.sin(it.swing) * 0.15 });
        for (const s of shards) rect(ctx, s.x, s.y, 3, 2, s.c);
        fx.draw(ctx);
        ctx.font = '8px "Press Start 2P"';
        ctx.textAlign = 'center';
        for (const f of floaters) { ctx.fillStyle = f.c; ctx.fillText(f.txt, f.x, f.y - 16); }
      },
    };
    return g;
  },
};
