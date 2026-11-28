import '@fontsource/press-start-2p/latin-400.css';
import './style.css';
import { DAYS, DOOR_ORDER } from './days.js';
import { resolveToday, getPhase, doorState, daysUntil, unlockedUpTo, TOTAL_DOORS } from './calendar.js';
import { storage } from './storage.js';
import { sfx, isMuted, setMuted, onMuteChange, unlockAudio } from './sound.js';
import { spriteURL } from './pixel.js';
import { startSnow } from './snow.js';
import { openCabinet, onCabinetClose } from './cabinet.js';
import { renderDay, renderDenied } from './content.js';

// `?day=N` preview only works in local development (npm run dev).
// Production builds (GitHub Pages) ignore it, so visitors can't skip ahead with the URL.
const today = resolveToday(new Date(), import.meta.env.DEV ? location.search : '');
const phase = getPhase(today);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (id) => document.getElementById(id);
const doorsEl = $('doors');
const walker = $('walker');
const dayByNumber = new Map(DAYS.map((d) => [d.day, d]));

// Each house: roof colour (sprite letter), wall, and the muted colour of its locked door.
const VARIANTS = [
  { roof: 'r', wall: '#8f563b', panel: '#a8707a', ink: '#f3dde0' }, // dusty rose
  { roof: 't', wall: '#3f7a78', panel: '#6f9e94', ink: '#e3f2ee' }, // sage
  { roof: 'u', wall: '#5d275d', panel: '#8c6aa8', ink: '#efe4f7' }, // lavender
  { roof: 'v', wall: '#3d4f86', panel: '#6f86b8', ink: '#e5ebf8' }, // periwinkle
];
const BIG = { panel: '#c29a63', ink: '#fff3dc' }; // muted gold for door 24


/* ---------- Status texts ---------- */
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 'S'}`;

function statusText() {
  if (phase === 'before') return `GAME STARTS IN ${plural(daysUntil(1, today), 'DAY')}!`;
  if (phase === 'during') {
    const left = TOTAL_DOORS - today.getDate();
    return `DAY ${today.getDate()} UNLOCKED! ${left ? `${left} TO GO` : 'FINAL DOOR!'}`;
  }
  return 'FREE PLAY · ALL 24 DOORS OPEN';
}

function updateHud() {
  $('stat-opened').textContent = `DOORS ${storage.openedCount()}/${TOTAL_DOORS}`;
}

/* ---------- Doors ---------- */
function buildDoor(n, index) {
  const day = dayByNumber.get(n);
  const v = VARIANTS[index % VARIANTS.length];
  const big = n === TOTAL_DOORS;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `door${big ? ' is-big' : ''}`;
  btn.dataset.day = String(n);
  btn.style.setProperty('--wall', v.wall);
  btn.style.setProperty('--panel', big ? BIG.panel : v.panel);
  btn.style.setProperty('--panel-ink', big ? BIG.ink : v.ink);
  btn.innerHTML = `
    ${big ? `<img class="bow" src="${spriteURL('star', 4)}" alt="">` : `<img class="roof" src="${spriteURL('roof', 4, { r: v.roof })}" alt="">`}
    <span class="house">
      <span class="window">
        <img class="peek" src="${spriteURL(day.icon, 4)}" alt="">
        <span class="panel"><span class="num">${n}</span></span>
      </span>
    </span>`;
  return btn;
}

function updateDoor(btn) {
  const n = Number(btn.dataset.day);
  const state = doorState(n, today);
  const visited = state !== 'locked' && storage.isOpened(n);
  btn.classList.toggle('is-locked', state === 'locked');
  btn.classList.toggle('is-open', state === 'open');
  btn.classList.toggle('is-today', state === 'today');
  btn.classList.toggle('is-visited', visited);
  btn.querySelector('.tag')?.remove();
  btn.querySelector('.mini-lock')?.remove();
  if (state === 'today' && !visited) {
    btn.insertAdjacentHTML('beforeend', '<span class="tag" aria-hidden="true">NEW!</span>');
  }
  if (state === 'locked') {
    btn.querySelector('.panel').insertAdjacentHTML('beforeend', `<img class="mini-lock" src="${spriteURL('lock', 2)}" alt="">`);
  }
  const label = state === 'locked'
    ? `Day ${n}, locked until December ${n}`
    : `Day ${n}, ${state === 'today' ? 'new today' : 'open'}${visited ? ', already opened' : ''}`;
  btn.setAttribute('aria-label', label);
}

function renderDoors() {
  doorsEl.innerHTML = '';
  DOOR_ORDER.forEach((n, i) => doorsEl.append(buildDoor(n, i)));
  // decorations that fill the 3 spare grid cells around the big centre gift
  [['deco-a', 'snowman'], ['deco-b', 'tree'], ['deco-c', 'tree']].forEach(([cls, name]) => {
    const d = document.createElement('div');
    d.className = `deco ${cls}`;
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<img src="${spriteURL(name, 4)}" alt="">`;
    doorsEl.append(d);
  });
  doorsEl.querySelectorAll('.door').forEach(updateDoor);
}

