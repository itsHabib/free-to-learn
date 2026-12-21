// Pure WebAudio synthesized mechanical & acoustic foley for Tack's River.
// Zero external audio files, zero network requests, graceful silent fallback when muted.

const MARIMBA_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function createFoley() {
  let ctx = null;
  let enabled = true;

  const ensureCtx = () => {
    if (!enabled || typeof window === "undefined") return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!ctx) {
      ctx = new AudioCtor();
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  };

  const tone = (ac, { type = "sine", f0, f1 = f0, start = 0, dur = 0.08, gain = 0.12 }) => {
    const t0 = ac.currentTime + start;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    }
    amp.gain.setValueAtTime(0.001, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.012, dur * 0.25));
    amp.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  };

  return {
    isEnabled() {
      return enabled;
    },
    setEnabled(next) {
      enabled = Boolean(next);
      return enabled;
    },
    wind() {
      const ac = ensureCtx();
      if (!ac) return;
      tone(ac, { type: "triangle", f0: 820, f1: 980, start: 0, dur: 0.035, gain: 0.08 });
      tone(ac, { type: "triangle", f0: 980, f1: 1160, start: 0.045, dur: 0.035, gain: 0.08 });
      tone(ac, { type: "triangle", f0: 1140, f1: 1360, start: 0.09, dur: 0.04, gain: 0.09 });
    },
    lay() {
      const ac = ensureCtx();
      if (!ac) return;
      tone(ac, { type: "triangle", f0: 360, f1: 175, start: 0, dur: 0.085, gain: 0.16 });
      tone(ac, { type: "sine", f0: 540, f1: 240, start: 0.005, dur: 0.06, gain: 0.1 });
    },
    step(onIsland = false, rivetIndex = 0) {
      const ac = ensureCtx();
      if (!ac) return;
      const note = MARIMBA_HZ[rivetIndex % MARIMBA_HZ.length];
      tone(ac, {
        type: onIsland ? "sine" : "triangle",
        f0: onIsland ? 410 : 480,
        f1: onIsland ? 290 : 350,
        start: 0,
        dur: 0.065,
        gain: 0.11,
      });
      tone(ac, { type: "sine", f0: note, f1: note, start: 0.02, dur: 0.09, gain: 0.07 });
    },
    rivet(index = 0) {
      const ac = ensureCtx();
      if (!ac) return;
      const note = MARIMBA_HZ[Math.max(0, index - 1) % MARIMBA_HZ.length];
      tone(ac, { type: "triangle", f0: 1240, f1: 880, start: 0, dur: 0.035, gain: 0.09 });
      tone(ac, { type: "sine", f0: note, f1: note, start: 0.02, dur: 0.13, gain: 0.11 });
    },
    test(result) {
      const ac = ensureCtx();
      if (!ac) return;
      tone(ac, {
        type: "sine",
        f0: result ? 740 : 520,
        f1: result ? 880 : 480,
        start: 0,
        dur: 0.045,
        gain: 0.06,
      });
    },
    bonk() {
      const ac = ensureCtx();
      if (!ac) return;
      tone(ac, { type: "square", f0: 230, f1: 125, start: 0, dur: 0.11, gain: 0.1 });
      tone(ac, { type: "triangle", f0: 185, f1: 110, start: 0.09, dur: 0.12, gain: 0.11 });
    },
    splash() {
      const ac = ensureCtx();
      if (!ac) return;
      tone(ac, { type: "sine", f0: 420, f1: 190, start: 0, dur: 0.12, gain: 0.12 });
      tone(ac, { type: "sine", f0: 250, f1: 510, start: 0.11, dur: 0.14, gain: 0.11 });
    },
    frog() {
      const ac = ensureCtx();
      if (!ac) return;
      // Brass fork clink + contented two-beat ribbit-burp!
      tone(ac, { type: "sine", f0: 1480, f1: 1520, start: 0, dur: 0.07, gain: 0.08 });
      tone(ac, { type: "sawtooth", f0: 145, f1: 215, start: 0.09, dur: 0.11, gain: 0.09 });
      tone(ac, { type: "sawtooth", f0: 130, f1: 260, start: 0.23, dur: 0.15, gain: 0.1 });
    },
    bell() {
      const ac = ensureCtx();
      if (!ac) return;
      tone(ac, { type: "sine", f0: 783.99, f1: 783.99, start: 0, dur: 0.55, gain: 0.14 });
      tone(ac, { type: "sine", f0: 1174.66, f1: 1174.66, start: 0.015, dur: 0.48, gain: 0.09 });
      tone(ac, { type: "sine", f0: 1567.98, f1: 1567.98, start: 0.14, dur: 0.55, gain: 0.12 });
    },
  };
}
