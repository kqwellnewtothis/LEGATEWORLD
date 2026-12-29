const MUTE_STORAGE_KEY = 'legate_sfx_muted_v1';

let audioCtx: AudioContext | null = null;
let mutedState = loadInitialMute();

function loadInitialMute(): boolean {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

/** Unlocks Web Audio on the first user tap/keydown so iOS Safari allows SFX playback */
export function unlockAudio(): void {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      // Ignore autoplay errors before genuine gesture
    });
  }
}

export function isSfxMuted(): boolean {
  return mutedState;
}

export function setSfxMuted(muted: boolean): void {
  mutedState = muted;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleSfxMuted(): boolean {
  const next = !mutedState;
  setSfxMuted(next);
  if (!next) {
    unlockAudio();
    playTap();
  }
  return next;
}

function withReadyContext(fn: (ctx: AudioContext, now: number) => void): void {
  if (mutedState) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  fn(ctx, ctx.currentTime);
}

/** Soft UI tap / walk target confirmation pop */
export function playTap(): void {
  withReadyContext((ctx, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  });
}

/** Bright 3-note major arpeggio chime on SOP step completion */
export function playSuccess(): void {
  withReadyContext((ctx, now) => {
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  });
}

/** Filtered low double-buzz warning for SOP blockers & locked zones */
export function playBlocked(): void {
  withReadyContext((ctx, now) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);
    filter.connect(ctx.destination);

    [0, 0.13].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.linearRampToValueAtTime(132, t + 0.09);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(t);
      osc.stop(t + 0.11);
    });
  });
}

/** Crisp ascending dual-tone ping matching WhatsApp message send */
export function playWhatsApp(): void {
  withReadyContext((ctx, now) => {
    const tones = [
      { freq: 698.46, t: now, dur: 0.08 },
      { freq: 987.77, t: now + 0.065, dur: 0.14 },
    ];
    for (const { freq, t, dur } of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    }
  });
}

/** Resonant layered brass sales gong with mallet transient and 1.9s shimmer decay */
export function playGong(): void {
  withReadyContext((ctx, now) => {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.22, now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.95);
    master.connect(ctx.destination);

    // Metallic inharmonic partials
    const partials: Array<{ freq: number; amp: number; decay: number }> = [
      { freq: 148, amp: 0.72, decay: 1.9 },
      { freq: 221, amp: 0.45, decay: 1.65 },
      { freq: 294, amp: 0.35, decay: 1.45 },
      { freq: 416, amp: 0.24, decay: 1.2 },
      { freq: 587, amp: 0.16, decay: 0.95 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq * 1.03, now);
      osc.frequency.exponentialRampToValueAtTime(p.freq, now + 0.08);
      g.gain.setValueAtTime(p.amp, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + p.decay);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    }
  });
}

/** Brief thermal printer zip-chatter followed by a celebratory cash-register chord */
export function playReceipt(): void {
  withReadyContext((ctx, now) => {
    // 5 tiny thermal-printer clicks
    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(920 + (i % 2) * 140, t);
      gain.gain.setValueAtTime(0.02, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    }

    // Celebratory bell chord (C5, E5, G5, C6)
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const t = now + 0.24 + idx * 0.03;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  });
}

/** Crisp supermarket barcode scanner beep (~2480 Hz, 115ms) */
export function playBeep(): void {
  withReadyContext((ctx, now) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2480, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.008);
    gain.gain.setValueAtTime(0.095, now + 0.092);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.115);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.125);
  });
}

