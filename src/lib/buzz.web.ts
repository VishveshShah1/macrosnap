/**
 * Rest-timer finished, web build.
 *
 * Safari on iPhone has no vibration API, so the browser build plays a short
 * three-note chime instead (and still vibrates where the browser supports it).
 *
 * Browsers only let audio start from a tap. The timer usually fires long after
 * the last tap, so the audio context is created and unlocked on the first touch
 * anywhere in the app and then reused. The default audio session mixes with
 * music already playing and respects the iPhone's silent switch.
 */
type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor: AudioCtor | undefined =
    typeof window === 'undefined'
      ? undefined
      : window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

function unlock(): void {
  const c = audioContext();
  if (c && c.state === 'suspended') void c.resume().catch(() => {});
}

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('touchend', unlock, { passive: true });
}

export function restDoneBuzz(): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([0, 400, 200, 400, 200, 400]);
    }
  } catch {
    // Not supported — the chime below still plays.
  }

  const c = audioContext();
  if (!c || c.state !== 'running') return;
  const start = c.currentTime + 0.02;
  [880, 880, 1175].forEach((freq, i) => {
    const t0 = start + i * 0.28;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + 0.25);
  });
}
