// The synthesiser's two voices, which the sound effects and the music are both made of: a pitched tone
// (with optional glide, vibrato and frequency modulation) and a burst of filtered noise.

/** The frequency of a MIDI note number: 69 is the A above middle C, 440 Hz. */
export function noteFrequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** An envelope into `bus`, with optional sends to the echo and the reverb. Returns the node to play into. */
function shapeVoice(mixer, bus, start, part) {
  const { context } = mixer;
  // A low thump needs a moment at full level, or it is over before its first wave has peaked.
  const { time, gain = 0.2, attack = 0.004, hold = part.from < 250 ? Math.min(0.03, time / 3) : 0, echo = 0, reverb = 0 } = part;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.linearRampToValueAtTime(gain, start + attack);
  envelope.gain.setValueAtTime(gain, start + attack + hold);
  envelope.gain.exponentialRampToValueAtTime(0.0005, start + time);
  envelope.connect(bus);
  for (const [amount, effect] of [[echo, mixer.echo], [reverb, mixer.reverb]]) {
    if (amount <= 0) continue;
    const send = context.createGain();
    send.gain.value = amount;
    envelope.connect(send);
    send.connect(effect);
  }
  return envelope;
}

/**
 * Plays one tone: { wave, from, to, time, gain, delay, attack, hold, echo, reverb, vibrato: [rate, depth],
 * fm: [ratio, depth] }. `wave` is an oscillator type or 'pulse'; the pitch glides from `from` to `to` hertz.
 */
export function playTone(mixer, bus, part, when = mixer.context.currentTime) {
  const { context } = mixer;
  const start = when + (part.delay ?? 0);
  const end = start + part.time + 0.03;
  const oscillator = context.createOscillator();
  if (part.wave === 'pulse') oscillator.setPeriodicWave(mixer.pulse);
  else oscillator.type = part.wave ?? 'sine';
  oscillator.frequency.setValueAtTime(part.from, start);
  if (part.to && part.to !== part.from) oscillator.frequency.exponentialRampToValueAtTime(part.to, start + part.time);
  const wobbles = [];
  if (part.vibrato) wobbles.push([part.vibrato[0], part.vibrato[1]]);
  if (part.fm) wobbles.push([part.from * part.fm[0], part.fm[1]]);
  for (const [rate, depth] of wobbles) {
    const wobble = context.createOscillator();
    const amount = context.createGain();
    wobble.frequency.value = rate;
    amount.gain.value = depth;
    wobble.connect(amount);
    amount.connect(oscillator.frequency);
    wobble.start(start);
    wobble.stop(end);
  }
  oscillator.connect(shapeVoice(mixer, bus, start, part));
  oscillator.start(start);
  oscillator.stop(end);
}

/** Plays noise through a filter that sweeps: { noise: 'bandpass' | 'lowpass' | 'highpass', from, to, q, time, gain, ... }. */
export function playNoise(mixer, bus, part, when = mixer.context.currentTime) {
  const { context } = mixer;
  const start = when + (part.delay ?? 0);
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  source.buffer = mixer.noise;
  source.loop = true;
  filter.type = part.noise;
  filter.Q.value = part.q ?? 1;
  filter.frequency.setValueAtTime(part.from, start);
  if (part.to && part.to !== part.from) filter.frequency.exponentialRampToValueAtTime(part.to, start + part.time);
  source.connect(filter);
  filter.connect(shapeVoice(mixer, bus, start, part));
  source.start(start, (start * 7.3) % 1);
  source.stop(start + part.time + 0.03);
}

/** Plays a part of either kind. */
export function playPart(mixer, bus, part, when) {
  if (part.noise) playNoise(mixer, bus, part, when);
  else playTone(mixer, bus, part, when);
}
