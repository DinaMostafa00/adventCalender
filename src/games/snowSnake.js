import { rect, randInt, particles, floaters, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const CELL = 16;
const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

export default {
  id: 'snowSnake',
  icon: 'snowman',
  duration: null,
  scoreLabel: 'FLAKES',
  help: ['SWIPE OR ARROWS TO TURN', 'EAT SNOWFLAKES TO GROW', "DON'T HIT WALLS OR YOU!"],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    const COLS = Math.floor(W / CELL);
    const ROWS = Math.floor((H - 22) / CELL);
    const OX = (W - COLS * CELL) / 2;
    const OY = 20;
    let snake = [[5, 8], [4, 8], [3, 8]];
    let dir = DIRS.right;
    const queue = [];
    let stepT = 0;
    let food = null;
    let gold = null;
    let t = 0;
    let dead = 0;

    const free = () => {
      for (let i = 0; i < 200; i++) {
        const c = [randInt(0, COLS - 1), randInt(0, ROWS - 1)];
        if (!snake.some(([x, y]) => x === c[0] && y === c[1]) && !(food && food[0] === c[0] && food[1] === c[1])) return c;
      }
      return [0, 0];
    };
    food = free();

    function turn(name) {
      const d = DIRS[name];
      const last = queue.length ? queue[queue.length - 1] : dir;
      if (d[0] === -last[0] && d[1] === -last[1]) return; // no instant reverse
      if (d === last) return;
      if (queue.length < 2) queue.push(d);
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        if (dead) { dead -= dt; fx.update(dt); if (dead <= 0) { g.done = true; g.doneText = 'SNOWBALL SPLAT!'; } return; }
        if (input.keyPressed('ArrowLeft', 'a')) turn('left');
        if (input.keyPressed('ArrowRight', 'd')) turn('right');
        if (input.keyPressed('ArrowUp', 'w')) turn('up');
        if (input.keyPressed('ArrowDown', 's')) turn('down');
        if (input.swipe) turn(input.swipe);
        else if (input.released) {
          // tap: turn toward the tap, relative to the head
          const [hx, hy] = snake[0];
          const dx = input.x - (OX + hx * CELL + CELL / 2);
          const dy = input.y - (OY + hy * CELL + CELL / 2);
          if (dir[0] !== 0) turn(dy < 0 ? 'up' : 'down'); else turn(dx < 0 ? 'left' : 'right');
        }
        stepT += dt;
        const interval = Math.max(0.065, 0.15 - g.score * 0.004);
        while (stepT >= interval && !dead) {
          stepT -= interval;
          if (queue.length) dir = queue.shift();
          const [hx, hy] = snake[0];
          const nx = hx + dir[0];
          const ny = hy + dir[1];
          if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || snake.some(([x, y], i) => i < snake.length - 1 && x === nx && y === ny)) {
            dead = 0.8; sfx.hit(); sfx.lose(); shake(0.35);
            fx.burst(OX + hx * CELL + 8, OY + hy * CELL + 8, 20, [C.w, C.c]);
            break;
          }
          snake.unshift([nx, ny]);
          if (nx === food[0] && ny === food[1]) {
            g.score++; sfx.pop();
            fx.burst(OX + nx * CELL + 8, OY + ny * CELL + 8, 8, [C.w, C.c]);
            food = free();
            if (!gold && Math.random() < 0.18) gold = { c: free(), life: 5 };
          } else if (gold && nx === gold.c[0] && ny === gold.c[1]) {
            g.score += 3; sfx.coin(); fl.add(OX + nx * CELL + 8, OY + ny * CELL - 6, '+3', C.y);
            gold = null;
          } else snake.pop();
        }
        if (gold) { gold.life -= dt; if (gold.life <= 0) gold = null; }
        fx.update(dt);
        fl.update(dt);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.k);
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) rect(ctx, OX + x * CELL, OY + y * CELL, CELL, CELL, (x + y) % 2 ? C.n : '#26315f');
        rect(ctx, OX - 2, OY - 2, COLS * CELL + 4, 2, C.c); rect(ctx, OX - 2, OY + ROWS * CELL, COLS * CELL + 4, 2, C.c);
        rect(ctx, OX - 2, OY, 2, ROWS * CELL, C.c); rect(ctx, OX + COLS * CELL, OY, 2, ROWS * CELL, C.c);
        drawSprite(ctx, 'flake', OX + food[0] * CELL + 8, OY + food[1] * CELL + 8, { scale: 2 });
        if (gold && (gold.life > 1.5 || Math.floor(t * 8) % 2)) drawSprite(ctx, 'goldflake', OX + gold.c[0] * CELL + 8, OY + gold.c[1] * CELL + 8, { scale: 2 });
        snake.forEach(([x, y], i) => {
          const px = OX + x * CELL; const py = OY + y * CELL;
          rect(ctx, px + 1, py + 1, CELL - 2, CELL - 2, i === 0 ? C.w : i % 2 ? '#dfe7ec' : C.w);
          rect(ctx, px + 1, py + CELL - 4, CELL - 2, 3, C.S);
          if (i === 0) {
            rect(ctx, px + 4, py + 5, 2, 2, C.k); rect(ctx, px + 10, py + 5, 2, 2, C.k);
            rect(ctx, px + 7, py + 8, 4, 2, C.o);
          }
        });
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
