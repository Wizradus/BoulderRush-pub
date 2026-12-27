export function createHud(root = document) {
  const $ = id => root.getElementById(id);
  function showOverlay(icon, title, text, button) {
    $('modalIcon').textContent = icon;
    $('modalTitle').textContent = title;
    $('modalText').textContent = text;
    $('modalBtn').textContent = button;
    $('overlay').classList.add('show');
  }
  function update(game) {
    $('levelName').textContent = `LEVEL ${String(game.level).padStart(2, '0')}`;
    $('gemCount').textContent = String(game.gems).padStart(2, '0');
    $('gemTotal').textContent = String(game.total).padStart(2, '0');
    $('lifeCount').textContent = game.lives > 0 ? '♥ '.repeat(game.lives).trim() : '—';
    $('score').textContent = String(game.score).padStart(4, '0');
    $('progressFill').style.width = `${game.total ? game.gems / game.total * 100 : 100}%`;
    $('zoneName').textContent = game.player.x > 9 ? 'SEALED VAULT' : 'UPPER VEIN';
    $('rotationReadout').textContent = `VIEW ${game.rotation * 90}°`;
    const status = $('statusLine');
    status.textContent = game.status.text;
    if (!game.status.important) {
      const strong = root.createElement('b');
      strong.textContent = ' Keep moving.';
      status.append(strong);
    }
    $('pauseBtn').setAttribute('aria-pressed', String(game.paused));
    if (game.gameOver) {
      showOverlay('☠', 'SHIFT OVER', 'The mine got the better of you. The gems are still down there.', 'TRY AGAIN');
    } else if (game.finished) {
      showOverlay('✦', 'THE VEIN IS YOURS', 'Three shafts cleared. You brought the whole crew home — and every last crystal.', 'PLAY AGAIN');
    } else if (game.paused) {
      showOverlay('Ⅱ', 'SHIFT PAUSED', 'The rocks can wait. Take a breath.', 'BACK TO THE MINE');
    } else {
      $('overlay').classList.remove('show');
    }
  }
  return { update };
}
