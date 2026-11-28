import { nightSky, rect, rand, particles, text, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const COLS = [46, 120, 194];
const ROWS = [120, 210];

export default {
  id: 'snowballFight',
  icon: 'snowball',
  duration: 40,
  scoreLabel: 'HITS',
  help: ['TAP ELVES TO HIT THEM', 'TAP INCOMING SNOWBALLS', "DON'T HIT THE REINDEER!"],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const floaters = [];
    const holes = [];
    for (const y of ROWS) for (const x of COLS) holes.push({ x, y, who: null, t: 0, up: 0, dizzy: 0 });
    let incoming = [];
    let throws = [];
    let splat = 0;
    let spawn = 0.6;
    let t = 0;

    const g = {
      score: 0, lives: 3, maxLives: 3,
      update(dt) {
        t += dt;
        const speedUp = Math.min(1, t / 25);
        spawn -= dt;
        if (spawn <= 0) {
          spawn = 0.75 - speedUp * 0.38;
          const free = holes.filter((h) => !h.who);
          if (free.length) {
            const h = free[Math.floor(Math.random() * free.length)];
            h.who = Math.random() < 0.28 ? 'reindeer' : 'elf';
            h.t = 0;
            h.up = h.who === 'elf' ? 1.15 - speedUp * 0.45 : 1.1;
            h.dizzy = 0;
          }
        }
        for (const h of holes) {
          if (!h.who) continue;
          h.t += dt;
          if (h.dizzy > 0) { h.dizzy -= dt; if (h.dizzy <= 0) h.who = null; continue; }
          if (h.t >= h.up) {
            if (h.who === 'elf') { incoming.push({ x: h.x, y: h.y - 20, s: 0 }); sfx.jump(); }
            h.who = null;
          }
        }
        // player taps
        if (input.pressed) {
          let handled = false;
          for (const b of incoming) {
            const r = 4 + b.s * 22;
            if (Math.hypot(input.x - b.x, input.y - b.y) < r + 8) {
              b.blocked = true; handled = true; g.score++; sfx.pop();
              fx.burst(b.x, b.y, 12, [C.w, C.c]);
              floaters.push({ x: b.x, y: b.y, txt: 'BLOCK +1', c: C.c, life: 0.7 });
              break;
            }
          }
          if (!handled) {
            for (const h of holes) {
              if (!h.who || h.dizzy > 0) continue;
              if (Math.abs(input.x - h.x) < 24 && input.y > h.y - 48 && input.y < h.y + 4) {
                handled = true;
                throws.push({ x0: W / 2, y0: H, x1: h.x, y1: h.y - 22, t: 0 });
                if (h.who === 'elf') {
                  g.score++; h.dizzy = 0.4; sfx.hit();
                  fx.burst(h.x, h.y - 22, 10, [C.w, C.S]);
                  floaters.push({ x: h.x, y: h.y - 30, txt: '+1', c: C.y, life: 0.6 });
                } else {
                  g.lives--; h.dizzy = 0.6; sfx.miss(); shake(0.3);
                  floaters.push({ x: h.x, y: h.y - 30, txt: 'NOT RUDOLPH!', c: C.r, life: 1 });
                }
                break;
              }
            }
          }
        }
        for (const b of incoming) {
          b.s += dt / (0.7 - speedUp * 0.22);
          b.y += 40 * dt;
          if (b.s >= 1 && !b.blocked) { b.hit = true; g.lives--; splat = 0.9; sfx.hit(); shake(0.35); }
        }
        incoming = incoming.filter((b) => !b.blocked && !b.hit);
        throws.forEach((th) => (th.t += dt * 6));
        throws = throws.filter((th) => th.t < 1);
        splat = Math.max(0, splat - dt);
        fx.update(dt);
        floaters.forEach((f) => { f.y -= 26 * dt; f.life -= dt; });
        for (let i = floaters.length - 1; i >= 0; i--) if (floaters[i].life <= 0) floaters.splice(i, 1);
        if (g.lives <= 0) { g.done = true; g.doneText = 'SNOWED UNDER!'; }
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        rect(ctx, 0, 80, W, H - 80, C.S);
        rect(ctx, 0, 80, W, 3, C.w);
        for (let i = 0; i < 40; i++) rect(ctx, (i * 61) % W, 90 + ((i * 47) % (H - 90)), 3, 1, C.w);
        for (const h of holes) {
          if (h.who) {
            const rise = h.dizzy > 0 ? 1 : Math.min(1, h.t / 0.15);
            const y = h.y - 4 - rise * 22;
            drawSprite(ctx, h.who, h.x, y, { scale: 2, rotate: h.dizzy > 0 ? Math.sin(t * 30) * 0.3 : 0 });
            if (h.dizzy > 0 && h.who === 'elf') text(ctx, '@', h.x, y - 26, { color: C.y });
          }
          // snow fort wall
          rect(ctx, h.x - 32, h.y - 10, 64, 28, C.d);
          rect(ctx, h.x - 30, h.y - 8, 60, 24, C.w);
          rect(ctx, h.x - 30, h.y + 10, 60, 6, C.c);
          rect(ctx, h.x - 28, h.y - 14, 14, 6, C.w);
          rect(ctx, h.x + 6, h.y - 14, 16, 6, C.w);
          rect(ctx, h.x - 10, h.y - 2, 20, 2, C.S);
        }
        for (const th of throws) {
          const x = th.x0 + (th.x1 - th.x0) * th.t;
          const y = th.y0 + (th.y1 - th.y0) * th.t;
          drawSprite(ctx, 'snowball', x, y, { scale: 2 });
        }
        for (const b of incoming) {
          const size = 4 + b.s * 40;
          rect(ctx, b.x - size / 2, b.y - size / 2, size, size, C.w);
          rect(ctx, b.x - size / 2, b.y + size / 4, size, size / 4, C.S);
          rect(ctx, b.x - size / 2 - 2, b.y - size / 2 - 2, size + 4, 2, C.k);
        }
        fx.draw(ctx);
        ctx.font = '8px "Press Start 2P"';
        ctx.textAlign = 'center';
        for (const f of floaters) { ctx.fillStyle = C.k; ctx.fillText(f.txt, f.x + 1, f.y + 1); ctx.fillStyle = f.c; ctx.fillText(f.txt, f.x, f.y); }
        if (splat > 0) {
          ctx.globalAlpha = Math.min(1, splat * 1.6);
          for (let i = 0; i < 9; i++) {
            const sx = (i * 83) % W; const sy = 40 + ((i * 131) % (H - 80)); const s = 30 + (i % 3) * 16;
            rect(ctx, sx - s / 2, sy - s / 2, s, s, C.w);
            rect(ctx, sx - s / 2 - 6, sy - 4, s + 12, 8, C.w);
          }
          ctx.globalAlpha = 1;
        }
      },
    };
    return g;
  },
};
