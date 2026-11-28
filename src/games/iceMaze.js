import { rect, text, particles, randInt, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const COLS = 9;
const ROWS = 11;
const CELL = 24;
const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

/** Slide from (x,y) in direction until blocked. Returns { x, y, path } */
export function slide(grid, x, y, [dx, dy]) {
  const path = [];
  while (!grid[y + dy]?.[x + dx]) { x += dx; y += dy; path.push([x, y]); }
  return { x, y, path };
}

/** Fewest moves to pass over the fish, or -1. */
export function solve(grid, sx, sy, fx, fy) {
  const seen = new Set([`${sx},${sy}`]);
  let frontier = [[sx, sy]];
  for (let moves = 1; moves <= 20 && frontier.length; moves++) {
    const next = [];
    for (const [x, y] of frontier) {
      for (const d of Object.values(DIRS)) {
        const r = slide(grid, x, y, d);
        if (r.path.some(([px, py]) => px === fx && py === fy)) return moves;
        const k = `${r.x},${r.y}`;
        if (!seen.has(k)) { seen.add(k); next.push([r.x, r.y]); }
      }
    }
    frontier = next;
  }
  return -1;
}

function makeLevel(level) {
  const minMoves = Math.min(3 + Math.floor(level / 2), 6);
  for (let attempt = 0; attempt < 400; attempt++) {
    const grid = Array.from({ length: ROWS }, (_, y) =>
      Array.from({ length: COLS }, (_, x) => (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1 ? 1 : Math.random() < 0.17 ? 1 : 0)));
    const free = [];
    grid.forEach((row, y) => row.forEach((v, x) => { if (!v) free.push([x, y]); }));
    const [sx, sy] = free[randInt(0, free.length - 1)];
    const [fx, fy] = free[randInt(0, free.length - 1)];
    if (sx === fx && sy === fy) continue;
    const m = solve(grid, sx, sy, fx, fy);
    if (m >= (attempt > 300 ? 2 : minMoves)) return { grid, start: [sx, sy], fish: [fx, fy], par: m };
  }
  // fallback: trivially solvable
  const grid = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1 ? 1 : 0)));
  return { grid, start: [1, 1], fish: [COLS - 2, ROWS - 2], par: 2 };
}

export default {
  id: 'iceMaze',
  icon: 'fish',
  duration: 60,
  scoreLabel: 'FISH',
  help: ['SWIPE OR USE ARROWS', 'PENGUIN SLIDES TO A ROCK', 'GRAB THE FISH!'],
  create({ W, H, input, sfx }) {
    const fx = particles();
    const OX = (W - COLS * CELL) / 2;
    const OY = 22 + (H - 22 - 22 - ROWS * CELL) / 2;
    let level = 0;
    let lvl = null;
    let px = 0; let py = 0;    // grid position
    let dx = 0; let dy = 0;    // draw position (px)
    let anim = null;
    let moves = 0;
    let t = 0;
    let face = 1;
    let banner = 0;
    const resetBtn = { x: W - 70, y: H - 20, w: 62, h: 16 };

    function load() {
      lvl = makeLevel(level);
      [px, py] = lvl.start;
      dx = px * CELL; dy = py * CELL;
      moves = 0;
      anim = null;
      banner = 1.2;
    }
    load();

    function resetLevel() {
      [px, py] = lvl.start;
      dx = px * CELL; dy = py * CELL;
      anim = null;
      sfx.miss();
    }

    function go(dir) {
      if (anim) return;
      const d = DIRS[dir];
      const r = slide(lvl.grid, px, py, d);
      if (!r.path.length) { sfx.select(); return; }
      if (d[0]) face = d[0];
      moves++;
      anim = { path: r.path, i: 0, prog: 0 };
      sfx.jump();
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        banner = Math.max(0, banner - dt);
        if (input.keyPressed('ArrowLeft', 'a')) go('left');
        else if (input.keyPressed('ArrowRight', 'd')) go('right');
        else if (input.keyPressed('ArrowUp', 'w')) go('up');
        else if (input.keyPressed('ArrowDown', 's')) go('down');
        else if (input.keyPressed('r')) resetLevel();
        if (input.released) {
          if (input.x >= resetBtn.x && input.y >= resetBtn.y && input.y <= resetBtn.y + resetBtn.h) {
            resetLevel();
          } else if (input.swipe) go(input.swipe);
          else {
            // tap: move toward the tap from the penguin
            const cx = OX + dx + CELL / 2; const cy = OY + dy + CELL / 2;
            const ddx = input.x - cx; const ddy = input.y - cy;
            if (Math.max(Math.abs(ddx), Math.abs(ddy)) > 10) go(Math.abs(ddx) > Math.abs(ddy) ? (ddx > 0 ? 'right' : 'left') : (ddy > 0 ? 'down' : 'up'));
          }
        }
        if (anim) {
          anim.prog += dt * 16;
          while (anim && anim.prog >= 1) {
            anim.prog -= 1;
            const [cx, cy] = anim.path[anim.i];
            px = cx; py = cy;
            if (px === lvl.fish[0] && py === lvl.fish[1]) {
              g.score++;
              sfx.coin();
              fx.burst(OX + px * CELL + CELL / 2, OY + py * CELL + CELL / 2, 20, [C.B, C.c, C.w, C.y]);
              level++;
              load();
              break;
            }
            anim.i++;
            if (anim.i >= anim.path.length) anim = null;
          }
          if (anim) {
            const [nx, ny] = anim.path[anim.i];
            dx = (px + (nx - px) * anim.prog) * CELL;
            dy = (py + (ny - py) * anim.prog) * CELL;
          } else { dx = px * CELL; dy = py * CELL; }
        }
        fx.update(dt);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.k);
        lvl.grid.forEach((row, y) => row.forEach((v, x) => {
          const X = OX + x * CELL; const Y = OY + y * CELL;
          if (v) {
            rect(ctx, X, Y, CELL, CELL, C.d);
            rect(ctx, X + 2, Y + 2, CELL - 6, CELL - 6, C.S);
            rect(ctx, X + 2, Y + 2, CELL - 6, 4, C.w);
          } else {
            rect(ctx, X, Y, CELL, CELL, (x + y) % 2 ? C.c : '#8ff5fa');
            if ((x * 7 + y * 3) % 5 === 0) rect(ctx, X + 5, Y + 6, 6, 1, C.w);
          }
        }));
        drawSprite(ctx, 'fish', OX + lvl.fish[0] * CELL + CELL / 2, OY + lvl.fish[1] * CELL + CELL / 2 + Math.round(Math.sin(t * 5)), { flip: true });
        drawSprite(ctx, 'penguin', OX + dx + CELL / 2, OY + dy + CELL / 2, { flip: face < 0 });
        fx.draw(ctx);
        rect(ctx, resetBtn.x, resetBtn.y, resetBtn.w, resetBtn.h, C.e);
        text(ctx, 'RESET', resetBtn.x + resetBtn.w / 2, resetBtn.y + 4);
        text(ctx, `LEVEL ${level + 1} · MOVES ${moves}`, 8, H - 16, { align: 'left', color: C.c });
        if (banner > 0) text(ctx, `LEVEL ${level + 1}`, W / 2, H / 2 - 8, { size: 16, color: C.y });
      },
    };
    return g;
  },
};
