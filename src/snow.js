// Low-res pixel snowfall behind everything.
export function startSnow(canvas) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  const SCALE = 3;
  let flakes = [];
  let w = 0;
  let h = 0;

  function resize() {
    w = Math.ceil(window.innerWidth / SCALE);
    h = Math.ceil(window.innerHeight / SCALE);
    canvas.width = w;
    canvas.height = h;
    const count = Math.round((w * h) / 900);
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: Math.random() < 0.2 ? 2 : 1,
      v: 6 + Math.random() * 10,
      drift: Math.random() * Math.PI * 2,
    }));
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.v * dt * (f.s === 2 ? 1.4 : 1);
      f.drift += dt;
      f.x += Math.sin(f.drift) * 4 * dt;
      if (f.y > h) { f.y = -2; f.x = Math.random() * w; }
      ctx.fillStyle = f.s === 2 ? '#f4f4f4' : 'rgba(244,244,244,.6)';
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}
