import { nightSky, rect, rand, particles, floaters, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const PW = 40;

export default {
  id: 'gingerJump',
  icon: 'gingerbread',
  duration: null,
  scoreLabel: 'HEIGHT',
  help: ['HOLD LEFT / RIGHT SIDE', 'OR USE ARROWS', 'CRUMBLY ONES BREAK!'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    const fl = floaters();
    let x = W / 2;
    let y = H - 60;          // world y (smaller = higher)
    let vy = -380;
    let cam = 0;             // world y at top of screen
    let best = 0;
    let plats = [];
    let topPlat = H - 40;
    let t = 0;
    let face = 1;
    let candy = [];

    function addPlat(py) {
      const height = Math.max(0, (H - py) / 10);
      // the main route is always solid or moving (so it's always climbable)…
      const kind = height > 60 && Math.random() < 0.38 ? 'move' : 'solid';
      plats.push({ x: rand(PW / 2 + 4, W - PW / 2 - 4), y: py, kind, vx: kind === 'move' ? rand(30, 60) * (Math.random() < 0.5 ? -1 : 1) : 0, broken: false });
      // …crumbly cookies are extra traps placed between them
      if (height > 100 && Math.random() < 0.35) plats.push({ x: rand(PW / 2 + 4, W - PW / 2 - 4), y: py + rand(18, 30), kind: 'crumble', vx: 0, broken: false });
      if (Math.random() < 0.12) candy.push({ x: rand(16, W - 16), y: py - 30 });
    }
    plats.push({ x: W / 2, y: H - 40, kind: 'solid', vx: 0 });
    for (let py = H - 90; py > -400; py -= rand(46, 62)) { addPlat(py); topPlat = py; }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        let dir = (input.key('ArrowRight') || input.key('d') ? 1 : 0) - (input.key('ArrowLeft') || input.key('a') ? 1 : 0);
        if (!dir && input.down) dir = input.x < W / 2 ? -1 : 1;
        if (dir) face = dir;
        x += dir * 160 * dt;
        if (x < -8) x = W + 8;
        if (x > W + 8) x = -8;
        const prevY = y;
        vy += 820 * dt;
        y += vy * dt;
        // land on platforms only when falling
        if (vy > 0) {
          for (const p of plats) {
            if (p.broken) continue;
            if (prevY + 13 <= p.y && y + 13 >= p.y && Math.abs(x - p.x) < PW / 2 + 5) {
              if (p.kind === 'crumble') { p.broken = true; sfx.miss(); fx.burst(p.x, p.y - cam, 10, [C.b, C.o]); continue; }
              y = p.y - 13; vy = -380; sfx.jump();
              break;
            }
          }
        }
        for (const p of plats) if (p.vx) { p.x += p.vx * dt; if (p.x < PW / 2 || p.x > W - PW / 2) p.vx *= -1; }
        for (const c of candy) if (!c.got && Math.abs(c.x - x) < 14 && Math.abs(c.y - y) < 16) {
          c.got = true; best += 25; sfx.coin(); fl.add(c.x, c.y - cam - 10, '+25', C.y);
        }
        // camera follows upward only
        const targetCam = y - H * 0.42;
        if (targetCam < cam) cam = targetCam;
        while (topPlat > cam - 80) { topPlat -= rand(46, 62) + Math.min(12, -cam / 400); addPlat(topPlat); }
        plats = plats.filter((p) => p.y < cam + H + 40);
        candy = candy.filter((c) => !c.got && c.y < cam + H + 40);
        g.score = Math.max(g.score, Math.floor((H - 60 - y) / 10) + best);
        if (y - cam > H + 20) { sfx.lose(); shake(0.3); g.done = true; g.doneText = 'CRUMBS! YOU FELL'; }
        fx.update(dt);
        fl.update(dt);
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        for (const p of plats) {
          if (p.broken) continue;
          const sy = p.y - cam;
          if (p.kind === 'crumble') {
            rect(ctx, p.x - PW / 2, sy, PW, 6, C.b);
            for (let i = 0; i < PW; i += 8) rect(ctx, p.x - PW / 2 + i + 2, sy + 2, 2, 2, C.k);
          } else {
            for (let i = 0; i < PW; i += 8) rect(ctx, p.x - PW / 2 + i, sy, 8, 6, (i / 8) % 2 ? C.w : C.r);
            if (p.kind === 'move') rect(ctx, p.x - PW / 2, sy + 6, PW, 1, C.y);
          }
        }
        for (const c of candy) drawSprite(ctx, 'candy', c.x, c.y - cam, { scale: 2 });
        drawSprite(ctx, 'gingerbread', x, y - cam, { scale: 2, flip: face < 0 });
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
