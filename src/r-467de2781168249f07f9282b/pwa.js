// The install prompt is browser-controlled; Safari and other browsers can
// instead use the localized instructions in the normal in-game dialog.
export function setupPwa({ button, showInstructions, pause, resume }) {
  let installPrompt;
  const display = window.matchMedia('(display-mode: standalone)');
  const update = () => { button.hidden = display.matches || navigator.standalone === true; };
  update();
  display.addEventListener?.('change', update);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    update();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = undefined;
    button.hidden = true;
  });
  button.addEventListener('click', async () => {
    if (!installPrompt) { showInstructions(); return; }
    const prompt = installPrompt;
    installPrompt = undefined;
    pause();
    let failed = false;
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === 'accepted') button.hidden = true;
    } catch { failed = true; }
    finally { resume(); }
    if (failed) showInstructions();
  });
  if ('serviceWorker' in navigator && document.documentElement.dataset.build) {
    navigator.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'})
      .catch(error => console.warn('Offline installation unavailable:', error));
  }
}
