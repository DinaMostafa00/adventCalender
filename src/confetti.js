// Full-screen pixel confetti storm. Uses a manual popover so it renders in the
// top layer, above the open <dialog>.
import { PALETTE as P } from './pixel.js';

const COLORS = [P.r, P.y, P.g, P.B, P.p, P.w, P.l, P.o, P.c];
const SCALE = 3;

export function confettiStorm({ duration = 5 } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let canvas = document.getElementById('confetti');
  if (!canvas) return;
  const usePopover = typeof canvas.showPopover === 'function';
  const w = Math.ceil(window.innerWidth / SCALE);
  const h = Math.ceil(window.innerHeight / SCALE);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  try { if (usePopover) { if (canvas.matches(':popover-open')) canvas.hidePopover(); canvas.showPopover(); } else canvas.classList.add('is-fallback'); } catch { /* ignore */ }

  const pieces = [];
  const add = (x, y, vx, vy) => pieces.push({
    x, y, vx, vy,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    flip: Math.random() * Math.PI * 2,
    spin: 6 + Math.random() * 10,
    sway: Math.random() * Math.PI * 2,
    big: Math.random() < 0.35,
  });
  // two side cannons + a curtain from the top
  for (let i = 0; i < 140; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
    const s = 120 + Math.random() * 140;
    add(0, h, Math.cos(a + 0.6) * s, Math.sin(a) * s);
    add(w, h, -Math.cos(a + 0.6) * s, Math.sin(a) * s);
  }
  let curtain = duration * 0.6;

  let last = performance.now();
  let elapsed = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;
    curtain -= dt;
    if (curtain > 0) for (let i = 0; i < 4; i++) add(Math.random() * w, -4, (Math.random() - 0.5) * 20, 10 + Math.random() * 30);
    ctx.clearRect(0, 0, w, h);
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.vy += 90 * dt;
      p.vx *= 0.985;
      p.vy = Math.min(p.vy, 55);
      p.sway += dt * 3;
      p.flip += p.spin * dt;
      p.x += (p.vx + Math.sin(p.sway) * 12) * dt;
      p.y += p.vy * dt;
      if (p.y > h + 4) { pieces.splice(i, 1); continue; }
      const thin = Math.abs(Math.cos(p.flip)) < 0.4; // "tumbling" look
      const pw = p.big ? (thin ? 1 : 3) : thin ? 1 : 2;
      const ph = p.big ? 2 : 1;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), pw, ph);
    }
    if (pieces.length && elapsed < duration + 6) requestAnimationFrame(frame);
    else {
      ctx.clearRect(0, 0, w, h);
      try { if (usePopover) canvas.hidePopover(); else canvas.classList.remove('is-fallback'); } catch { /* ignore */ }
    }
  }
  requestAnimationFrame(frame);
}
