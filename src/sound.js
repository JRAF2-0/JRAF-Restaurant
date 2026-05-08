// Lightweight Web Audio API helpers — no audio files, no dependencies.
// One shared AudioContext, lazily created on first user interaction
// (browsers block AudioContext until a gesture).

let ctx = null;
let muted =
  typeof window !== 'undefined' &&
  window.localStorage?.getItem('jraf-muted') === '1';

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone({ freq, duration = 0.12, type = 'sine', gain = 0.08, when = 0 }) {
  if (muted) return;
  const ac = getCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;

  const osc = ac.createOscillator();
  const g = ac.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  // ADSR-ish envelope to avoid clicks
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function vibrate(pattern) {
  if (muted) return;
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // some browsers reject if not in a user gesture
    }
  }
}

// Public sounds
export const sound = {
  // Soft "tick" when adding to cart
  add() {
    tone({ freq: 880, duration: 0.08, type: 'triangle', gain: 0.06 });
    vibrate(8);
  },
  // Two-tone happy chime when an order is placed
  success() {
    tone({ freq: 660, duration: 0.18, type: 'sine', gain: 0.08, when: 0 });
    tone({ freq: 990, duration: 0.28, type: 'sine', gain: 0.08, when: 0.12 });
    vibrate([10, 30, 25]);
  },
  // Subtle warning for sold out tap, etc.
  warn() {
    tone({ freq: 220, duration: 0.18, type: 'sawtooth', gain: 0.05 });
    vibrate(20);
  },
  // Click for navigation / payment selection
  tick() {
    tone({ freq: 1200, duration: 0.04, type: 'square', gain: 0.04 });
  },

  isMuted() {
    return muted;
  },
  toggleMute() {
    muted = !muted;
    try {
      window.localStorage.setItem('jraf-muted', muted ? '1' : '0');
    } catch {
      // localStorage unavailable
    }
    return muted;
  },
};