function openDoor(btn) {
  const n = Number(btn.dataset.day);
  const state = doorState(n, today);
  if (state === 'locked') {
    sfx.denied();
    btn.classList.remove('is-shaking');
    void btn.offsetWidth;
    btn.classList.add('is-shaking');
    openCabinet({ title: `DOOR ${n} · LOCKED`, render: renderDenied(n, today), returnTo: btn });
    return;
  }
  const day = dayByNumber.get(n);
  const show = () => {
    btn.classList.remove('is-opening');
    storage.markOpened(n);
    updateDoor(btn);
    updateHud();
    openCabinet({
      title: `DAY ${n} · ${day.title}`,
      render: renderDay(day, { isToday: state === 'today', today }),
      returnTo: btn,
    });
    if (n === TOTAL_DOORS) import('./confetti.js').then((m) => m.confettiStorm());
  };
  sfx.open();
  if (reducedMotion) return show();
  btn.classList.add('is-opening');
  setTimeout(show, 420);
}

/* ---------- Walker (little elf that walks to the selected door) ---------- */
let walkTimer = null;
let walkerX = null;
function moveWalker(btn, instant = false) {
  const house = btn.querySelector('.house');
  // stand at the bottom-right corner of the house, feet on the "street"
  const x = btn.offsetLeft + btn.offsetWidth - walker.offsetWidth * 0.55;
  const y = btn.offsetTop + house.offsetTop + house.offsetHeight - walker.offsetHeight * 0.55;
  if (walkerX !== null && x !== walkerX) walker.classList.toggle('is-flipped', x < walkerX);
  walkerX = x;
  if (instant || reducedMotion) walker.style.transition = 'none';
  walker.style.left = `${x}px`;
  walker.style.top = `${y}px`;
  if (instant || reducedMotion) { void walker.offsetWidth; walker.style.transition = ''; return; }
  let step = false;
  clearInterval(walkTimer);
  walkTimer = setInterval(() => { step = !step; walker.src = spriteURL(step ? 'elfStep' : 'elf', 3); }, 110);
  setTimeout(() => { clearInterval(walkTimer); walker.src = spriteURL('elf', 3); }, 460);
}

/* ---------- Keyboard navigation (arcade menu style) ---------- */
function neighbour(from, key) {
  const a = from.getBoundingClientRect();
  const ax = a.left + a.width / 2;
  const ay = a.top + a.height / 2;
  let best = null;
  let bestScore = Infinity;
  for (const b of doorsEl.querySelectorAll('.door')) {
    if (b === from) continue;
    const r = b.getBoundingClientRect();
    const dx = r.left + r.width / 2 - ax;
    const dy = r.top + r.height / 2 - ay;
    const ok = { ArrowRight: dx > 10, ArrowLeft: dx < -10, ArrowDown: dy > 10, ArrowUp: dy < -10 }[key];
    if (!ok) continue;
    const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
    const score = horizontal ? Math.abs(dx) + Math.abs(dy) * 3 : Math.abs(dy) + Math.abs(dx) * 3;
    if (score < bestScore) { bestScore = score; best = b; }
  }
  return best;
}

