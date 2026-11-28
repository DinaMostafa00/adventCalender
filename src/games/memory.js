import { nightSky, rect, shuffle, particles, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const FACES = ['snowman', 'elf', 'tree', 'present', 'bell', 'penguin', 'reindeer', 'gingerbread'];
const CW = 46;
const CH = 56;
const GAP = 8;

export default {
  id: 'memory',
  icon: 'stocking',
  duration: 45,
  scoreLabel: 'SCORE',
  help: ['FLIP TWO CARDS', 'FIND ALL 8 PAIRS', 'MISS = -1 · BE QUICK!'],
  create(api) {
    const { W, H, input, sfx } = api;
    const fx = particles();
    const ox = (W - (CW * 4 + GAP * 3)) / 2;
    const oy = 40;
    const cards = shuffle([...FACES, ...FACES]).map((face, i) => ({
      face, i, col: i % 4, row: Math.floor(i / 4), up: false, matched: false, flip: 0,
    }));
    let open = [];
    let wait = 0;
    let cursor = 0;
    let t = 0;
    let pairs = 0;

    const pos = (c) => ({ x: ox + c.col * (CW + GAP), y: oy + c.row * (CH + GAP) });

    function choose(c) {
      if (wait > 0 || c.up || c.matched || open.length >= 2) return;
      c.up = true;
      open.push(c);
      sfx.select();
      if (open.length === 2) {
        const [a, b] = open;
        if (a.face === b.face) {
          a.matched = b.matched = true;
          open = [];
          pairs++;
          g.score += 10;
          sfx.coin();
          const p = pos(b);
          fx.burst(p.x + CW / 2, p.y + CH / 2, 14, [C.y, C.l, C.w]);
          if (pairs === FACES.length) {
            g.score += Math.ceil(api.timeLeft) * 2;
            g.done = true;
            g.doneText = 'ALL MATCHED!';
          }
        } else {
          wait = 0.55;
        }
      }
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        if (wait > 0) {
          wait -= dt;
          if (wait <= 0) { open.forEach((c) => (c.up = false)); open = []; sfx.miss(); g.score = Math.max(0, g.score - 1); }
        }
        const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 };
        for (const [k, d] of Object.entries(moves)) {
          if (input.keyPressed(k)) cursor = (cursor + d + 16) % 16;
        }
        if (input.keyPressed(' ', 'Enter')) choose(cards[cursor]);
        if (input.pressed) {
          const c = cards.find((c) => { const p = pos(c); return input.x >= p.x && input.x <= p.x + CW && input.y >= p.y && input.y <= p.y + CH; });
          if (c) { cursor = c.i; choose(c); }
        }
        for (const c of cards) c.flip += ((c.up || c.matched ? 1 : 0) - c.flip) * Math.min(1, dt * 14);
        fx.update(dt);
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        for (const c of cards) {
          const { x, y } = pos(c);
          const showFace = c.flip > 0.5;
          const squash = Math.abs(c.flip - 0.5) * 2; // 1 → 0 → 1 while flipping
          const w = Math.max(2, CW * squash);
          const cx = x + (CW - w) / 2;
          rect(ctx, cx - 2, y - 2, w + 4, CH + 4, C.k);
          if (showFace) {
            rect(ctx, cx, y, w, CH, c.matched ? C.l : C.w);
            if (squash > 0.6) drawSprite(ctx, c.face, x + CW / 2, y + CH / 2, { scale: 2 });
          } else {
            rect(ctx, cx, y, w, CH, C.r);
            rect(ctx, cx + 3, y + 3, Math.max(0, w - 6), CH - 6, C.v);
            if (squash > 0.6) drawSprite(ctx, 'star', x + CW / 2, y + CH / 2, { scale: 2 });
          }
          if (c.i === cursor && document.activeElement?.classList.contains('game-canvas')) {
            rect(ctx, x - 4, y - 4, CW + 8, 2, C.y); rect(ctx, x - 4, y + CH + 2, CW + 8, 2, C.y);
            rect(ctx, x - 4, y - 4, 2, CH + 8, C.y); rect(ctx, x + CW + 2, y - 4, 2, CH + 8, C.y);
          }
        }
        fx.draw(ctx);
      },
    };
    return g;
  },
};
