// Starlight Cartographer — tiny WebAudio bleeps, synthesised in code.
// No audio files are loaded; every sound is an oscillator started on demand.
export function createAudio() {
  return { context: null, enabled: true, lastThrust: 0 };
}

function ensureContext(audio) {
  if (!audio.context) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      audio.context = new Ctor();
    } catch {
      return null;
    }
  }
  if (audio.context.state === 'suspended') audio.context.resume();
  return audio.context;
}

// Play one short tone. `type` is an oscillator waveform, `freq` in Hz.
export function playTone(audio, freq, duration, type, volume) {
  if (!audio.enabled) return;
  const context = ensureContext(audio);
  if (!context) return;
  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch {
    // Audio is decoration; a failure must never break the game.
  }
}

export function playScanComplete(audio) {
  playTone(audio, 660, 0.14, 'sine', 0.09);
  setTimeout(() => playTone(audio, 990, 0.22, 'sine', 0.09), 120);
}

export function playVictory(audio) {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => playTone(audio, freq, 0.3, 'triangle', 0.1), i * 160);
  });
}

export function playAlarm(audio) {
  playTone(audio, 220, 0.25, 'square', 0.05);
}
