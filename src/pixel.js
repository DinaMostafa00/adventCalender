// Turn text-grid sprites into canvases / data URLs.
// Palette: Sweetie 16 + a couple of extras, one letter per colour.
import { SPRITES } from './art/sprites.js';

export const PALETTE = {
  k: '#1a1c2c', // ink
  v: '#5d275d', // plum
  r: '#b13e53', // red
  o: '#ef7d57', // orange
  y: '#ffcd75', // gold
  l: '#a7f070', // lime
  g: '#38b764', // green
  t: '#257179', // teal / dark green
  n: '#29366f', // navy
  u: '#3b5dc9', // blue
  B: '#41a6f6', // sky
  c: '#73eff7', // ice
  w: '#f4f4f4', // snow
  S: '#94b0c2', // silver
  d: '#566c86', // slate
  e: '#333c57', // coal
  b: '#8f563b', // brown
  s: '#f6c6a0', // skin
  p: '#f4a6b0', // pink
};

const cache = new Map();

/**
 * @param {string} name   sprite name from SPRITES
 * @param {object} recolor e.g. { r: 'u' } swaps red for blue
 * @returns {HTMLCanvasElement} 1px-per-pixel canvas
 */
export function sprite(name, recolor = null) {
  const key = name + (recolor ? JSON.stringify(recolor) : '');
  if (cache.has(key)) return cache.get(key);
  const rows = SPRITES[name];
  if (!rows) throw new Error(`Unknown sprite: ${name}`);
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const letter = recolor?.[ch] ?? ch;
      const color = PALETTE[letter];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    });
  });
  cache.set(key, canvas);
  return canvas;
}

const urlCache = new Map();
/** Data URL scaled up so it stays crisp even without image-rendering support. */
export function spriteURL(name, scale = 4, recolor = null) {
  const key = `${name}@${scale}${recolor ? JSON.stringify(recolor) : ''}`;
  if (urlCache.has(key)) return urlCache.get(key);
  const src = sprite(name, recolor);
  const c = document.createElement('canvas');
  c.width = src.width * scale;
  c.height = src.height * scale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, c.width, c.height);
  const url = c.toDataURL();
  urlCache.set(key, url);
  return url;
}

/** Draw a sprite centred at (x, y) with optional flip/scale. */
export function drawSprite(ctx, name, x, y, { scale = 1, flip = false, recolor = null, rotate = 0 } = {}) {
  const s = sprite(name, recolor);
  const w = s.width * scale;
  const h = s.height * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (rotate) ctx.rotate(rotate);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(s, Math.round(-w / 2), Math.round(-h / 2), w, h);
  ctx.restore();
}
