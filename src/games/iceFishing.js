import { rect, text, rand, particles, floaters, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'iceFishing',
  icon: 'bear',
  duration: 40,
  scoreLabel: 'FISH PTS',
  help: ['HOLD TO LOWER THE HOOK', 'TOUCH A FISH TO CATCH IT', 'DEEPER = MORE · NO BOOTS!'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const ICE = 96;
    const HOOK_X = W / 2;
    const MAX = H - 20;
    let hookY = ICE + 6;
    let caught = null;
    let swimmers = [];
    let spawn = 0;
    let t = 0;

    const depthPts = (y) => (y > ICE + 140 ? 3 : y > ICE + 70 ? 2 : 1);

    function spawnSwimmer() {
      const boot = Math.random() < 0.22;
      const goldFish = !boot && Math.random() < 0.08;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const y = rand(ICE + 24, MAX - 10);
      const deep = depthPts(y);
      swimmers.push({ x: dir > 0 ? -16 : W + 16, y, dir, speed: rand(40, 70) + deep * 14 + t * 1.2, boot, gold: goldFish, wob: rand(0, 6) });
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        spawn -= dt;
        if (spawn <= 0) { spawnSwimmer(); spawn = rand(0.45, 0.85); }
        const holding = input.down || input.key(' ') || input.key('ArrowDown');
        if (caught) {
          hookY -= 190 * dt;
          caught.y = hookY + 8;
          caught.x = HOOK_X;
          if (hookY <= ICE + 6) {
            hookY = ICE + 6;
            if (caught.boot) { g.score = Math.max(0, g.score - 3); sfx.miss(); shake(0.25); fl.add(HOOK_X, ICE - 20, 'A BOOT? -3', C.r); }
            else {
              const pts = caught.gold ? 8 : caught.pts;
              g.score += pts; sfx.coin();
              fl.add(HOOK_X, ICE - 20, `+${pts}`, caught.gold ? C.y : C.l);
              fx.burst(HOOK_X, ICE, 14, [C.B, C.c, C.w]);
            }
            caught = null;
          }
        } else {
          hookY += (holding ? 150 : -170) * dt;
          hookY = Math.max(ICE + 6, Math.min(MAX, hookY));
        }
        for (const s of swimmers) {
          if (s === caught) continue;
          s.x += s.dir * s.speed * dt;
          s.wob += dt * 6;
          if (!caught && Math.abs(s.x - HOOK_X) < 12 && Math.abs(s.y - hookY) < 9 && hookY > ICE + 10) {
            caught = s; s.pts = depthPts(s.y); sfx.pop();
          }
        }
        swimmers = swimmers.filter((s) => s === caught || (s.x > -30 && s.x < W + 30));
        fx.update(dt);
        fl.update(dt);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, ICE, C.k);
        for (let i = 0; i < 20; i++) rect(ctx, (i * 73) % W, 22 + ((i * 31) % 50), 1, 1, C.S);
        // water bands (depth = points)
        rect(ctx, 0, ICE, W, 70, C.B);
        rect(ctx, 0, ICE + 70, W, 70, C.u);
        rect(ctx, 0, ICE + 140, W, H - ICE - 140, C.n);
        text(ctx, '1PT', 6, ICE + 14, { align: 'left', color: C.c, shadow: null });
        text(ctx, '2PT', 6, ICE + 84, { align: 'left', color: C.c, shadow: null });
        text(ctx, '3PT', 6, ICE + 154, { align: 'left', color: C.c, shadow: null });
        // ice sheet with hole
        rect(ctx, 0, ICE - 8, HOOK_X - 12, 10, C.c);
        rect(ctx, HOOK_X + 12, ICE - 8, W - HOOK_X - 12, 10, C.c);
        rect(ctx, 0, ICE - 8, W, 2, C.w);
        drawSprite(ctx, 'bear', HOOK_X - 34, ICE - 20, { scale: 2 });
        // rod + line
        rect(ctx, HOOK_X - 22, ICE - 34, 24, 2, C.b);
        rect(ctx, HOOK_X, ICE - 34, 1, hookY - ICE + 34, C.w);
        rect(ctx, HOOK_X - 2, hookY, 5, 2, C.S); rect(ctx, HOOK_X + 2, hookY - 4, 1, 5, C.S);
        for (const s of swimmers) {
          if (s.boot) drawSprite(ctx, 'boot', s.x, s.y, { scale: 2, rotate: Math.sin(s.wob) * 0.2 });
          else drawSprite(ctx, 'fish', s.x, s.y + Math.round(Math.sin(s.wob)), { scale: 2, flip: s.dir > 0, recolor: s.gold ? { B: 'y', c: 'w' } : null });
        }
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
