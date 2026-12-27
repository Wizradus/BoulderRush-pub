import { translate } from './i18n.js';
import { gravityArrow } from './geometry.js';

export function createHud(root = document) {
  const $ = id => root.getElementById(id);
  let language = 'en';
  const t = (key, params) => translate(language, key, params);
  function setLanguage(lang) {
    language = lang;
    root.documentElement.lang = lang;
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-label]').forEach(el => {
      const label = t(el.dataset.i18nLabel);
      el.setAttribute('aria-label', label);
      if (el.tagName === 'BUTTON') el.title = label;
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    $('langBtn').textContent = lang === 'cs' ? 'EN' : 'CZ';
  }
  function showOverlay(icon, title, text, button) {
    $('modalIcon').textContent = icon;
    $('modalTitle').textContent = t(title);
    $('modalText').textContent = t(text);
    $('modalBtn').textContent = t(button);
    $('overlay').classList.add('show');
  }
  function update(game) {
    $('levelName').textContent = t('level', { number: String(game.level).padStart(2, '0') });
    $('levelSubtitle').textContent = t(game.levelInfo.name);
    $('levelCode').textContent = game.levelInfo.code;
    $('dialogLevelCode').textContent = game.levelInfo.code;
    $('gemCount').textContent = String(game.gems).padStart(2, '0');
    $('gemTotal').textContent = String(game.total).padStart(2, '0');
    $('lifeCount').textContent = game.lives > 0 ? '♥ '.repeat(game.lives).trim() : '—';
    $('score').textContent = String(game.score).padStart(4, '0');
    $('progressFill').style.width = `${game.total ? game.gems / game.total * 100 : 100}%`;
    $('rotationReadout').textContent = `${t('view')} ${game.rotation * 90}°`;
    $('gravityReadout').textContent = `${t('gravity')} ${gravityArrow(game.gravityRotation, game.rotation)}`;
    $('nextGravityReadout').textContent = `${t('next')} ${gravityArrow(game.nextGravityRotation, game.nextViewRotation)} · ${game.nextViewRotation * 90}°`;
    const status = $('statusLine');
    const message = t(game.status.key, game.status.params);
    if (status.textContent !== message) status.textContent = message;
    status.classList.toggle('important', game.status.important);
    $('pauseBtn').setAttribute('aria-pressed', String(game.paused));
    if (game.gameOver) showOverlay('☠', 'overTitle', 'overText', 'retry');
    else if (game.finished) showOverlay('✦', 'winTitle', 'winText', 'playAgain');
    else if (game.paused) showOverlay('II', 'pauseTitle', 'pauseText', 'resume');
    else $('overlay').classList.remove('show');
  }
  return { update, setLanguage };
}
