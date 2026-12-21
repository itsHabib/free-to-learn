// Original short tones. Create audio only after the learner asks for it.
function bells(button) {
  let sound,
    enabled = false;
  const ring = (frequency, length = 0.15, delay = 0, slide = 1) => {
    if (!enabled) return;
    const voice = sound.createOscillator(),
      gain = sound.createGain();
    const at = sound.currentTime + delay;
    voice.type = "sine";
    voice.frequency.setValueAtTime(frequency, at);
    voice.frequency.exponentialRampToValueAtTime(
      frequency * slide,
      at + length,
    );
    gain.gain.setValueAtTime(0.00001, at);
    gain.gain.exponentialRampToValueAtTime(0.063, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.00001, at + length);
    voice.connect(gain);
    gain.connect(sound.destination);
    voice.start(at);
    voice.stop(at + length + 0.003);
  };
  button.onclick = async () => {
    try {
      sound ||= new AudioContext();
      await sound.resume();
      enabled = !enabled;
      button.setAttribute("aria-pressed", String(enabled));
      button.textContent = enabled ? "Sound on" : "Sound off";
      ring(660);
    } catch {
      enabled = false;
      button.disabled = true;
      button.textContent = "Sound unavailable";
    }
  };
  return {
    jump() {
      ring(260, 0.17, 0, 2.2);
    },
    stamp(n) {
      ring(880, 0.24);
      ring(n % 2 ? 1100 : 1320, 0.31, 0.057);
    },
    miss() {
      ring(240, 0.18, 0, 0.75);
    },
  };
}
