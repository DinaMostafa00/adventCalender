import { rect, text, randInt, pick, particles, floaters, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const COLS = 5;
const ROWS = 6;
const CELL = 40;

/** Random path from the bottom row to the top row: moves up, left or right, never revisiting. */
function makePath(wiggle) {
  let col = randInt(0, COLS - 1);
  let row = ROWS - 1;
  const path = [[col, row]];
  const has = (c, r) => path.some(([pc, pr]) => pc === c && pr === r);
  while (row > 0) {
    const side = pick([-1, 1]);
    const steps = Math.random() < wiggle ? randInt(1, 2) : 0;
    for (let i = 0; i < steps; i++) {
      const nc = col + side;
      if (nc < 0 || nc >= COLS || has(nc, row)) break;
      col = nc; path.push([col, row]);
    }
    row--; path.push([col, row]);
  }
  return path;
}

export default {
  id: 'frozenPath',
  icon: 'footprints',
  duration: 60,
  scoreLabel: 'STEPS',
  help: ['MEMORISE THE SAFE ICE', 'THEN WALK IT FROM START', 'WRONG TILE = SPLASH!'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const OX = (W - COLS * CELL) / 2;
    const OY = 34;
    let level = 0;
    let path = [];
    let stepIdx = 0;
    let show = 0;
    let t = 0;
    let splash = null;

    function load() {
      level++;
      path = makePath(Math.min(0.85, 0.35 + level * 0.1));
      stepIdx = 0;
      show = Math.max(1.1, 2.6 - level * 0.2);
    }
    load();

    const pos = () => (stepIdx === 0 ? [path[0][0], ROWS] : path[stepIdx - 1]);

    function step(c, r) {
      if (show > 0 || splash) return;
      const [pc, pr] = pos();
      const adjacent = (c === pc && r === pr - 1) || (r === pr && Math.abs(c - pc) === 1);
      if (!adjacent) return;
      const [tc, tr] = path[stepIdx];
      if (c === tc && r === tr) {
        stepIdx++; g.score++; sfx.select();
        if (stepIdx === path.length) {
          g.score += 5; sfx.coin();
          fl.add(W / 2, OY + 20, `CROSSED! +5`, C.y);
          fx.burst(OX + c * CELL + CELL / 2, OY + r * CELL + CELL / 2, 20, [C.y, C.w, C.c]);
          load();
        }
      } else {
        g.lives--; sfx.miss(); shake(0.3);
        splash = { c, r, life: 0.9 };
        fx.burst(OX + c * CELL + CELL / 2, OY + r * CELL + CELL / 2, 16, [C.u, C.B, C.c]);
        fl.add(OX + c * CELL + CELL / 2, OY + r * CELL, 'SPLASH!', C.r);
      }
    }

    const g = {
      score: 0, lives: 3, maxLives: 3,
      update(dt) {
        t += dt;
        if (show > 0) show -= dt;
        if (splash) {
          splash.life -= dt;
          if (splash.life <= 0) {
            splash = null;
            if (g.lives <= 0) { g.done = true; g.doneText = 'BRRR! FELL IN'; return; }
            stepIdx = 0; show = Math.max(0.9, 2.0 - level * 0.15); // peek again, shorter
          }
        }
        const [pc, pr] = pos();
        if (input.keyPressed('ArrowUp', 'w')) step(pc, pr - 1);
        if (input.keyPressed('ArrowLeft', 'a')) step(pc - 1, pr);
        if (input.keyPressed('ArrowRight', 'd')) step(pc + 1, pr);
        if (input.pressed) {
          const c = Math.floor((input.x - OX) / CELL);
          const r = Math.floor((input.y - OY) / CELL);
          if (c >= 0 && c < COLS && r >= 0 && r < ROWS) step(c, r);
        }
        fx.update(dt);
        fl.update(dt);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.n);
        // shore top & bottom
        rect(ctx, 0, 18, W, OY - 20, C.w);
        rect(ctx, 0, OY + ROWS * CELL + 2, W, H, C.w);
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const x = OX + c * CELL; const y = OY + r * CELL;
          const onPath = path.findIndex(([pc, pr]) => pc === c && pr === r);
          const walked = onPath >= 0 && onPath < stepIdx;
          const reveal = show > 0 && onPath >= 0;
          rect(ctx, x + 1, y + 1, CELL - 2, CELL - 2, reveal ? C.l : walked ? C.w : (c + r) % 2 ? C.c : '#8ff5fa');
          rect(ctx, x + 6, y + 8, 10, 1, 'rgba(255,255,255,.6)');
          if (walked) drawSprite(ctx, 'footprints', x + CELL / 2, y + CELL / 2, { recolor: { w: 'S' } });
        }
        if (splash) rect(ctx, OX + splash.c * CELL + 4, OY + splash.r * CELL + 4, CELL - 8, CELL - 8, C.u);
        const [pc, pr] = pos();
        drawSprite(ctx, 'penguin', OX + pc * CELL + CELL / 2, OY + pr * CELL + CELL / 2, { scale: 2 });
        drawSprite(ctx, 'fish', OX + path[path.length - 1][0] * CELL + CELL / 2, OY - 8);
        if (show > 0) {
          rect(ctx, 0, OY + (ROWS * CELL) / 2 - 14, W, 28, 'rgba(26,28,44,.7)');
          text(ctx, 'MEMORISE!', W / 2, OY + (ROWS * CELL) / 2 - 6, { size: 12, color: C.l });
        }
        text(ctx, `LV ${level}`, W - 8, H - 14, { align: 'right', color: C.d, shadow: null });
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
