// The arcade "cabinet" modal. Uses <dialog> for built-in focus trapping and Esc to close.
const dlg = document.getElementById('cabinet');
const titleEl = document.getElementById('cabinet-title');
const body = document.getElementById('cabinet-body');

let cleanup = null;
let token = 0;
let returnFocus = null;
const closeListeners = new Set();

function runCleanup() {
  try { cleanup?.(); } catch (e) { console.error(e); }
  cleanup = null;
}

/**
 * @param {{ title: string, render: (el: HTMLElement) => (Function|void|Promise<Function|void>), returnTo?: HTMLElement }} opts
 */
export function openCabinet({ title, render, returnTo = null }) {
  runCleanup();
  const my = ++token;
  returnFocus = returnTo;
  titleEl.textContent = title;
  body.innerHTML = '';
  body.scrollTop = 0;
  if (!dlg.open) dlg.showModal();
  Promise.resolve(render(body))
    .then((fn) => {
      if (typeof fn !== 'function') return;
      if (my === token && dlg.open) cleanup = fn;
      else fn();
    })
    .catch((e) => {
      console.error(e);
      body.innerHTML = '<p class="big-text">OOPS! THIS DOOR IS STUCK.<br>TRY AGAIN.</p>';
    });
}

export function onCabinetClose(fn) { closeListeners.add(fn); }

dlg.addEventListener('close', () => {
  token++;
  runCleanup();
  body.innerHTML = '';
  closeListeners.forEach((fn) => fn());
  returnFocus?.focus({ preventScroll: true });
  returnFocus = null;
});

dlg.addEventListener('click', (e) => {
  if (e.target === dlg) dlg.close(); // backdrop
  if (e.target.closest('[data-close]')) dlg.close();
});
