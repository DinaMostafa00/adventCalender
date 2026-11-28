import { nightSky, rect, text, particles, C } from '../engine/engine.js';
import { drawSprite } from '../pixel.js';

// "Jingle Bells" chorus (public domain). [note, beats]
const NOTE_FREQ = { C: 523, D: 587, E: 659, F: 698, G: 784 };
const LANE_OF = { C: 0, D: 0, E: 1, F: 2, G: 2 };
const HALF_A = [['E', 1], ['E', 1], ['E', 2], ['E', 1], ['E', 1], ['E', 2], ['E', 1], ['G', 1], ['C', 1.5], ['D', 0.5], ['E', 4],
  ['F', 1], ['F', 1], ['F', 1.5], ['F', 0.5], ['F', 1], ['E', 1], ['E', 1], ['E', 0.5], ['E', 0.5]];
const SONG = [
  ...HALF_A, ['E', 1], ['D', 1], ['D', 1], ['E', 1], ['D', 2], ['G', 2],
  ...HALF_A, ['G', 1], ['G', 1], ['F', 1], ['D', 1], ['C', 4],
];
const BEAT = 0.34;
const LEAD = 2.2;
const SPEED = 165;
const LANES = [60, 120, 180];
const KEYS = [['a', 'ArrowLeft'], ['s', 'ArrowDown', 'ArrowUp'], ['d', 'ArrowRight']];

export default {
  id: 'jingleJam',
  icon: 'bell',
  duration: null,
  scoreLabel: 'POINTS',
  help: ['TAP THE LANE WHEN', 'A BELL HITS THE LINE', 'KEYS: A S D / ARROWS'],
  create({ W, H, input, sfx }) {
    const fx = particles();
    const HIT_Y = H - 56;
    let songT = -LEAD;
    let combo = 0;
    let best = 0;
    const flashes = [0, 0, 0];
    let judge = null;

    let beat = 0;
    const notes = SONG.map(([n, b]) => {
      const note = { time: beat * BEAT, lane: LANE_OF[n], freq: NOTE_FREQ[n], hit: false, missed: false };
      beat += b;
      return note;
    });
    const end = notes[notes.length - 1].time + 1.6;

    function tap(lane) {
      flashes[lane] = 0.15;
      let target = null;
      let bestDiff = Infinity;
      for (const n of notes) {
        if (n.hit || n.missed || n.lane !== lane) continue;
        const diff = Math.abs(n.time - songT);
        if (diff < bestDiff) { bestDiff = diff; target = n; }
      }
      if (target && bestDiff < 0.12) {
        target.hit = true;
        combo++;
        best = Math.max(best, combo);
        const perfect = bestDiff < 0.05;
        g.score += (perfect ? 10 : 5) + Math.min(combo, 20);
        judge = { txt: perfect ? 'PERFECT!' : 'GOOD', c: perfect ? C.y : C.l, life: 0.5 };
        sfx.note(target.freq, 0.22);
        fx.burst(LANES[lane], HIT_Y, perfect ? 12 : 6, [C.y, C.w]);
      } else {
        sfx.note(220, 0.05);
        combo = 0; // tapping wildly breaks your combo
        g.score = Math.max(0, g.score - 2);
      }
    }

    const g = {
      score: 0,
      update(dt) {
        songT += dt;
        if (input.pressed) tap(input.x < 90 ? 0 : input.x < 150 ? 1 : 2);
        KEYS.forEach((ks, lane) => { if (input.keyPressed(...ks)) tap(lane); });
        for (const n of notes) {
          if (!n.hit && !n.missed && songT - n.time > 0.14) {
            n.missed = true; combo = 0;
            judge = { txt: 'MISS', c: C.r, life: 0.5 };
          }
        }
        flashes.forEach((f, i) => (flashes[i] = Math.max(0, f - dt)));
        if (judge) { judge.life -= dt; if (judge.life <= 0) judge = null; }
        fx.update(dt);
        if (songT > end) { g.done = true; g.doneText = `SONG DONE! COMBO ${best}`; }
      },
      draw(ctx) {
        nightSky(ctx, W, H, songT);
        LANES.forEach((x, i) => {
          rect(ctx, x - 22, 18, 44, H, flashes[i] > 0 ? 'rgba(255,205,117,.18)' : 'rgba(59,93,201,.18)');
          rect(ctx, x - 22, 18, 2, H, 'rgba(244,244,244,.08)');
        });
        rect(ctx, 30, HIT_Y - 1, W - 60, 3, C.y);
        LANES.forEach((x, i) => {
          rect(ctx, x - 16, HIT_Y + 14, 32, 22, flashes[i] > 0 ? C.y : C.e);
          text(ctx, 'ASD'[i], x, HIT_Y + 21, { color: flashes[i] > 0 ? C.k : C.S, shadow: null });
        });
        for (const n of notes) {
          if (n.hit || (n.missed && songT - n.time > 0.5)) continue;
          const y = HIT_Y - (n.time - songT) * SPEED;
          if (y < 10 || y > H) continue;
          drawSprite(ctx, 'bell', LANES[n.lane], y, { scale: 2, recolor: n.missed ? { y: 'd', o: 'e' } : null });
        }
        fx.draw(ctx);
        if (judge) text(ctx, judge.txt, W / 2, HIT_Y - 60, { size: 12, color: judge.c });
        if (combo > 2) text(ctx, `${combo} COMBO`, W / 2, 26, { color: C.c });
        if (songT < 0) text(ctx, String(Math.ceil(-songT)), W / 2, H / 2 - 40, { size: 24, color: C.y });
      },
    };
    return g;
  },
};
