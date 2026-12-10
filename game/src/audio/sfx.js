// Sound effects, synthesised with the Web Audio API: no sound files. Each name the rules push is a short
// recipe of tones and noise: a thump for a flipper, a chime for a target, a rising run for a jackpot.

const TONES = {
  flip: [{ noise: 0.035, gain: 0.25 }, { wave: 'triangle', from: 150, to: 70, time: 0.05, gain: 0.3 }],
  bumper: [{ wave: 'square', from: 520, to: 180, time: 0.09, gain: 0.16 }, { noise: 0.03, gain: 0.2 }],
  sling: [{ wave: 'sawtooth', from: 300, to: 120, time: 0.07, gain: 0.14 }, { noise: 0.025, gain: 0.18 }],
  target: [{ wave: 'triangle', from: 880, to: 660, time: 0.12, gain: 0.2 }],
  lane: [{ wave: 'sine', from: 1175, to: 1175, time: 0.08, gain: 0.16 }],
  spin: [{ wave: 'square', from: 1400, to: 1100, time: 0.025, gain: 0.05 }],
  ramp: [{ wave: 'sawtooth', from: 220, to: 880, time: 0.35, gain: 0.13 }],
  orbit: [{ wave: 'triangle', from: 330, to: 990, time: 0.3, gain: 0.16 }],
  saucer: [{ wave: 'sine', from: 660, to: 330, time: 0.25, gain: 0.2 }],
  eject: [{ noise: 0.05, gain: 0.25 }, { wave: 'triangle', from: 200, to: 90, time: 0.08, gain: 0.25 }],
  launch: [{ noise: 0.12, gain: 0.2 }, { wave: 'sawtooth', from: 90, to: 420, time: 0.22, gain: 0.14 }],
  kickback: [{ wave: 'square', from: 180, to: 720, time: 0.16, gain: 0.18 }],
  nudge: [{ noise: 0.08, gain: 0.3 }],
  lock: [{ wave: 'sine', from: 523, to: 523, time: 0.12, gain: 0.2 }, { wave: 'sine', from: 784, to: 784, time: 0.2, gain: 0.2, delay: 0.12 }],
  mission: [523, 659, 784, 1047].map((note, i) => ({ wave: 'triangle', from: note, to: note, time: 0.12, gain: 0.2, delay: i * 0.09 })),
  jackpot: [659, 784, 988, 1319, 1568].map((note, i) => ({ wave: 'square', from: note, to: note, time: 0.1, gain: 0.13, delay: i * 0.07 })),
  multiball: [392, 523, 659, 784, 1047, 1319].map((note, i) => ({ wave: 'sawtooth', from: note, to: note * 1.02, time: 0.14, gain: 0.12, delay: i * 0.1 })),
  saved: [{ wave: 'sine', from: 440, to: 880, time: 0.25, gain: 0.2 }],
  start: [392, 523, 784].map((note, i) => ({ wave: 'triangle', from: note, to: note, time: 0.14, gain: 0.2, delay: i * 0.11 })),
  drain: [{ wave: 'sawtooth', from: 330, to: 55, time: 0.7, gain: 0.2 }],
  over: [392, 330, 262, 196].map((note, i) => ({ wave: 'triangle', from: note, to: note, time: 0.25, gain: 0.2, delay: i * 0.22 })),
};

export function createSfx() {
  return { context: null, master: null, muted: false, noiseBuffer: null };
}

/** Browsers only allow sound after the player has pressed something: call this from a key or mouse event. */
export function unlockSfx(sfx) {
  if (sfx.context || typeof AudioContext === 'undefined') return;
  try {
    sfx.context = new AudioContext();
    sfx.master = sfx.context.createGain();
    sfx.master.gain.value = 0.6;
    sfx.master.connect(sfx.context.destination);
    const length = Math.floor(sfx.context.sampleRate * 0.25);
    sfx.noiseBuffer = sfx.context.createBuffer(1, length, sfx.context.sampleRate);
    const samples = sfx.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;
  } catch {
    sfx.context = null;
  }
}

export function toggleMute(sfx) {
  sfx.muted = !sfx.muted;
  if (sfx.master) sfx.master.gain.value = sfx.muted ? 0 : 0.6;
  return sfx.muted;
}

function playPart(sfx, part) {
  const { context } = sfx;
  const start = context.currentTime + (part.delay ?? 0);
  const gain = context.createGain();
  gain.connect(sfx.master);
  if (part.noise) {
    const source = context.createBufferSource();
    source.buffer = sfx.noiseBuffer;
    gain.gain.setValueAtTime(part.gain, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + part.noise);
    source.connect(gain);
    source.start(start);
    source.stop(start + part.noise);
    return;
  }
  const oscillator = context.createOscillator();
  oscillator.type = part.wave;
  oscillator.frequency.setValueAtTime(part.from, start);
  oscillator.frequency.exponentialRampToValueAtTime(part.to, start + part.time);
  gain.gain.setValueAtTime(part.gain, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + part.time);
  oscillator.connect(gain);
  oscillator.start(start);
  oscillator.stop(start + part.time + 0.02);
}

/** Plays the named sounds once each, however many times the tick queued them. */
export function playSounds(sfx, names) {
  if (!sfx.context || sfx.muted || names.length === 0) return;
  for (const name of new Set(names)) {
    for (const part of TONES[name] ?? []) playPart(sfx, part);
  }
}
