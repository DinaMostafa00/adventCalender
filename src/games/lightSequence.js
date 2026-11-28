import { nightSky, rect, text, randInt, particles, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

const LIGHTS = [
  { color: 'r', key: 'ArrowUp', freq: 392, label: '^' },
  { color: 'y', key: 'ArrowRight', freq: 494, label: '>' },
  { color: 'u', key: 'ArrowDown', freq: 587, label: 'v' },
  { color: 'g', key: 'ArrowLeft', freq: 659, label: '<' },
];

export default {
  id: 'lightSequence',
  icon: 'bulb',
  duration: null,
  scoreLabel: 'ROUNDS',
  help: ['WATCH THE LIGHTS', 'REPEAT THE PATTERN', 'IT GETS LONGER + FASTER'],
  create({ W, H, input, sfx, shake }) {
    const fx = particles();
    // diamond layout so each bulb sits in the direction of its arrow key
    const pos = [
      { x: W / 2, y: 100 }, { x: W / 2 + 72, y: 175 },
      { x: W / 2, y: 250 }, { x: W / 2 - 72, y: 175 },
    ];
    const seq = [randInt(0, 3), randInt(0, 3)];
    let state = 'show';
    let showIdx = 0;
    let timer = 0.8;
    let lit = -1;
    let litT = 0;
    let inputIdx = 0;
    let t = 0;
    let msg = 'WATCH...';

    const step = () => Math.max(0.24, 0.55 - seq.length * 0.025);

    function light(i) {
      lit = i; litT = Math.min(0.3, step() * 0.7);
      sfx.note(LIGHTS[i].freq, 0.2);
    }
    function nextRound() {
      seq.push(randInt(0, 3));
      state = 'show'; showIdx = 0; timer = 0.9; inputIdx = 0; msg = 'WATCH...';
    }

    function press(i) {
      light(i);
      fx.burst(pos[i].x, pos[i].y, 8, [C[LIGHTS[i].color], C.w]);
      if (i !== seq[inputIdx]) {
        sfx.lose(); shake(0.35);
        lit = seq[inputIdx]; litT = 1.2;
        g.done = true; g.doneText = 'WRONG LIGHT!';
        return;
      }
      inputIdx++;
      if (inputIdx === seq.length) {
        g.score++;
        msg = 'NICE!';
        sfx.coin();
        state = 'pause'; timer = 0.7;
      }
    }

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        litT -= dt;
        if (litT <= 0) lit = -1;
        if (state === 'show') {
          timer -= dt;
          if (timer <= 0) {
            if (showIdx < seq.length) { light(seq[showIdx]); showIdx++; timer = step(); }
            else { state = 'input'; msg = 'YOUR TURN!'; }
          }
        } else if (state === 'input') {
          LIGHTS.forEach((l, i) => { if (input.keyPressed(l.key)) press(i); });
          if (input.pressed && !g.done) {
            const i = pos.findIndex((p) => Math.abs(input.x - p.x) < 34 && Math.abs(input.y - p.y) < 36);
            if (i >= 0) press(i);
          }
        } else if (state === 'pause') {
          timer -= dt;
          if (timer <= 0) nextRound();
        }
        fx.update(dt);
      },
      draw(ctx) {
        nightSky(ctx, W, H, t);
        // wire connecting the bulbs
        pos.forEach((p, i) => {
          const on = lit === i;
          if (on) { ctx.globalAlpha = 0.35; rect(ctx, p.x - 32, p.y - 34, 64, 68, C[LIGHTS[i].color]); ctx.globalAlpha = 1; }
          drawSprite(ctx, 'bulb', p.x, p.y, { scale: 6, recolor: on ? { y: LIGHTS[i].color, w: 'w' } : { y: 'e', w: 'd' } });
          text(ctx, LIGHTS[i].label, p.x, p.y + 28, { color: C.S, shadow: null });
        });
        text(ctx, msg, W / 2, 30, { size: 10, color: state === 'input' ? C.l : C.y });
        text(ctx, `LENGTH ${seq.length}`, W / 2, H - 22, { color: C.c });
        fx.draw(ctx);
      },
    };
    return g;
  },
};
