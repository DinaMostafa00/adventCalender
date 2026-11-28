// Renders what's behind each door into the cabinet body.
import { spriteURL } from './pixel.js';
import { sfx } from './sound.js';
import { daysUntil } from './calendar.js';

const games = import.meta.glob('./games/*.js');

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of [].concat(children)) if (c) node.append(c);
  return node;
}

/** append, skipping null/undefined */
const add = (parent, ...nodes) => parent.append(...nodes.filter(Boolean));

const hero = (name) => el('img', { class: 'hero-sprite', src: spriteURL(name, 8), alt: '' });

function comeBack(day, ctx) {
  if (!ctx.isToday || day.day >= 24) return null;
  return el('p', { class: 'small', text: `COME BACK TOMORROW FOR DOOR ${day.day + 1}!` });
}

function renderJoke(day, ctx) {
  return (body) => {
    const reveal = el('button', { class: 'btn gold', type: 'button', text: 'TAP FOR PUNCHLINE' });
    const out = el('div', { 'aria-live': 'polite' });
    reveal.addEventListener('click', () => {
      reveal.remove();
      out.append(
        el('p', { class: 'punchline', text: day.punchline }),
        el('p', { class: 'small', text: 'BA-DUM-TSS!' }),
      );
      sfx.rimshot();
    });
    add(body, hero(day.icon), el('p', { class: 'big-text', text: day.setup }), reveal, out, comeBack(day, ctx));
    reveal.focus();
  };
}

function renderRiddle(day, ctx) {
  return (body) => {
    const feedback = el('p', { class: 'feedback', 'aria-live': 'polite' });
    let tries = 0;
    const buttons = day.options.map((text, i) =>
      el('button', {
        class: 'option', type: 'button', text: `${'ABCD'[i]}. ${text}`,
        onclick: (e) => {
          const btn = e.currentTarget;
          tries++;
          if (i === day.answer) {
            btn.classList.add('is-right');
            buttons.forEach((b) => (b.disabled = true));
            feedback.textContent = `CORRECT! ${day.explain}${tries === 1 ? ' FIRST TRY!' : ''}`;
            sfx.win();
          } else {
            btn.classList.add('is-wrong');
            btn.disabled = true;
            feedback.textContent = 'NOPE! TRY AGAIN...';
            sfx.miss();
          }
        },
      }),
    );
    add(body, hero(day.icon), el('p', { class: 'big-text', text: day.question }), el('div', { class: 'options' }, buttons), feedback, comeBack(day, ctx));
    buttons[0].focus();
  };
}

function renderDoodle(day, ctx) {
  return async (body) => {
    const { mountDoodle } = await import('./doodles.js');
    const wrap = el('div');
    add(body, wrap, el('p', { class: 'big-text', text: day.caption }), comeBack(day, ctx));
    return mountDoodle(wrap, day.scene);
  };
}

function renderGame(day, ctx) {
  return async (body) => {
    const loader = games[`./games/${day.game}.js`];
    if (!loader) throw new Error(`Missing game ${day.game}`);
    const [{ default: def }, { mountGame }] = await Promise.all([loader(), import('./engine/frame.js')]);
    const wrap = el('div', { class: 'game-wrap' });
    add(body, wrap, comeBack(day, ctx));
    return mountGame(wrap, def, { day: day.day, title: day.title });
  };
}

function renderFinale(day, ctx) {
  return async (body) => {
    const { mountFinale } = await import('./finale.js');
    return mountFinale(body, ctx);
  };
}

export function renderDay(day, ctx) {
  switch (day.type) {
    case 'joke': return renderJoke(day, ctx);
    case 'riddle': return renderRiddle(day, ctx);
    case 'doodle': return renderDoodle(day, ctx);
    case 'game': return renderGame(day, ctx);
    case 'finale': return renderFinale(day, ctx);
    default: throw new Error(`Unknown day type ${day.type}`);
  }
}

export function renderDenied(n, today) {
  return (body) => {
    const wait = daysUntil(n, today);
    body.append(
      el('div', { class: 'denied' }, [
        el('img', { class: 'hero-sprite', src: spriteURL('lock', 10), alt: '' }),
        el('h3', { text: 'ACCESS DENIED' }),
        el('p', { class: 'eyes', text: '👀' }),
        el('p', { class: 'big-text', text: `NICE TRY! DOOR ${n} IS STILL LOCKED.` }),
        el('p', { class: 'coin', text: `INSERT COIN ON DEC ${n}` }),
        el('p', { class: 'small', text: wait === 1 ? 'ONLY 1 MORE SLEEP...' : `${wait} MORE SLEEPS TO GO...` }),
      ]),
    );
  };
}
