// Pure WebAudio chiptune-marimba & mechanical-arcade synthesizer for Rung 3 (Crystal Arena).
// Zero external audio files, zero network calls, graceful silent fallback when muted or headless.

const CRYSTAL_SCALE_HZ = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];

export function createArenaAudio() {
  let ctx = null;
  let enabled = true;

  function getContext() {
    if (!enabled || typeof window === "undefined") return null;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) {
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  }

  function voice(ac, { wave = "triangle", f0 = 440, f1 = f0, delay = 0, dur = 0.09, gain = 0.1 }) {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), t0 + dur);
    }
    amp.gain.setValueAtTime(0.001, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.014, dur * 0.25));
    amp.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.012);
  }

  return {
    isEnabled() {
      return enabled;
    },
    setEnabled(next) {
      enabled = Boolean(next);
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    stepGround() {
      const ac = getContext();
      if (!ac) return;
      voice(ac, { wave: "triangle", f0: 310, f1: 210, dur: 0.055, gain: 0.08 });
    },
    crystalChime(combo = 0) {
      const ac = getContext();
      if (!ac) return;
      const root = CRYSTAL_SCALE_HZ[Math.abs(combo) % CRYSTAL_SCALE_HZ.length];
      voice(ac, { wave: "triangle", f0: root, f1: root * 1.005, delay: 0, dur: 0.14, gain: 0.11 });
      voice(ac, { wave: "sine", f0: root * 1.5, f1: root * 1.5, delay: 0.035, dur: 0.16, gain: 0.08 });
    },
    exploitFarm() {
      const ac = getContext();
      if (!ac) return;
      voice(ac, { wave: "square", f0: 587.33, f1: 880, delay: 0, dur: 0.07, gain: 0.06 });
      voice(ac, { wave: "triangle", f0: 1174.66, f1: 1318.51, delay: 0.06, dur: 0.11, gain: 0.08 });
    },
    flipRule() {
      const ac = getContext();
      if (!ac) return;
      voice(ac, { wave: "triangle", f0: 420, f1: 660, delay: 0, dur: 0.055, gain: 0.09 });
      voice(ac, { wave: "sine", f0: 880, f1: 880, delay: 0.045, dur: 0.08, gain: 0.07 });
    },
    pizzaBell() {
      const ac = getContext();
      if (!ac) return;
      voice(ac, { wave: "sine", f0: 987.77, f1: 987.77, delay: 0, dur: 0.22, gain: 0.1 });
      voice(ac, { wave: "triangle", f0: 1479.98, f1: 1479.98, delay: 0.02, dur: 0.18, gain: 0.06 });
    },
    underflowBuzz() {
      const ac = getContext();
      if (!ac) return;
      voice(ac, { wave: "sawtooth", f0: 210, f1: 115, delay: 0, dur: 0.13, gain: 0.09 });
      voice(ac, { wave: "square", f0: 155, f1: 98, delay: 0.09, dur: 0.14, gain: 0.08 });
    },
    lavaSizzle(cost = 9) {
      const ac = getContext();
      if (!ac) return;
      if (cost >= 6) {
        voice(ac, { wave: "sawtooth", f0: 360, f1: 120, delay: 0, dur: 0.14, gain: 0.09 });
        voice(ac, { wave: "square", f0: 240, f1: 95, delay: 0.04, dur: 0.12, gain: 0.06 });
      } else if (cost > 0) {
        voice(ac, { wave: "triangle", f0: 290, f1: 220, delay: 0, dur: 0.07, gain: 0.08 });
      } else {
        voice(ac, { wave: "sine", f0: 660, f1: 740, delay: 0, dur: 0.055, gain: 0.06 });
      }
    },
    victoryChord() {
      const ac = getContext();
      if (!ac) return;
      voice(ac, { wave: "triangle", f0: 523.25, delay: 0, dur: 0.24, gain: 0.1 });
      voice(ac, { wave: "triangle", f0: 659.25, delay: 0.06, dur: 0.24, gain: 0.1 });
      voice(ac, { wave: "sine", f0: 783.99, delay: 0.12, dur: 0.3, gain: 0.11 });
      voice(ac, { wave: "sine", f0: 1046.5, delay: 0.18, dur: 0.36, gain: 0.11 });
    },
  };
}
