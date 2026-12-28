import { GRAVITY_INTERVAL_MS } from './config.js';
import { Game } from './game.js';
import { createRenderer } from './renderer.js';
import { createAudio } from './audio.js';
import { createHud } from './hud.js';
import { bindInput } from './input.js';
import { initialLanguage } from './i18n.js';
import { levelFromCode } from './levels.js';
import { setupPwa } from './pwa.js';

const $ = id => document.getElementById(id);
const game = new Game();
const renderer = createRenderer($('game'), $('canvasWrap'), game);
const audio = createAudio();
const hud = createHud();
let storage;
try { storage = window.localStorage; } catch { /* storage disabled */ }
let language = initialLanguage(storage, navigator.language);
hud.setLanguage(language);
let timer;
function resetGravityTimer() {
  clearInterval(timer);
  timer = setInterval(() => { if (game.gravity()) refresh(); }, GRAVITY_INTERVAL_MS);
}
function refresh() {
  for (const event of game.drainEvents()) {
    if (event.type === 'beep') audio.beep(event.frequency, event.duration);
  }
  hud.update(game);
  renderer.draw();
}
function restartLevel() { game.restartLevel(); resetGravityTimer(); refresh(); }
const input = bindInput({
  move(direction) {
    const wellUses = game.wellUses, level = game.level;
    game.move(direction);
    // Let the player see the new direction for a full tick before rocks fall.
    if (game.wellUses !== wellUses || game.level !== level) {
      input.stop();
      resetGravityTimer();
    }
    refresh();
  },
  pause() { game.togglePause(); resetGravityTimer(); refresh(); },
  restart: restartLevel,
  toggleSound() {
    const enabled = audio.toggle();
    $('soundBtn').textContent = enabled ? '♫' : '🔇';
    $('soundBtn').setAttribute('aria-pressed', String(enabled));
  },
  modalAction() {
    if (game.gameOver) game.restartLevel();
    else game.togglePause();
    resetGravityTimer();
    refresh();
  }
});
$('langBtn').addEventListener('click', () => {
  language = language === 'cs' ? 'en' : 'cs';
  try { storage?.setItem('boulderrush.language', language); } catch { /* optional preference */ }
  hud.setLanguage(language);
  refresh();
});
const dialog = $('codeDialog');
let pausedForDialog = false;
function openCodeDialog() {
  input.stop();
  pausedForDialog = game.active;
  if (pausedForDialog) game.togglePause();
  $('codeInput').value = '';
  $('codeError').hidden = true;
  dialog.showModal();
  $('codeInput').focus();
  refresh();
}
$('codeBtn').addEventListener('click', openCodeDialog);
$('codePanelBtn').addEventListener('click', openCodeDialog);
$('codeCancel').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (pausedForDialog && game.paused) game.togglePause();
  pausedForDialog = false;
  resetGravityTimer();
  refresh();
});
$('codeForm').addEventListener('submit', event => {
  event.preventDefault();
  const level = levelFromCode($('codeInput').value);
  if (level === null) { $('codeError').hidden = false; return; }
  pausedForDialog = false;
  game.startAtLevel(level);
  dialog.close();
  resetGravityTimer();
  refresh();
});
const installDialog = $('installDialog');
let pausedForInstall = false;
function pauseForInstall() {
  input.stop();
  pausedForInstall = game.active;
  if (pausedForInstall) game.togglePause();
  refresh();
}
function resumeAfterInstall() {
  if (pausedForInstall && game.paused) game.togglePause();
  pausedForInstall = false;
  resetGravityTimer();
  refresh();
}
$('installClose').addEventListener('click', () => installDialog.close());
installDialog.addEventListener('close', resumeAfterInstall);
setupPwa({
  button: $('installBtn'),
  showInstructions() { pauseForInstall(); installDialog.showModal(); },
  pause: pauseForInstall,
  resume: resumeAfterInstall,
});
new ResizeObserver(renderer.resize).observe($('canvasWrap'));
renderer.resize();
refresh();
resetGravityTimer();

// The entry module and all of its imports have initialized successfully.
document.documentElement.dataset.ready = 'true';
window.dispatchEvent(new Event('boulderrush-ready'));
