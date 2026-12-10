// The table's sound effects: for each name the rules push, a short recipe of tones and noise for the
// synthesiser. Mechanical parts thump, everything that scores rings out into the echo, and the planet
// bumpers play up and down a scale in the key of the music.

import { playPart, noteFrequency as hz } from './voices.js';

/** Notes one after another: a run of MIDI numbers as tone parts. */
function run(notes, step, part) {
  return notes.map((midi, i) => ({ ...part, from: hz(midi), delay: (part.delay ?? 0) + i * step }));
}

const BUMPER_SCALE = [69, 72, 74, 76, 79, 81, 84, 81, 79, 76, 74, 72];   // A minor pentatonic, up and back

const SOUNDS = {
  flip: [
    { wave: 'sine', from: 130, to: 52, time: 0.07, gain: 0.34 },
    { noise: 'bandpass', from: 1700, q: 1.2, time: 0.03, gain: 0.16 },
  ],
  bumper: (count) => [
    { wave: 'sine', from: hz(BUMPER_SCALE[count % BUMPER_SCALE.length]), time: 0.3, gain: 0.2, fm: [3.01, 900], echo: 0.35, reverb: 0.2 },
    { wave: 'sine', from: 190, to: 60, time: 0.09, gain: 0.3 },
    { noise: 'highpass', from: 5000, time: 0.03, gain: 0.07 },
  ],
  sling: [
    { wave: 'pulse', from: 1500, to: 260, time: 0.11, gain: 0.12, echo: 0.3 },
    { wave: 'sine', from: 160, to: 70, time: 0.06, gain: 0.22 },
  ],
  target: [
    { wave: 'sine', from: hz(88), time: 0.32, gain: 0.16, fm: [2, 500], echo: 0.4, reverb: 0.3 },
    { wave: 'triangle', from: hz(76), time: 0.2, gain: 0.12 },
  ],
  bank: run([76, 79, 83, 88, 91], 0.06, { wave: 'pulse', time: 0.22, gain: 0.11, echo: 0.45, reverb: 0.3 }),
  lane: [{ wave: 'sine', from: hz(91), time: 0.26, gain: 0.13, fm: [1.5, 300], echo: 0.4, reverb: 0.3 }],
  outlane: [{ wave: 'sawtooth', from: 110, to: 82, time: 0.4, gain: 0.12, vibrato: [9, 6], reverb: 0.4 }],
  spin: [{ wave: 'pulse', from: 2100, to: 1500, time: 0.05, gain: 0.1, hold: 0.01, echo: 0.2 }],
  ramp: [
    { noise: 'bandpass', from: 500, to: 5200, q: 3, time: 0.5, gain: 0.2, attack: 0.12, echo: 0.3, reverb: 0.3 },
    { wave: 'sine', from: 220, to: 1320, time: 0.5, gain: 0.1, attack: 0.1, vibrato: [14, 14], echo: 0.4 },
  ],
  orbit: [
    { noise: 'bandpass', from: 4200, to: 600, q: 4, time: 0.55, gain: 0.18, attack: 0.05, reverb: 0.4 },
    { wave: 'triangle', from: 990, to: 330, time: 0.45, gain: 0.1, vibrato: [11, 20], echo: 0.4 },
  ],
  combo: run([81, 88], 0.07, { wave: 'pulse', time: 0.16, gain: 0.1, echo: 0.4 }),
  saucer: [{ wave: 'sine', from: 780, to: 240, time: 0.5, gain: 0.18, vibrato: [19, 40], echo: 0.3, reverb: 0.4 }],
  eject: [
    { wave: 'sine', from: 150, to: 60, time: 0.08, gain: 0.3 },
    { wave: 'pulse', from: 300, to: 900, time: 0.1, gain: 0.08, echo: 0.3 },
  ],
  launch: [
    { noise: 'bandpass', from: 300, to: 3200, q: 2, time: 0.35, gain: 0.22, reverb: 0.3 },
    { wave: 'sawtooth', from: 70, to: 520, time: 0.3, gain: 0.12, echo: 0.3 },
    { wave: 'sine', from: 120, to: 45, time: 0.1, gain: 0.3 },
  ],
  kickback: [
    { wave: 'pulse', from: 200, to: 1600, time: 0.16, gain: 0.14, echo: 0.4 },
    { wave: 'sine', from: 140, to: 50, time: 0.1, gain: 0.3 },
  ],
  stargate: [
    ...run([96, 91, 88, 84, 88, 91, 96], 0.045, { wave: 'sine', time: 0.2, gain: 0.1, fm: [2, 400], echo: 0.5, reverb: 0.4 }),
    { noise: 'bandpass', from: 6000, to: 900, q: 5, time: 0.45, gain: 0.12, reverb: 0.4 },
  ],
  nudge: [{ noise: 'lowpass', from: 420, to: 120, time: 0.14, gain: 0.4 }, { wave: 'sine', from: 80, to: 40, time: 0.12, gain: 0.3 }],
  tilt: [{ wave: 'sawtooth', from: 98, to: 49, time: 1.1, gain: 0.2, vibrato: [7, 8], reverb: 0.4 }],
  lock: [
    ...run([72, 79], 0.13, { wave: 'sine', time: 0.4, gain: 0.16, fm: [2, 300], echo: 0.4, reverb: 0.4 }),
    { wave: 'sine', from: 110, to: 55, time: 0.3, gain: 0.25 },
  ],
  mission: run([69, 76, 81, 84, 88], 0.08, { wave: 'pulse', time: 0.2, gain: 0.11, echo: 0.45, reverb: 0.3 }),
  missionDone: [
    ...run([69, 72, 76, 81, 84, 88, 93], 0.07, { wave: 'pulse', time: 0.24, gain: 0.11, echo: 0.45, reverb: 0.3 }),
    ...run([57, 64, 69], 0, { wave: 'triangle', time: 0.9, gain: 0.1, delay: 0.49, reverb: 0.5 }),
  ],
  skill: run([84, 88, 91, 96], 0.05, { wave: 'sine', time: 0.2, gain: 0.12, fm: [2, 500], echo: 0.5 }),
  bonusX: run([76, 81, 88], 0.08, { wave: 'triangle', time: 0.22, gain: 0.14, echo: 0.4 }),
  extraBall: run([72, 76, 79, 84, 79, 84, 88], 0.09, { wave: 'pulse', time: 0.2, gain: 0.12, echo: 0.4, reverb: 0.3 }),
  jackpot: [
    ...run([76, 81, 84, 88, 93, 96], 0.055, { wave: 'pulse', time: 0.18, gain: 0.12, echo: 0.5, reverb: 0.3 }),
    { noise: 'highpass', from: 3000, to: 9000, time: 0.4, gain: 0.08, reverb: 0.5 },
  ],
  superJackpot: [
    ...run([69, 76, 81, 84, 88, 93, 96, 100, 105], 0.06, { wave: 'pulse', time: 0.26, gain: 0.12, echo: 0.5, reverb: 0.4 }),
    ...run([45, 57, 64, 69, 73], 0, { wave: 'sawtooth', time: 1.4, gain: 0.07, delay: 0.5, reverb: 0.6 }),
    { noise: 'bandpass', from: 400, to: 8000, q: 2, time: 0.9, gain: 0.16, attack: 0.3, reverb: 0.5 },
  ],
  multiball: [
    { wave: 'sawtooth', from: 110, to: 880, time: 0.9, gain: 0.11, vibrato: [12, 30], echo: 0.4, reverb: 0.4 },
    ...run([69, 72, 76, 81, 84, 88, 93, 96], 0.1, { wave: 'pulse', time: 0.2, gain: 0.1, echo: 0.5 }),
    { noise: 'bandpass', from: 300, to: 6000, q: 3, time: 0.9, gain: 0.14, attack: 0.4, reverb: 0.5 },
  ],
  moon: [
    { wave: 'sine', from: hz(83), time: 0.5, gain: 0.16, fm: [3.5, 700], echo: 0.5, reverb: 0.5 },
    { wave: 'sine', from: hz(90), time: 0.4, gain: 0.08, delay: 0.05, echo: 0.5, reverb: 0.5 },
  ],
  fullMoon: [
    ...run([57, 64, 69, 73, 76, 81], 0.05, { wave: 'sine', time: 1.8, gain: 0.09, fm: [2, 260], attack: 0.02, echo: 0.4, reverb: 0.7 }),
    ...run([88, 93, 97, 100], 0.12, { wave: 'pulse', time: 0.4, gain: 0.07, delay: 0.3, echo: 0.6, reverb: 0.5 }),
  ],
  wormhole: [
    { wave: 'sine', from: 1500, to: 60, time: 0.75, gain: 0.16, vibrato: [26, 140], echo: 0.4, reverb: 0.5 },
    { noise: 'bandpass', from: 7000, to: 200, q: 6, time: 0.75, gain: 0.16, reverb: 0.5 },
  ],
  warpOut: [
    { wave: 'sine', from: 70, to: 1700, time: 0.28, gain: 0.14, vibrato: [30, 90], echo: 0.5, reverb: 0.4 },
    { noise: 'bandpass', from: 300, to: 8000, q: 5, time: 0.3, gain: 0.12, reverb: 0.4 },
  ],
  supernova: [
    { noise: 'lowpass', from: 9000, to: 150, time: 1.3, gain: 0.3, reverb: 0.6 },
    { wave: 'sine', from: 220, to: 36, time: 1.0, gain: 0.3 },
    ...run([81, 85, 88, 93], 0.07, { wave: 'pulse', time: 0.3, gain: 0.08, delay: 0.1, echo: 0.5 }),
  ],
  saved: [{ wave: 'sine', from: 330, to: 1320, time: 0.3, gain: 0.16, vibrato: [16, 20], echo: 0.5, reverb: 0.3 }],
  start: [
    ...run([57, 64, 69, 76, 81, 88], 0.08, { wave: 'pulse', time: 0.3, gain: 0.11, echo: 0.5, reverb: 0.4 }),
    { noise: 'bandpass', from: 200, to: 5000, q: 2, time: 0.7, gain: 0.12, attack: 0.3, reverb: 0.5 },
  ],
  drain: [
    { wave: 'sine', from: 520, to: 42, time: 1.1, gain: 0.2, vibrato: [8, 26], echo: 0.3, reverb: 0.6 },
    { noise: 'lowpass', from: 2400, to: 90, time: 1.1, gain: 0.14, reverb: 0.5 },
  ],
  over: run([76, 72, 69, 64, 60, 57], 0.24, { wave: 'triangle', time: 0.7, gain: 0.15, echo: 0.4, reverb: 0.6 }),
};

export const SOUND_NAMES = Object.keys(SOUNDS);

/** Plays the named sounds once each, however many times the tick queued them. */
export function playSounds(audio, names) {
  const mixer = audio.mixer;
  if (!mixer || mixer.muted || names.length === 0) return;
  for (const name of new Set(names)) {
    const recipe = SOUNDS[name];
    if (!recipe) continue;
    const parts = typeof recipe === 'function' ? recipe(audio.played++) : recipe;
    for (const part of parts) playPart(mixer, mixer.effects, part);
  }
}
