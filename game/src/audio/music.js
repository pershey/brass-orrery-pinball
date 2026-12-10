// The music: an original sixteen-bar chiptune in A minor, written here as data and played by a small step
// sequencer on the synthesiser's voices. A pulse-wave arpeggio drifts through the echo over a triangle bass;
// drums and a lead join while a ball is in play, and everything opens up during multiball and Moonlight.

import { playTone, playNoise, noteFrequency as hz } from './voices.js';

const TEMPO = 108;                    // beats a minute
const STEP = 60 / TEMPO / 4;          // one sixteenth note, in seconds
const STEPS_PER_BAR = 16;
const LOOK_AHEAD = 0.2;               // seconds of music kept scheduled ahead of the clock

/** Eight bars of harmony, played twice: the bass note and the four notes the arpeggio runs through. */
const CHORDS = [
  { bass: 45, tones: [57, 60, 64, 71] },   // A minor with its ninth
  { bass: 45, tones: [57, 60, 64, 69] },
  { bass: 41, tones: [53, 57, 60, 64] },   // F major seventh
  { bass: 41, tones: [53, 57, 60, 65] },
  { bass: 48, tones: [55, 60, 64, 67] },   // C
  { bass: 43, tones: [55, 59, 62, 67] },   // G
  { bass: 38, tones: [57, 62, 65, 69] },   // D minor
  { bass: 40, tones: [56, 59, 64, 68] },   // E, turning back to A minor
];
/** Which chord tone the arpeggio plays on each sixteenth; 4 is the first tone an octave up. */
const ARPEGGIO = [0, 2, 1, 3, 2, 3, 1, 2, 0, 2, 1, 3, 2, 3, 4, 3];
/** The bass line: semitones above the chord's bass note on the steps it plays, null where it rests. */
const BASS_LINE = [0, null, null, 0, null, null, 12, null, 0, null, null, 0, null, 12, null, 7];
/** The lead melody over the second eight bars: for each bar, [step, MIDI note, length in steps]. */
const MELODY = [
  [[0, 76, 6], [8, 72, 4], [12, 74, 4]],
  [[0, 76, 8], [10, 81, 6]],
  [[0, 77, 6], [8, 72, 4], [12, 69, 4]],
  [[0, 72, 10], [12, 74, 4]],
  [[0, 76, 6], [8, 79, 6]],
  [[0, 74, 8], [10, 71, 6]],
  [[0, 77, 4], [4, 76, 4], [8, 74, 4], [12, 72, 4]],
  [[0, 71, 8], [8, 68, 8]],
];
const KICK_STEPS = new Set([0, 8, 10]);
const SNARE_STEPS = new Set([4, 12]);

export const SONG_STEPS = CHORDS.length * 2 * STEPS_PER_BAR;
export const SONG_SECONDS = SONG_STEPS * STEP;

export function createMusic() {
  return { step: 0, nextTime: 0 };
}

/** How full the arrangement is: 0 between games, 1 with a ball in play, 2 in multiball, Alignment or Moonlight. */
export function musicMood(game) {
  if (game.phase !== 'play') return 0;
  return game.multiball.active || game.missions.alignment > 0 || game.moon.moonlight > 0 ? 2 : 1;
}

function playDrums(mixer, step, when, mood) {
  const bus = mixer.music;
  if (KICK_STEPS.has(step) && (step !== 10 || mood === 2)) playTone(mixer, bus, { wave: 'sine', from: 150, to: 42, time: 0.13, gain: 0.7 }, when);
  if (SNARE_STEPS.has(step)) playNoise(mixer, bus, { noise: 'bandpass', from: 1900, q: 0.8, time: 0.1, gain: 0.3, reverb: 0.25 }, when);
  if (step % 2 === 0 || mood === 2) playNoise(mixer, bus, { noise: 'highpass', from: 7500, time: 0.03, gain: step % 4 === 2 ? 0.12 : 0.06 }, when);
}

/** Schedules everything that sounds on one sixteenth of the song, at audio-clock time `when`. */
export function scheduleSongStep(mixer, index, when, mood) {
  const bus = mixer.music;
  const bar = Math.floor(index / STEPS_PER_BAR);
  const step = index % STEPS_PER_BAR;
  const chord = CHORDS[bar % CHORDS.length];

  const tone = ARPEGGIO[step];
  const arpNote = tone === 4 ? chord.tones[0] + 12 : chord.tones[tone];
  playTone(mixer, bus, { wave: 'pulse', from: hz(arpNote), time: STEP * 1.7, gain: mood === 0 ? 0.12 : 0.15, echo: 0.55, reverb: 0.2 }, when);
  if (mood === 2 && step % 2 === 0) playTone(mixer, bus, { wave: 'pulse', from: hz(arpNote + 12), time: STEP, gain: 0.06, echo: 0.5 }, when);

  if (mood === 0) {
    // Between games: one long bass note a bar, and nothing else under the arpeggio.
    if (step === 0) playTone(mixer, bus, { wave: 'triangle', from: hz(chord.bass), time: STEP * 15, gain: 0.4, attack: 0.05, hold: STEP * 8, reverb: 0.3 }, when);
    return;
  }
  const bass = BASS_LINE[step];
  if (bass !== null) playTone(mixer, bus, { wave: 'triangle', from: hz(chord.bass + bass), time: STEP * 2.4, gain: 0.5, hold: STEP }, when);
  playDrums(mixer, step, when, mood);

  if (bar < CHORDS.length && mood < 2) return;
  for (const [at, note, length] of MELODY[bar % CHORDS.length]) {
    if (at !== step) continue;
    playTone(mixer, bus, {
      wave: 'square', from: hz(note), time: STEP * length, gain: 0.1, attack: 0.012, hold: STEP * length * 0.55,
      vibrato: [5.5, 4], echo: 0.45, reverb: 0.35,
    }, when);
  }
}

/** Call every frame: keeps the next fifth of a second of the song scheduled, and picks up cleanly after a pause. */
export function playMusic(mixer, music, mood) {
  if (!mixer || mixer.muted || !mixer.musicOn) return;
  const now = mixer.context.currentTime;
  if (music.nextTime < now) music.nextTime = now + 0.05;
  while (music.nextTime < now + LOOK_AHEAD) {
    scheduleSongStep(mixer, music.step, music.nextTime, mood);
    music.step = (music.step + 1) % SONG_STEPS;
    music.nextTime += STEP;
  }
}
