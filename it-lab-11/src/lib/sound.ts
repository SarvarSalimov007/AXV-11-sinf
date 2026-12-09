// Lightweight Web Audio API Sound Effects (no external audio files required)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

export function playSound(kind: 'click' | 'success' | 'error' | 'win', enabled = true) {
  if (!enabled) return;
  if (kind === 'click') {
    tone(520, 0.05, 'triangle', 0.05);
  } else if (kind === 'success') {
    tone(523.25, 0.1, 'sine', 0.08, 0);
    tone(659.25, 0.14, 'sine', 0.08, 0.08);
  } else if (kind === 'error') {
    tone(220, 0.14, 'sawtooth', 0.06, 0);
    tone(180, 0.18, 'sawtooth', 0.06, 0.1);
  } else if (kind === 'win') {
    tone(523.25, 0.12, 'triangle', 0.09, 0);
    tone(659.25, 0.12, 'triangle', 0.09, 0.1);
    tone(783.99, 0.14, 'triangle', 0.09, 0.2);
    tone(1046.5, 0.25, 'triangle', 0.1, 0.3);
  }
}
