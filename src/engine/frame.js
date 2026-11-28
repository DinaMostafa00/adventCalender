// Shared game frame: TITLE → READY? → PLAY → SCORE CARD, identical for every mini-game.
import { createEngine, text, wrap, rect, panel, nightSky, particles, C } from './engine.js';
import { drawSprite } from '../pixel.js';
import { sfx } from '../sound.js';
import { storage } from '../storage.js';

export async function mountGame(container, def, { day, title }) {
  try { await document.fonts.load(`8px "Press Start 2P"`); } catch { /* fallback font is fine */ }

  const eng = createEngine(container, { width: def.width ?? 240, height: def.height ?? 320 });
  const { input, width: W, height: H } = eng;
  const confetti = particles();

  let phase = 'title';
  let t = 0;
  let game = null;
  let timeLeft = 0;
  let shakeT = 0;
  let result = null;
  let overReason = '';

  const api = {
    W, H, input, sfx,
    shake(s = 0.25) { shakeT = Math.max(shakeT, s); },
    particles,
    end(reason = 'GAME OVER') { if (phase === 'play') finish(reason); },
    get timeLeft() { return timeLeft; },
    addTime(s) { if (def.duration) timeLeft = Math.max(0, Math.min(def.duration, timeLeft + s)); },
  };

  function startRound() {
    game = def.create(api);
    phase = 'ready';
    t = 0;
    timeLeft = def.duration ?? 0;
    sfx.select();
  }

  function finish(reason) {
    phase = 'over';
    t = 0;
    overReason = reason;
    const score = Math.max(0, Math.floor(game.score ?? 0));
    result = { score, ...storage.submitScore(def.id, score) };
    if (result.isNew && score > 0) {
      sfx.win();
      confetti.burst(W / 2, H * 0.35, 40, [C.y, C.r, C.g, C.w, C.B], 120);
    } else {
      sfx.lose();
    }
  }

  function update(dt) {
    t += dt;
    shakeT = Math.max(0, shakeT - dt);
    confetti.update(dt);
    if (phase === 'title') {
      if (input.anyPress()) startRound();
    } else if (phase === 'ready') {
      if (t > 1.3) { phase = 'play'; t = 0; sfx.coin(); }
    } else if (phase === 'play') {
      game.update(dt);
      if (def.duration && phase === 'play') {
        timeLeft -= dt;
        if (timeLeft <= 0) { timeLeft = 0; finish(def.timeUpText ?? "TIME'S UP!"); }
      }
      if (game.done && phase === 'play') finish(game.doneText ?? 'GAME OVER');
    } else if (phase === 'over') {
      if (t > 1 && input.anyPress()) startRound();
    }
  }

  function drawHud(ctx) {
    if (game.hud === false) return;
    rect(ctx, 0, 0, W, 18, 'rgba(26,28,44,.75)');
    text(ctx, `${def.scoreLabel ?? 'SCORE'} ${Math.floor(game.score ?? 0)}`, 6, 5, { align: 'left' });
    if (def.duration) {
      const frac = timeLeft / def.duration;
      rect(ctx, W - 66, 6, 60, 6, C.e);
      rect(ctx, W - 66, 6, 60 * frac, 6, frac < 0.25 ? C.r : C.l);
    }
    if (game.maxLives) {
      for (let i = 0; i < game.maxLives; i++) {
        drawSprite(ctx, i < game.lives ? 'heart' : 'heartEmpty', W - (def.duration ? 82 : 12) - i * 10, 9);
      }
    }
  }

  function drawTitle(ctx) {
    nightSky(ctx, W, H, t);
    drawSprite(ctx, def.icon, W / 2, 70 + Math.round(Math.sin(t * 4)) * 2, { scale: 4 });
    const lines = wrap(ctx, title, W - 30, 12);
    lines.forEach((l, i) => text(ctx, l, W / 2, 118 + i * 18, { size: 12, color: C.y }));
    const y0 = 124 + lines.length * 18;
    def.help.forEach((l, i) => text(ctx, l, W / 2, y0 + i * 14, { color: C.c }));
    const best = storage.getBest(def.id);
    if (best) text(ctx, `YOUR BEST: ${best}`, W / 2, H - 70, { color: C.S });
    if (Math.floor(t * 2) % 2 === 0) text(ctx, '> TAP TO START <', W / 2, H - 44, { size: 10 });
  }

  function drawReady(ctx) {
    game.draw(ctx);
    rect(ctx, 0, 0, W, H, 'rgba(26,28,44,.55)');
    const label = t < 0.9 ? 'READY?' : 'GO!';
    text(ctx, label, W / 2, H / 2 - 10, { size: 20, color: label === 'GO!' ? C.l : C.y });
  }

  function drawCompactOver(ctx) {
    game.draw(ctx);
    const py = H - 70;
    panel(ctx, 8, py, W - 16, 62, { fill: C.k, border: C.y });
    text(ctx, `${overReason} ${result.score} ${def.scoreLabel ?? ''}`, W / 2, py + 8, { color: C.y });
    text(ctx, `DAY ${day} · SCREENSHOT IT! 📸`, W / 2, py + 26, { color: C.c });
    if (t > 1 && Math.floor(t * 2) % 2 === 0) text(ctx, '> TAP TO PLAY AGAIN <', W / 2, py + 44);
  }

  function drawOver(ctx) {
    if (def.compactOver) return drawCompactOver(ctx);
    game.draw(ctx);
    rect(ctx, 0, 0, W, H, 'rgba(26,28,44,.6)');
    const pw = W - 40;
    const ph = 176;
    const px = 20;
    const py = def.overPanelY ?? (H - ph) / 2;
    panel(ctx, px, py, pw, ph, { fill: C.k, border: C.y });
    text(ctx, overReason, W / 2, py + 12, { size: 10, color: C.r });
    text(ctx, def.scoreLabel ?? 'SCORE', W / 2, py + 34, { color: C.S });
    text(ctx, String(result.score), W / 2, py + 48, { size: 24, color: C.y });
    if (result.isNew && result.score > 0) {
      if (Math.floor(t * 4) % 2 === 0) text(ctx, '* NEW BEST! *', W / 2, py + 80, { color: C.l });
    } else {
      text(ctx, `BEST ${result.best}`, W / 2, py + 80, { color: C.S });
    }
    text(ctx, `DAY ${day} · ADVENT ARCADE`, W / 2, py + 102, { color: C.c });
    text(ctx, 'SCREENSHOT & TAG', W / 2, py + 120, { color: C.w });
    text(ctx, 'A FRIEND! 📸', W / 2, py + 132, { color: C.w });
    if (t > 1 && Math.floor(t * 2) % 2 === 0) text(ctx, '> PLAY AGAIN <', W / 2, py + 154, { color: C.y });
  }

  function draw(ctx) {
    ctx.save();
    if (shakeT > 0) ctx.translate(Math.round((Math.random() - 0.5) * 6), Math.round((Math.random() - 0.5) * 6));
    if (phase === 'title') drawTitle(ctx);
    else if (phase === 'ready') drawReady(ctx);
    else if (phase === 'play') { game.draw(ctx); drawHud(ctx); }
    else drawOver(ctx);
    confetti.draw(ctx);
    ctx.restore();
  }

  eng.start(update, draw);
  eng.canvas.setAttribute('aria-label', `${title} mini-game. ${def.help.join('. ')}. Press Enter or tap to start.`);
  eng.canvas.focus({ preventScroll: true });
  return () => eng.destroy();
}
