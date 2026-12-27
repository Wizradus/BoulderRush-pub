/** Preserve the original game's short synthesized sound effects. */
export function createAudio() {
  let context;
  let enabled = true;
  function beep(frequency = 520, duration = .07) {
    if (!enabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      context ??= new AudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.045, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch { /* The game remains playable without Web Audio. */ }
  }
  return {
    beep,
    toggle() {
      enabled = !enabled;
      if (enabled) beep();
      return enabled;
    },
  };
}
