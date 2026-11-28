import { rect, text, particles, floaters, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'workshopSort',
  icon: 'present',
  duration: 45,
  scoreLabel: 'SORTED',
  help: ['RED GIFT: TAP LEFT', 'GREEN GIFT: TAP RIGHT', 'LET THE COAL PASS!'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const BELT_END = H - 70;
    let items = [];
    let flying = [];
    let spawn = 0.4;
    let speed = 55;
    let t = 0;
    let beltOffset = 0;

    function sort(side) {
      const front = items.filter((i) => !i.done).sort((a, b) => b.y - a.y)[0];
      if (!front) return;
      front.done = true;
      const target = side === 'left' ? { x: 40, y: H - 40 } : { x: W - 40, y: H - 40 };
      flying.push({ ...front, tx: target.x, ty: target.y, p: 0 });
      const right = (front.kind === 'red' && side === 'left') || (front.kind === 'green' && side === 'right');
      if (front.kind === 'coal') { g.lives--; sfx.miss(); shake(0.25); fl.add(W / 2, front.y - 20, 'LEAVE THE COAL!', C.r); }
      else if (right) { g.score++; sfx.pop(); fl.add(target.x, target.y - 40, '+1', C.y); }
      else { g.lives--; sfx.miss(); shake(0.25); fl.add(target.x, target.y - 40, 'WRONG BIN!', C.r); }
    }

    const g = {
      score: 0, lives: 3, maxLives: 3,
      update(dt) {
        t += dt;
        speed = 55 + t * 2.4;
        spawn -= dt;
        if (spawn <= 0) {
          spawn = Math.max(0.42, 1.05 - t * 0.016);
          const r = Math.random();
          items.push({ y: 20, kind: r < 0.18 ? 'coal' : r < 0.59 ? 'red' : 'green' });
        }
        if (input.keyPressed('ArrowLeft', 'a')) sort('left');
        if (input.keyPressed('ArrowRight', 'd')) sort('right');
        if (input.pressed) sort(input.x < W / 2 ? 'left' : 'right');
        for (const it of items) {
          if (it.done) continue;
          it.y += speed * dt;
          if (it.y > BELT_END) {
            it.done = true;
            if (it.kind === 'coal') { g.score++; fl.add(W / 2, BELT_END - 10, 'GOOD +1', C.l); sfx.select(); }
            else { g.lives--; sfx.miss(); shake(0.2); fl.add(W / 2, BELT_END - 10, 'MISSED!', C.r); }
          }
        }
        items = items.filter((i) => !i.done);
        flying.forEach((f) => { f.p += dt * 5; });
        flying = flying.filter((f) => f.p < 1);
        beltOffset = (beltOffset + speed * dt) % 12;
        fx.update(dt);
        fl.update(dt);
        if (g.lives <= 0) { g.done = true; g.doneText = 'WORKSHOP CHAOS!'; }
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.t);
        for (let y = 0; y < H; y += 20) rect(ctx, 0, y, W, 1, 'rgba(0,0,0,.15)');
        // belt
        rect(ctx, W / 2 - 26, 16, 52, BELT_END - 4, C.k);
        for (let y = 16 + beltOffset; y < BELT_END + 10; y += 12) rect(ctx, W / 2 - 24, y, 48, 2, C.e);
        rect(ctx, W / 2 - 30, BELT_END + 10, 60, 6, C.d);
        // bins
        rect(ctx, 8, H - 62, 64, 52, C.r); rect(ctx, 8, H - 62, 64, 6, C.w);
        rect(ctx, W - 72, H - 62, 64, 52, C.g); rect(ctx, W - 72, H - 62, 64, 6, C.w);
        text(ctx, '< RED', 40, H - 40, { color: C.w });
        text(ctx, 'GREEN >', W - 40, H - 40, { color: C.w });
        for (const it of items) {
          if (it.kind === 'coal') drawSprite(ctx, 'coal', W / 2, it.y, { scale: 3 });
          else drawSprite(ctx, 'present', W / 2, it.y, { scale: 3, recolor: it.kind === 'green' ? { r: 'g' } : null });
        }
        for (const f of flying) {
          const x = W / 2 + (f.tx - W / 2) * f.p;
          const y = f.y + (f.ty - f.y) * f.p - Math.sin(f.p * Math.PI) * 30;
          if (f.kind === 'coal') drawSprite(ctx, 'coal', x, y, { scale: 2 });
          else drawSprite(ctx, 'present', x, y, { scale: 2, recolor: f.kind === 'green' ? { r: 'g' } : null });
        }
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
