import { rect, rand, pick, particles, text, C } from '../engine/engine.js';
import { drawSprite, sprite } from '../pixel.js';

const DECOYS = [
  ['snowman'], ['tree'], ['present'], ['penguin'], ['gingerbread'], ['reindeer'],
  ['stocking'], ['bell'], ['candy'],
  ['elf', { g: 'r', r: 'g' }],   // red impostor elf
  ['elf', { g: 'u' }],           // blue impostor elf
  ['elf', { g: 't' }],           // dark-green impostor (sneaky!)
  ['elf', { g: 'l' }],           // lime impostor
];

export default {
  id: 'findElf',
  icon: 'elf',
  duration: 35,
  scoreLabel: 'FOUND',
  help: ['FIND THE GREEN ELF', 'WRONG TAP = -3 SEC', 'WATCH OUT FOR FAKES!'],
  create({ W, H, input, sfx, shake, addTime }) {
    const fx = particles();
    const floaters = [];
    let things = [];
    let elf = null;
    let round = 0;
    let t = 0;
    let reveal = 0;
    const TOP = 34;

    function place(count) {
      things = [];
      const spots = [];
      const tryPlace = (minDist) => {
        for (let a = 0; a < 60; a++) {
          const x = rand(16, W - 16);
          const y = rand(TOP + 16, H - 16);
          if (spots.every((s) => Math.hypot(s.x - x, s.y - y) > minDist)) { spots.push({ x, y }); return { x, y }; }
        }
        const x = rand(16, W - 16); const y = rand(TOP + 16, H - 16);
        spots.push({ x, y }); return { x, y };
      };
      const ep = tryPlace(26);
      elf = { ...ep, name: 'elf', recolor: null, flip: Math.random() < 0.5 };
      things.push(elf);
      for (let i = 0; i < count; i++) {
        const [name, recolor] = pick(DECOYS);
        const p = tryPlace(count > 30 ? 18 : 22);
        things.push({ ...p, name, recolor: recolor ?? null, flip: Math.random() < 0.5 });
      }
      things.sort((a, b) => a.y - b.y);
    }

    function next() { round++; place(Math.min(14 + round * 6, 52)); }
    next();

    const g = {
      score: 0,
      update(dt) {
        t += dt;
        reveal = Math.max(0, reveal - dt);
        if (input.pressed && input.y > TOP) {
          const s = sprite('elf');
          if (Math.abs(input.x - elf.x) <= s.width + 2 && Math.abs(input.y - elf.y) <= s.height + 2) {
            g.score++;
            sfx.coin();
            fx.burst(elf.x, elf.y, 18, [C.g, C.y, C.w]);
            floaters.push({ x: elf.x, y: elf.y, txt: 'FOUND!', c: C.l, life: 0.8 });
            next();
          } else {
            addTime(-3);
            sfx.miss();
            shake(0.15);
            floaters.push({ x: input.x, y: input.y, txt: '-3s', c: C.r, life: 0.7 });
          }
        }
        fx.update(dt);
        floaters.forEach((f) => { f.y -= 30 * dt; f.life -= dt; });
        for (let i = floaters.length - 1; i >= 0; i--) if (floaters[i].life <= 0) floaters.splice(i, 1);
      },
      draw(ctx) {
        rect(ctx, 0, 0, W, H, C.t);
        for (let i = 0; i < 60; i++) rect(ctx, (i * 71) % W, TOP + ((i * 37) % (H - TOP)), 2, 2, 'rgba(244,244,244,.25)');
        rect(ctx, 0, 18, W, 16, C.k);
        text(ctx, 'FIND ME:', W / 2 - 18, 22, { color: C.c });
        drawSprite(ctx, 'elf', W / 2 + 40, 26);
        for (const th of things) drawSprite(ctx, th.name, th.x, th.y, { scale: 2, recolor: th.recolor, flip: th.flip });
        fx.draw(ctx);
        ctx.font = '8px "Press Start 2P"';
        ctx.textAlign = 'center';
        for (const f of floaters) { ctx.fillStyle = f.c; ctx.fillText(f.txt, f.x, f.y - 18); }
      },
    };
    return g;
  },
};
