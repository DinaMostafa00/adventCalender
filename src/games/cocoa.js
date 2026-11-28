import { rect, text, rand, particles, floaters, C } from '../engine/engine.js';

export default {
  id: 'cocoa',
  icon: 'mug',
  duration: 45,
  scoreLabel: 'POINTS',
  help: ['HOLD TO POUR COCOA', 'LET GO INSIDE THE LINES', "DON'T OVERFLOW!"],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const MUG = { x: W / 2 - 50, y: 150, w: 100, h: 120 };
    let round = 0;
    let fill = 0;
    let state = 'ready';
    let judgeT = 0;
    let target = 0.7;
    let half = 0.1;
    let rate = 0.5;
    let wobble = 0;
    let t = 0;
    let spill = 0;

    function nextMug() {
      round++;
      fill = 0;
      state = 'ready';
      half = Math.max(0.035, 0.09 - round * 0.006);
      target = rand(0.45 + half, 0.92 - half);
      rate = rand(0.42, 0.62) + round * 0.03;
      wobble = round > 3 ? rand(0.2, 0.5) : 0;
    }
    nextMug();

    const holding = () => input.down || input.key(' ');

    const g = {
      score: 0, lives: 3, maxLives: 3,
      update(dt) {
        t += dt;
        if (state === 'ready' && holding()) state = 'pour';
        if (state === 'pour') {
          // flow speed wobbles on later mugs so you can't just count
          fill += rate * (1 + Math.sin(t * 7) * wobble) * dt;
          if (fill >= 1) {
            fill = 1; state = 'judge'; judgeT = 0.9; spill = 0.9;
            g.lives--; sfx.miss(); shake(0.3); fl.add(W / 2, MUG.y - 20, 'OVERFLOW!', C.r);
          } else if (!holding()) {
            state = 'judge'; judgeT = 0.8;
            const d = Math.abs(fill - target);
            if (d <= half * 0.35) { g.score += 5; sfx.coin(); fl.add(W / 2, MUG.y - 20, 'PERFECT! +5', C.y); fx.burst(W / 2, MUG.y, 18, [C.y, C.w, C.b]); }
            else if (d <= half) { g.score += 2; sfx.pop(); fl.add(W / 2, MUG.y - 20, 'GOOD +2', C.l); }
            else { g.lives--; sfx.miss(); fl.add(W / 2, MUG.y - 20, fill < target ? 'TOO LITTLE!' : 'TOO MUCH!', C.r); }
          }
        }
        if (state === 'judge') {
          judgeT -= dt;
          if (judgeT <= 0) { if (g.lives <= 0) { g.done = true; g.doneText = 'OUT OF MUGS!'; } else nextMug(); }
        }
        spill = Math.max(0, spill - dt);
        fx.update(dt);
        fl.update(dt);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.v);
        for (let x = 0; x < W; x += 16) rect(ctx, x, 0, 8, H, 'rgba(0,0,0,.1)');
        rect(ctx, 0, MUG.y + MUG.h + 4, W, H, C.b);
        rect(ctx, 0, MUG.y + MUG.h + 4, W, 3, C.o);
        // pot
        rect(ctx, W / 2 - 40, 34, 56, 34, C.d);
        rect(ctx, W / 2 + 16, 44, 24, 8, C.d);
        rect(ctx, W / 2 - 40, 34, 56, 4, C.S);
        // stream
        if (state === 'pour') rect(ctx, W / 2 + 34, 52, 6, MUG.y + MUG.h * (1 - fill) - 52, C.b);
        // mug
        const { x, y, w, h } = MUG;
        rect(ctx, x - 4, y - 4, w + 8, h + 8, C.k);
        rect(ctx, x + w + 4, y + 20, 20, 60, C.k);
        rect(ctx, x + w + 4, y + 30, 10, 40, C.v);
        rect(ctx, x, y, w, h, C.w);
        const level = h * fill;
        rect(ctx, x, y + h - level, w, level, C.b);
        if (fill > 0.02) rect(ctx, x, y + h - level, w, 3, C.o);
        // target band
        const top = y + h * (1 - target - half);
        const bot = y + h * (1 - target + half);
        ctx.globalAlpha = 0.35;
        rect(ctx, x, top, w, bot - top, C.l);
        ctx.globalAlpha = 1;
        rect(ctx, x - 10, top, 8, 2, C.l); rect(ctx, x - 10, bot - 2, 8, 2, C.l);
        rect(ctx, x + w + 2, top, 8, 2, C.l); rect(ctx, x + w + 2, bot - 2, 8, 2, C.l);
        if (spill > 0) for (let i = 0; i < 6; i++) rect(ctx, x - 6 + i * 22, y - 4 + ((t * 60 + i * 9) % 30), 6, 4, C.b);
        text(ctx, `MUG ${round}`, W / 2, H - 22, { color: C.y });
        if (state === 'ready' && Math.floor(t * 2) % 2 === 0) text(ctx, 'HOLD TO POUR', W / 2, 96, { color: C.w });
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
