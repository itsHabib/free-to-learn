/* Short struck bars. The mallet dies before the lower wooden modes finish ringing. */
const Sound = (() => {
  'use strict';
  const timers = new Set(), sources = new Set(), unavailable = new Set();
  const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  let audio = null, voice = null, enabled = true, away = document.hidden;
  let sequence = 0;

  function later(ms, fn) {
    if (away || document.hidden) return;
    const id = setTimeout(() => {
      timers.delete(id);
      if (!away && !document.hidden) fn();
    }, ms);
    timers.add(id);
    return id;
  }
  function cancel(id) {
    clearTimeout(id);
    timers.delete(id);
  }
  function clear() { timers.forEach(cancel); }

  function stopVoice() {
    sequence++;
    if (!voice) return;
    voice.pause();
    voice.removeAttribute('src');
    voice.load();
    voice = null;
  }

  function silence() {
    stopVoice();
    for (const source of sources) { source.stop(); source.disconnect(); }
    sources.clear();
    if (audio && audio.state !== 'closed') {
      audio.close().catch(err => console.warn('Woodblock release', err.message));
    }
    audio = null;
  }
  function setEnabled(next) {
    enabled = next;
    if (!enabled) silence();
  }
  function leave() {
    away = true;
    clear();
    silence();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
    else away = false;
  });
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', () => { away = document.hidden; });

  function foley(index = 0, kind = 'wood') {
    if (away || document.hidden || !enabled) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio ||= new Context();
    if (audio.state === 'suspended') audio.resume().catch(e => console.warn('Tap for sound', e.message));
    const bar = kind === 'marimba';
    const pitch = notes[Math.abs(Math.floor(index)) % notes.length] * (bar ? 1 : 1.45);
    const rate = audio.sampleRate;
    const sample = audio.createBuffer(1, Math.ceil(rate * (bar ? 0.54 : 0.13)), rate);
    const data = sample.getChannelData(0);
    let noise = 1;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate, a = 2 * Math.PI * pitch * t;
      const body = Math.sin(a) * Math.exp(-(bar ? 11 : 48) * t);
      const upper = Math.sin(a * (bar ? 3.98 : 2.71)) * Math.exp(-(bar ? 34 : 85) * t);
      const edge = Math.sin(a * (bar ? 9.2 : 4.1)) * Math.exp(-130 * t);
      noise = Math.imul(noise, 16807) | 0;
      const hit = (noise / 2147483648) * Math.exp(-820 * t);
      data[i] = (bar ? .083 : .052) * Math.min(1, 770 * t, (data.length - i) / 160)
        * (body + .23 * upper + .085 * edge + .35 * hit);
    }
    const player = audio.createBufferSource();
    player.buffer = sample;
    player.connect(audio.destination);
    sources.add(player);
    player.onended = () => { sources.delete(player); player.disconnect(); };
    player.start();
  }

  function available(id) {
    return enabled && !away && !document.hidden && Object.hasOwn(Curriculum.clips, id) && !unavailable.has(id);
  }
  function play(id) {
    stopVoice();
    if (!available(id)) return false;
    const token = sequence;
    const clip = new Audio(Curriculum.clips[id]);
    voice = clip;
    clip.onended = () => { if (sequence === token) voice = null; };
    clip.play().catch(err => {
      if (sequence !== token) return;
      voice = null;
      if (err.name !== 'NotAllowedError') unavailable.add(id);
      window.dispatchEvent(new CustomEvent('cue-missing', {detail: id}));
    });
    return true;
  }
  function status() {
    return {timers: timers.size, sources: sources.size, paused: !voice || voice.paused,
      context: audio?.state || 'closed', away};
  }
  return {foley, play, available, setEnabled, later, cancel, clear, silence, stopVoice, status};
})();
