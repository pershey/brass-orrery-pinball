// The sound desk. Every sound in the game is synthesised with the Web Audio API (there are no sound files)
// and passes through here: a bus for effects and a bus for music, a tape-style echo and a long reverb that
// put them in space, and a limiter so nothing clips however much is going on.

const MASTER_GAIN = 0.8;
const EFFECTS_GAIN = 1.8;
const MUSIC_GAIN = 0.26;
const ECHO = { time: 0.27, feedback: 0.42, tone: 2600, level: 0.55 };
const REVERB = { seconds: 2.6, level: 0.4 };

/** A quarter-width pulse wave, the thin bright voice of old game consoles. */
function buildPulseWave(context, duty = 0.25) {
  const harmonics = 32;
  const real = new Float32Array(harmonics);
  const imag = new Float32Array(harmonics);
  for (let n = 1; n < harmonics; n++) imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
  return context.createPeriodicWave(real, imag);
}

function buildNoise(context, seconds) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

/** An echo whose repeats grow duller, feeding back into itself. Returns the node to send sound into. */
function buildSpaceEcho(context, output) {
  const input = context.createGain();
  const delay = context.createDelay(1);
  const feedback = context.createGain();
  const tone = context.createBiquadFilter();
  const level = context.createGain();
  delay.delayTime.value = ECHO.time;
  feedback.gain.value = ECHO.feedback;
  tone.type = 'lowpass';
  tone.frequency.value = ECHO.tone;
  level.gain.value = ECHO.level;
  input.connect(delay);
  delay.connect(tone);
  tone.connect(feedback);
  feedback.connect(delay);
  tone.connect(level);
  level.connect(output);
  return input;
}

/** A reverb from a made-up room: two channels of noise that die away over a few seconds. */
function buildReverb(context, output) {
  const length = Math.floor(context.sampleRate * REVERB.seconds);
  const impulse = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  const room = context.createConvolver();
  const level = context.createGain();
  room.buffer = impulse;
  level.gain.value = REVERB.level;
  room.connect(level);
  level.connect(output);
  return room;
}

/** Builds the desk on an audio context: a live one for the game, an offline one for the sound test. */
export function createMixer(context) {
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;
  limiter.connect(context.destination);
  const master = context.createGain();
  master.gain.value = MASTER_GAIN;
  master.connect(limiter);
  const effects = context.createGain();
  effects.gain.value = EFFECTS_GAIN;
  effects.connect(master);
  const music = context.createGain();
  music.gain.value = MUSIC_GAIN;
  music.connect(master);
  return {
    context, master, effects, music,
    echo: buildSpaceEcho(context, master),
    reverb: buildReverb(context, master),
    pulse: buildPulseWave(context),
    noise: buildNoise(context, 1.5),
    muted: false,
    musicOn: true,
  };
}

/** Browsers only allow sound after the player has pressed something: call this from a key or mouse event. */
export function unlockAudio(audio) {
  if (audio.mixer || typeof AudioContext === 'undefined') return;
  try {
    audio.mixer = createMixer(new AudioContext());
  } catch {
    audio.mixer = null;
  }
}

/** M: everything on or off. Returns true when the sound is now off. */
export function toggleMute(mixer) {
  mixer.muted = !mixer.muted;
  mixer.master.gain.value = mixer.muted ? 0 : MASTER_GAIN;
  return mixer.muted;
}

/** B: the music on or off, leaving the table's own sounds. Returns true when the music is now on. */
export function toggleMusic(mixer) {
  mixer.musicOn = !mixer.musicOn;
  mixer.music.gain.setTargetAtTime(mixer.musicOn ? MUSIC_GAIN : 0, mixer.context.currentTime, 0.05);
  return mixer.musicOn;
}
