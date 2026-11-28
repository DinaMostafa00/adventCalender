import { rect, text, particles, floaters, pick, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const OBSTACLES = ['tree', 'snowman', 'present'];

export default {
  id: 'reindeerDash',
  icon: 'reindeer',
  duration: null,
  scoreLabel: 'SCORE',
  help: ['SWIPE / TAP LEFT-RIGHT', 'OR USE ARROWS', 'DODGE · GRAB CARROTS'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const LANES = [W / 2 - 64, W / 2, W / 2 + 64];
    const PY = H - 50;
    let lane = 1;
    let x = LANES[1];
    let things = [];
    let speed = 140;
    let dist = 0;
    let carrots = 0;
    let nextRow = 0.6;
    let t = 0;
    let crashed = 0;
    let lastFree = 1;

    function move(d) {
      const n = Math.max(0, Math.min(2, lane + d));
      if (n !== lane) { lane = n; sfx.select(); }
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        if (crashed) {
          crashed -= dt; fx.update(dt);
          if (crashed <= 0) { g.done = true; g.doneText = 'OOF! CRASHED'; }
          return;
        }
        speed = Math.min(340, 140 + t * 6);
        dist += speed * dt;
        if (input.keyPressed('ArrowLeft', 'a') || input.swipe === 'left') move(-1);
        if (input.keyPressed('ArrowRight', 'd') || input.swipe === 'right') move(1);
        if (input.released && !input.swipe) move(input.x < x - 10 ? -1 : input.x > x + 10 ? 1 : 0);
        x += (LANES[lane] - x) * Math.min(1, dt * 18);

        nextRow -= dt;
        if (nextRow <= 0) {
          nextRow = Math.max(0.34, 0.72 - t * 0.012) * (180 / speed);
          // keep a free lane reachable from the last free lane
          const free = Math.max(0, Math.min(2, lastFree + pick([-1, 0, 1])));
          lastFree = free;
          const blockTwo = t > 8 && Math.random() < 0.55;
          const blocked = [0, 1, 2].filter((l) => l !== free);
          if (Math.random() < 0.5) blocked.reverse();
          // always at least one obstacle per row; often two
          blocked.forEach((l, i) => {
            if (i === 0 || blockTwo || Math.random() < 0.4) things.push({ lane: l, y: -12, kind: pick(OBSTACLES) });
          });
          if (Math.random() < 0.3) things.push({ lane: free, y: -12, kind: 'carrot' });
        }
        for (const th of things) {
          th.y += speed * dt;
          if (!th.gone && th.lane === lane && Math.abs(th.y - PY) < 16) {
            th.gone = true;
            if (th.kind === 'carrot') { carrots++; sfx.coin(); fl.add(LANES[th.lane], PY - 20, '+15', C.o); fx.burst(LANES[th.lane], PY, 8, [C.o, C.g]); }
            else { crashed = 0.9; sfx.hit(); sfx.lose(); shake(0.4); fx.burst(x, PY, 22, [C.b, C.w, C.r], 100); }
          }
        }
        things = things.filter((th) => !th.gone && th.y < H + 20);
        g.score = Math.floor(dist / 25) + carrots * 15;
        fx.update(dt);
        fl.update(dt);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.w);
        // forest edges
        rect(ctx, 0, 0, 20, H, C.t); rect(ctx, W - 20, 0, 20, H, C.t);
        for (let y = -((dist * 1) % 40); y < H; y += 40) {
          drawSprite(ctx, 'tree', 10, y, { scale: 1 }); drawSprite(ctx, 'tree', W - 10, y + 20, { scale: 1 });
        }
        // lane markers
        for (let y = -((dist) % 24); y < H; y += 24) {
          rect(ctx, W / 2 - 32, y, 2, 10, C.S);
          rect(ctx, W / 2 + 32, y, 2, 10, C.S);
        }
        for (const th of things) drawSprite(ctx, th.kind, LANES[th.lane], th.y, { scale: 2 });
        if (!crashed) drawSprite(ctx, 'reindeer', x, PY, { scale: 2 });
        fx.draw(ctx);
        fl.draw(ctx);
        rect(ctx, 0, 18, W, 12, 'rgba(26,28,44,.6)');
        text(ctx, `CARROTS ${carrots}`, W / 2, 20, { color: C.o });
      },
    };
    return g;
  },
};
