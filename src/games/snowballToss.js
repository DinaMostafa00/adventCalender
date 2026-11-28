import { nightSky, rect, text, rand, particles, floaters, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

export default {
  id: 'snowballToss',
  icon: 'bucket',
  duration: 45,
  scoreLabel: 'BUCKETS',
  help: ['DRAG BACK + RELEASE', 'TO THROW (SLINGSHOT)', 'MIND THE WIND!'],
  create({ W, H, input, sfx }) {
    const fx = particles();
    const fl = floaters();
    const GROUND = H - 30;
    const START = { x: 36, y: GROUND - 34 };
    let ball = null;
    let aim = null;          // { dx, dy } pull vector
    let drag = null;
    let kbAngle = -0.9;
    let kbPower = 0.6;
    let bucket = null;
    let wind = 0;
    let streak = 0;
    let t = 0;
    let made = 0;

    function newTarget() {
      const moving = made >= 3;
      bucket = { x: rand(120, W - 24), y: GROUND - 7, vx: moving ? rand(20, 30 + made * 2) * (Math.random() < 0.5 ? -1 : 1) : 0 };
      wind = made >= 1 ? rand(-40, 40) : 0;
    }
    newTarget();

    function throwBall(vx, vy) {
      ball = { x: START.x, y: START.y, vx, vy, scored: false };
      sfx.jump();
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        if (!ball) {
          if (input.pressed) drag = { x: input.x, y: input.y };
          if (drag && input.down) aim = { dx: drag.x - input.x, dy: drag.y - input.y };
          if (drag && input.released) {
            if (aim && Math.hypot(aim.dx, aim.dy) > 8) {
              const len = Math.min(90, Math.hypot(aim.dx, aim.dy));
              const k = (len / Math.hypot(aim.dx, aim.dy)) * 3.6;
              throwBall(aim.dx * k, aim.dy * k);
            }
            drag = null; aim = null;
          }
          // keyboard aiming
          if (input.key('ArrowUp')) kbAngle = Math.max(-1.45, kbAngle - dt * 1.2);
          if (input.key('ArrowDown')) kbAngle = Math.min(-0.1, kbAngle + dt * 1.2);
          if (input.key('ArrowRight')) kbPower = Math.min(1, kbPower + dt * 0.6);
          if (input.key('ArrowLeft')) kbPower = Math.max(0.2, kbPower - dt * 0.6);
          if (input.keyPressed(' ', 'Enter')) throwBall(Math.cos(kbAngle) * kbPower * 324, Math.sin(kbAngle) * kbPower * 324);
        }
        if (bucket.vx) {
          bucket.x += bucket.vx * dt;
          if (bucket.x < 110 || bucket.x > W - 20) bucket.vx *= -1;
        }
        if (ball) {
          ball.vy += 300 * dt;
          ball.vx += wind * dt;
          const prevY = ball.y;
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          const top = bucket.y - 6;
          if (!ball.scored && prevY < top && ball.y >= top && Math.abs(ball.x - bucket.x) < 9) {
            ball.scored = true; made++; streak++;
            const pts = streak >= 3 ? 2 : 1;
            g.score += pts;
            sfx.coin();
            fl.add(bucket.x, bucket.y - 24, streak >= 3 ? `STREAK! +${pts}` : 'SWISH! +1', C.y);
            fx.burst(bucket.x, top, 16, [C.w, C.c, C.y]);
            ball = null;
            newTarget();
          } else if (ball.y > GROUND || ball.x > W + 10 || ball.x < -10) {
            fx.burst(Math.min(W - 4, Math.max(4, ball.x)), GROUND, 8, [C.w, C.S], 50);
            streak = 0;
            sfx.miss();
            ball = null;
          }
        }
        fx.update(dt);
        fl.update(dt);
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        rect(ctx, 0, GROUND, W, H - GROUND, C.w);
        rect(ctx, 0, GROUND, W, 2, C.S);
        // wind flag
        rect(ctx, W / 2, 30, 2, 26, C.S);
        const wl = Math.round(wind / 4);
        rect(ctx, wind >= 0 ? W / 2 + 2 : W / 2 + wl, 30, Math.abs(wl), 8, C.r);
        text(ctx, wind === 0 ? 'NO WIND' : `WIND ${wind > 0 ? '>' : '<'}${Math.abs(Math.round(wind / 10))}`, W / 2, 62, { color: C.c });
        // thrower
        drawSprite(ctx, 'snowman', 24, GROUND - 16, { scale: 2 });
        drawSprite(ctx, 'bucket', bucket.x, bucket.y, { scale: 2 });
        // aim preview (only the first part of the arc — you still have to judge it)
        let vx = 0; let vy = 0;
        if (aim && Math.hypot(aim.dx, aim.dy) > 8) {
          const len = Math.min(90, Math.hypot(aim.dx, aim.dy));
          const k = (len / Math.hypot(aim.dx, aim.dy)) * 3.6;
          vx = aim.dx * k; vy = aim.dy * k;
        } else if (!ball && !drag) { vx = Math.cos(kbAngle) * kbPower * 324; vy = Math.sin(kbAngle) * kbPower * 324; }
        if (!ball && (vx || vy)) {
          for (let i = 1; i <= 5; i++) {
            const tt = i * 0.06;
            rect(ctx, START.x + vx * tt, START.y + vy * tt + 150 * tt * tt, 2, 2, aim ? C.y : 'rgba(255,205,117,.4)');
          }
        }
        if (ball) drawSprite(ctx, 'snowball', ball.x, ball.y, { scale: 2 });
        else drawSprite(ctx, 'snowball', START.x, START.y, { scale: 2 });
        fx.draw(ctx);
        fl.draw(ctx);
      },
    };
    return g;
  },
};