doorsEl.addEventListener('keydown', (e) => {
  if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
  const current = e.target.closest('.door');
  if (!current) return;
  e.preventDefault();
  const next = neighbour(current, e.key);
  if (next) { next.focus(); sfx.select(); }
});
doorsEl.addEventListener('focusin', (e) => { const d = e.target.closest('.door'); if (d) moveWalker(d); });
let lastHover = null;
doorsEl.addEventListener('pointerover', (e) => {
  const d = e.target.closest('.door');
  if (d && e.pointerType === 'mouse' && d !== lastHover) { lastHover = d; moveWalker(d); }
});
doorsEl.addEventListener('click', (e) => { const d = e.target.closest('.door'); if (d) openDoor(d); });

onCabinetClose(() => { doorsEl.querySelectorAll('.door').forEach(updateDoor); updateHud(); });

/* ---------- Mute ---------- */
const muteBtn = $('mute-btn');
function renderMute(m) {
  muteBtn.textContent = m ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-label', m ? 'Sound is off. Turn sound on' : 'Sound is on. Turn sound off');
}
muteBtn.addEventListener('click', () => { setMuted(!isMuted()); unlockAudio(); sfx.select(); });
onMuteChange(renderMute);
renderMute(isMuted());

/* ---------- Elf mouse pointer ---------- */
const root = document.documentElement;
root.style.setProperty('--cursor', `url("${spriteURL('elf', 2)}") 13 1, auto`);
root.style.setProperty('--cursor-hover', `url("${spriteURL('elfStep', 2)}") 13 1, pointer`);
// show the walking elf only while navigating with the keyboard (mouse users have the elf pointer)
window.addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow') || e.key === 'Tab') document.body.classList.add('is-keyboard'); }, true);
window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') document.body.classList.remove('is-keyboard'); });
// if nothing is focused (e.g. started with a click), the first arrow key jumps to today's door
window.addEventListener('keydown', (e) => {
  if (!e.key.startsWith('Arrow') || document.activeElement !== document.body || $('cabinet').open || $('app').hidden) return;
  e.preventDefault();
  focusDoor()?.focus({ preventScroll: false });
});

/* ---------- Boot ---------- */
function focusDoor() {
  const target = unlockedUpTo(today) || 1;
  return doorsEl.querySelector(`[data-day="${target}"]`);
}

function start(e) {
  // e.detail === 0 means the button was activated with the keyboard (Enter/Space), not a click/tap
  const viaKeyboard = e?.detail === 0;
  unlockAudio();
  sfx.start();
  const title = $('title-screen');
  title.classList.add('is-leaving');
  const app = $('app');
  app.hidden = false;
  if (!reducedMotion) app.classList.add('is-entering');
  const door = focusDoor();
  walker.src = spriteURL('elf', 3);
  requestAnimationFrame(() => {
    moveWalker(door, true);
    // only jump focus to today's door for keyboard players, so mouse/touch users don't see a focus outline
    if (viaKeyboard) door.focus({ preventScroll: true });
    else startBtn.blur();
  });
  setTimeout(() => title.remove(), reducedMotion ? 0 : 520);
}

document.querySelectorAll('[data-sprite]').forEach((img) => { img.src = spriteURL(img.dataset.sprite, 4); });
$('title-status').textContent = statusText();
$('status').textContent = statusText();
renderDoors();
updateHud();
startSnow($('snow'));
window.addEventListener('resize', () => { const f = document.activeElement?.closest?.('.door') || focusDoor(); moveWalker(f, true); });

const startBtn = $('start-btn');
startBtn.addEventListener('click', start, { once: true });
startBtn.focus();
