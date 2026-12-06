// Sound for THE LONG LIGHT: tiny WebAudio synth blips, no audio files.
// Everything is generated; the game is silent when muted or unsupported.
let ctx = null;

function audioCtx() {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function blip(game, freq = 440, dur = 0.08, type = 'sine', vol = 0.05) {
  if (game && game.muted) return;
  const ac = audioCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish; a failure never breaks the game.
  }
}

export const sfx = {
  thrust(game) { blip(game, 120, 0.1, 'sawtooth', 0.02); },
  scan(game) { blip(game, 880, 0.12, 'sine', 0.05); blip(game, 1320, 0.1, 'sine', 0.04); },
  discovery(game) { blip(game, 523, 0.15, 'sine', 0.06); blip(game, 784, 0.2, 'sine', 0.05); },
  jump(game) { blip(game, 220, 0.3, 'sawtooth', 0.05); blip(game, 440, 0.3, 'sine', 0.04); },
  coin(game) { blip(game, 990, 0.08, 'square', 0.04); },
  error(game) { blip(game, 160, 0.15, 'square', 0.05); },
};
