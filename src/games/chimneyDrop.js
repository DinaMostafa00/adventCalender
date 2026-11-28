import { rect, text, rand, particles, floaters, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'chimneyDrop',
  icon: 'santa',
  duration: 45,
  scoreLabel: 'DELIVERED',
  help: ['TAP TO DROP A GIFT', 'AIM FOR THE CHIMNEYS', 'LIT WINDOWS = +2'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const GROUND = H - 24;
    let sx = 40;
    let sdir = 1;
    let gifts = [];
    let houses = [];
    let cooldown = 0;
    let scroll = 0;
    let t = 0;
    let nextHouseX = 0;

    function addHouse(x) {
      const w = rand(54, 74);
      const h = rand(50, 90);
      houses.push({ x, w, h, cx: x + rand(8, w - 24), cw: 16, lit: Math.random() < 0.3 });
      nextHouseX = x + w + rand(14, 30);
    }
    for (let x = 0; x < W + 80;) { addHouse(x); x = nextHouseX; }

    const g = {
      score: 0, lives: 5, maxLives: 5,
      update(dt) {
        t += dt;
        const speed = 50 + t * 1.4;
        const sleighSpeed = 90 + t * 1.6;
        sx += sdir * sleighSpeed * dt;
        if (sx > W - 24) sdir = -1;
        if (sx < 24) sdir = 1;
        cooldown -= dt;
        if ((input.anyPress()) && cooldown <= 0) {
          gifts.push({ x: sx, y: 54, vx: sdir * sleighSpeed * 0.5, vy: 0 });
          cooldown = 0.45;
          sfx.select();
        }
        scroll += speed * dt;
        for (const hs of houses) { hs.x -= speed * dt; hs.cx -= speed * dt; }
        nextHouseX -= speed * dt;
        houses = houses.filter((hs) => hs.x + hs.w > -10);
        while (nextHouseX < W + 80) addHouse(nextHouseX);

        for (const gf of gifts) {
          const prevY = gf.y;
          gf.vy += 260 * dt;
          gf.x += gf.vx * dt;
          gf.y += gf.vy * dt;
          for (const hs of houses) {
            const ctop = GROUND - hs.h - 14;
            if (prevY < ctop && gf.y >= ctop && gf.x > hs.cx + 1 && gf.x < hs.cx + hs.cw - 1) {
              gf.done = true;
              const pts = hs.lit ? 2 : 1;
              g.score += pts; sfx.coin();
              fl.add(hs.cx + 8, ctop - 14, `+${pts}`, C.y);
              fx.burst(hs.cx + 8, ctop, 12, [C.y, C.w, C.r]);
              hs.lit = false;
              break;
            }
            const roof = GROUND - hs.h;
            if (!gf.done && gf.y >= roof && gf.x > hs.x && gf.x < hs.x + hs.w) {
              gf.done = true; g.lives--; sfx.miss(); shake(0.15);
              fx.burst(gf.x, roof, 8, [C.r, C.y]); fl.add(gf.x, roof - 12, 'MISS', C.r);
              break;
            }
          }
          if (!gf.done && gf.y > GROUND) { gf.done = true; g.lives--; sfx.miss(); fl.add(gf.x, GROUND - 12, 'MISS', C.r); }
        }
        gifts = gifts.filter((gf) => !gf.done);
        fx.update(dt);
        fl.update(dt);
        if (g.lives <= 0) { g.done = true; g.doneText = 'OUT OF GIFTS!'; }
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.k);
        for (let i = 0; i < 30; i++) rect(ctx, (i * 67) % W, 20 + ((i * 29) % 120), 1, 1, C.S);
        for (const hs of houses) {
          const roof = GROUND - hs.h;
          rect(ctx, hs.x, roof, hs.w, hs.h, C.n);
          rect(ctx, hs.x - 2, roof - 4, hs.w + 4, 5, C.w);
          rect(ctx, hs.x + 8, roof + 14, 10, 10, hs.lit ? C.y : C.e);
          rect(ctx, hs.x + hs.w - 18, roof + 14, 10, 10, hs.lit ? C.y : C.e);
          // chimney
          rect(ctx, hs.cx, roof - 14, hs.cw, 14, C.b);
          rect(ctx, hs.cx - 2, roof - 16, hs.cw + 4, 3, C.d);
          rect(ctx, hs.cx + 3, roof - 14, hs.cw - 6, 2, C.k);
          if (hs.lit) { rect(ctx, hs.cx + 4, roof - 22 - ((t * 20) % 8), 3, 3, C.S); }
        }
        rect(ctx, 0, GROUND, W, H - GROUND, C.w);
        drawSprite(ctx, 'sleigh', sx, 46, { scale: 2, flip: sdir < 0 });
        for (const gf of gifts) drawSprite(ctx, 'present', gf.x, gf.y);
        fx.draw(ctx);
        fl.draw(ctx);
        if (cooldown > 0) rect(ctx, sx - 10, 62, 20 * (cooldown / 0.45), 2, C.y);
      },
    };
    return g;
  },
};
