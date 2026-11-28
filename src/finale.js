// Day 24: fireworks, credits, badge and best-score recap.
import { rect, text, C } from './engine/engine.js';
import { DAYS } from './days.js';
import { storage } from './storage.js';
import { sfx } from './sound.js';

const W = 240;
const H = 200;
const COLORS = [C.y, C.r, C.g, C.B, C.p, C.w, C.l];
const CREDITS = ['THANK YOU FOR PLAYING', '24 DOORS', '10 GAMES · 5 JOKES', '4 RIDDLES · 4 DOODLES', 'MADE WITH LOVE', 'MERRY CHRISTMAS!', 'SEE YOU NEXT DECEMBER'];

export function mountFinale(body) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  canvas.className = 'doodle-canvas';
  canvas.style.cursor = 'pointer';
  canvas.setAttribute('aria-label', 'Fireworks. Tap to launch more.');
  const ctx = canvas.getContext('2d');

  const rockets = [];
  const sparks = [];
  let auto = 0;
  let t = 0;
  let last = performance.now();
  let raf = 0;

  function launch(x = 30 + Math.random() * (W - 60), targetY = 30 + Math.random() * 70, loud = false) {
    rockets.push({ x, y: H, vy: -(H - targetY) * 1.6, targetY, color: COLORS[Math.floor(Math.random() * COLORS.length)] });
    if (loud) sfx.firework();
  }
  function explode(r) {
    const n = 28 + Math.floor(Math.random() * 16);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const s = 40 + Math.random() * 40;
      sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1 + Math.random() * 0.6, color: Math.random() < 0.3 ? C.w : r.color });
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    const rc = canvas.getBoundingClientRect();
    launch(((e.clientX - rc.left) / rc.width) * W, ((e.clientY - rc.top) / rc.height) * H, true);
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    auto -= dt;
    if (auto <= 0) { launch(); auto = 0.45 + Math.random() * 0.6; }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * dt;
      r.vy *= 0.985;
      if (r.y <= r.targetY) { explode(r); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; s.vx *= 0.98; s.life -= dt;
      if (s.life <= 0) sparks.splice(i, 1);
    }
    // draw
    ctx.fillStyle = 'rgba(26,28,44,.35)';
    ctx.fillRect(0, 0, W, H);
    for (const r of rockets) rect(ctx, r.x, r.y, 2, 4, C.y);
    for (const s of sparks) rect(ctx, s.x, s.y, 2, 2, Math.floor(s.life * 10) % 3 === 0 ? C.w : s.color);
    // village silhouette
    rect(ctx, 0, H - 26, W, 26, C.n);
    for (let i = 0; i < 6; i++) {
      rect(ctx, i * 42 + 4, H - 44, 30, 20, C.n);
      rect(ctx, i * 42 + 14, H - 38, 6, 6, (Math.floor(t * 2) + i) % 3 ? C.y : C.e);
    }
    rect(ctx, 0, H - 8, W, 8, C.w);
    text(ctx, 'MERRY', W / 2, 54, { size: 16, color: C.y });
    text(ctx, 'CHRISTMAS!', W / 2, 76, { size: 16, color: C.w });
    const line = CREDITS[Math.floor(t / 2.2) % CREDITS.length];
    text(ctx, line, W / 2, H - 22, { size: 8, color: C.c });
    raf = requestAnimationFrame(frame);
  }

  rect(ctx, 0, 0, W, H, C.k);
  body.append(canvas);

  const allOpened = storage.openedCount() >= 24;
  const wrap = document.createElement('div');
  const msg = document.createElement('p');
  msg.className = 'big-text';
  msg.textContent = "YOU MADE IT TO CHRISTMAS EVE! THANK YOU FOR PLAYING ALL DECEMBER. TAP THE SKY FOR MORE FIREWORKS.";
  wrap.append(msg);
  if (allOpened) {
    const badge = document.createElement('div');
    badge.className = 'badge';
    badge.textContent = '🏆 ALL 24 CLEARED!';
    wrap.append(badge);
  } else {
    const p = document.createElement('p');
    p.className = 'small';
    p.textContent = `YOU OPENED ${storage.openedCount()}/24 DOORS. OPEN THEM ALL FOR THE 🏆 BADGE!`;
    wrap.append(p);
  }
  const best = storage.allBest();
  const list = document.createElement('ul');
  list.className = 'recap';
  let total = 0;
  for (const d of DAYS.filter((x) => x.type === 'game')) {
    const li = document.createElement('li');
    const score = best[d.game] ?? 0;
    total += score;
    const a = document.createElement('span'); a.textContent = `DAY ${d.day} ${d.title}`;
    const b = document.createElement('span'); b.textContent = score ? String(score) : '—';
    li.append(a, b);
    list.append(li);
  }
  const totalP = document.createElement('p');
  totalP.className = 'punchline';
  totalP.textContent = `TOTAL HI-SCORE: ${total}`;
  wrap.append(totalP, list);
  body.append(wrap);

  sfx.win();
  document.fonts.load('8px "Press Start 2P"').finally(() => { raf = requestAnimationFrame((n) => { last = n; frame(n); }); });
  return () => cancelAnimationFrame(raf);
}
