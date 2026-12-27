import { GRAVITY_INTERVAL_MS } from './config.js';
import { Game } from './game.js';
import { createRenderer } from './renderer.js';
import { createAudio } from './audio.js';
import { createHud } from './hud.js';
import { bindInput } from './input.js';

const game = new Game();
const renderer = createRenderer(document.getElementById('game'), document.getElementById('canvasWrap'), game);
const audio = createAudio();
const hud = createHud();

function refresh() {
  for (const event of game.drainEvents()) {
    if (event.type === 'beep') audio.beep(event.frequency, event.duration);
  }
  hud.update(game);
  renderer.draw();
}

bindInput({
  move(direction) { game.move(direction); refresh(); },
  pause() { game.togglePause(); refresh(); },
  restart() { game.restart(); refresh(); },
  toggleSound() {
    const enabled = audio.toggle();
    const button = document.getElementById('soundBtn');
    button.textContent = enabled ? '♫' : '♪';
    button.setAttribute('aria-pressed', String(!enabled));
  },
  modalAction() {
    if (game.gameOver || game.finished) game.restart();
    else game.togglePause();
    refresh();
  },
});

new ResizeObserver(renderer.resize).observe(document.getElementById('canvasWrap'));
renderer.resize();
refresh();
setInterval(() => { if (game.gravity()) refresh(); }, GRAVITY_INTERVAL_MS);
