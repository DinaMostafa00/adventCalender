import { nightSky, rect, particles, text, C } from '../engine/engine.js';

const WRAPS = [
  [C.r, C.y], [C.g, C.r], [C.u, C.w], [C.v, C.y], [C.o, C.g], [C.B, C.r], [C.y, C.r],
];
const BH = 14;

export default {
  id: 'giftStacker',
  icon: 'present',
  duration: null,
  scoreLabel: 'GIFTS',
  help: ['TAP TO DROP THE GIFT', 'STACK THEM HIGH!', 'OVERHANG GETS CUT OFF'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const BASE = H - 30;
    const stack = [{ x: W / 2 - 60, w: 120, wrap: [C.d, C.S] }];
    let cur = null;
    let debris = [];
    let floaters = [];
    let cam = 0;
    let t = 0;

    const topY = (i) => BASE - (i + 1) * BH; // world y of block i
    function newBlock() {
      const prev = stack[stack.length - 1];
      const n = stack.length;
      cur = { x: n % 2 ? -prev.w : W, w: prev.w, dir: n % 2 ? 1 : -1, speed: Math.min(220, 100 + n * 8), wrap: WRAPS[n % WRAPS.length], falling: false, y: 0 };
      cur.y = topY(n) - 46;
    }
    newBlock();

    function land() {
      const prev = stack[stack.length - 1];
      const left = Math.max(cur.x, prev.x);
      const right = Math.min(cur.x + cur.w, prev.x + prev.w);
      const overlap = right - left;
      if (overlap <= 2) {
        debris.push({ x: cur.x, y: cur.y, w: cur.w, vy: 0, vx: cur.x < prev.x ? -40 : 40, wrap: cur.wrap });
        sfx.lose(); shake(0.3);
        g.done = true; g.doneText = 'TOPPLED!';
        cur = null;
        return;
      }
      let x = left;
      let w = overlap;
      if (Math.abs(cur.x - prev.x) <= 2) {
        x = prev.x; w = prev.w; // perfect: snap
        g.score += 1; sfx.coin();
        floaters.push({ x: W / 2, y: topY(stack.length), txt: 'PERFECT! +1', life: 0.9 });
        fx.burst(W / 2, topY(stack.length), 16, [C.y, C.w]);
      } else {
        sfx.pop();
        const cutX = cur.x < prev.x ? cur.x : right;
        const cutW = cur.w - overlap;
        debris.push({ x: cutX, y: cur.y, w: cutW, vy: 0, vx: cur.x < prev.x ? -30 : 30, wrap: cur.wrap });
      }
      stack.push({ x, w, wrap: cur.wrap });
      g.score += 1;
      newBlock();
    }

    function drawGift(ctx, x, y, w, wrap) {
      rect(ctx, x, y - cam, w, BH, wrap[0]);
      rect(ctx, x, y - cam + BH - 2, w, 2, 'rgba(0,0,0,.25)');
      if (w > 8) rect(ctx, x + w / 2 - 2, y - cam, 4, BH, wrap[1]);
      rect(ctx, x, y - cam, w, 1, 'rgba(255,255,255,.3)');
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        if (cur && !cur.falling) {
          cur.x += cur.dir * cur.speed * dt;
          if (cur.x + cur.w > W + 10) cur.dir = -1;
          if (cur.x < -10) cur.dir = 1;
          if (input.anyPress()) cur.falling = true;
        } else if (cur && cur.falling) {
          cur.y += 420 * dt;
          if (cur.y >= topY(stack.length)) { cur.y = topY(stack.length); land(); }
        }
        const target = Math.min(0, topY(stack.length) - 130);
        cam += (target - cam) * Math.min(1, dt * 5);
        debris.forEach((d) => { d.vy += 500 * dt; d.y += d.vy * dt; d.x += d.vx * dt; });
        debris = debris.filter((d) => d.y - cam < H + 40);
        floaters.forEach((f) => { f.y -= 20 * dt; f.life -= dt; });
        floaters = floaters.filter((f) => f.life > 0);
        fx.update(dt);
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        // height markers
        for (let i = 10; i < stack.length + 12; i += 10) {
          const y = topY(i) - cam;
          if (y > 18 && y < H) { rect(ctx, 0, y, 10, 1, C.d); text(ctx, String(i), 12, y - 4, { align: 'left', color: C.d, shadow: null }); }
        }
        rect(ctx, 0, BASE - cam, W, H, C.w);
        rect(ctx, 0, BASE - cam, W, 2, C.S);
        stack.forEach((b, i) => drawGift(ctx, b.x, topY(i), b.w, b.wrap));
        if (cur) drawGift(ctx, cur.x, cur.y, cur.w, cur.wrap);
        for (const d of debris) drawGift(ctx, d.x, d.y, d.w, d.wrap);
        ctx.save(); ctx.translate(0, -cam); fx.draw(ctx); ctx.restore();
        for (const f of floaters) text(ctx, f.txt, f.x, f.y - cam - 12, { color: C.y });
      },
    };
    return g;
  },
};
