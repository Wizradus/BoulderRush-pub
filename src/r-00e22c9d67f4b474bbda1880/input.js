import { KEY_INTERVAL_MS, TOUCH_INTERVAL_MS } from './config.js';

const KEY_MAP = Object.freeze({
  arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
});

export function bindInput({ move, pause, restart, toggleSound, modalAction }) {
  let lastMove = -Infinity;
  let held = null;
  let holdTimer = null;
  const stop = () => {
    held?.classList.remove('pressed');
    held = null;
    clearInterval(holdTimer);
    holdTimer = null;
  };
  window.addEventListener('keydown', event => {
    if (document.getElementById('codeDialog').open || event.target?.matches?.('input, textarea, select, [contenteditable]')) return;
    const key = event.key.toLowerCase();
    const direction = KEY_MAP[key];
    if (direction) {
      event.preventDefault();
      const now = performance.now();
      if (now - lastMove > KEY_INTERVAL_MS) {
        move(direction);
        lastMove = now;
      }
    } else if (!event.repeat && (key === 'p' || key === 'escape')) {
      stop();
      pause();
    } else if (!event.repeat && key === 'r') {
      stop();
      restart();
    }
  });
  const button = id => document.getElementById(id);
  button('pauseBtn').addEventListener('click', () => { stop(); pause(); });
  button('resetBtn').addEventListener('click', () => { stop(); restart(); });
  button('soundBtn').addEventListener('click', toggleSound);
  button('modalBtn').addEventListener('click', modalAction);
  document.querySelectorAll('.key[data-dir]').forEach(btn => {
    btn.addEventListener('pointerdown', event => {
      event.preventDefault();
      stop();
      held = btn;
      btn.classList.add('pressed');
      move(btn.dataset.dir);
      if (held === btn) holdTimer = setInterval(() => { if (held === btn) move(btn.dataset.dir); }, TOUCH_INTERVAL_MS);
    });
    for (const name of ['pointerup', 'pointercancel', 'pointerleave']) {
      btn.addEventListener(name, () => { if (held === btn) stop(); });
    }
    // Permit keyboard activation of the visible direction buttons.
    btn.addEventListener('click', event => { if (event.detail === 0) move(btn.dataset.dir); });
  });
  window.addEventListener('blur', stop);
  return { stop };
}
