/**
 * A small synthesiser for the record shelf. Every record has its own four-bar
 * loop, played live with Web Audio, so there are no audio files to load.
 */

interface Track {
  bpm: number;
  /** MIDI note the loop is built on. */
  root: number;
  /** One chord per bar, in semitones above the root. */
  chords: number[][];
  /** Sixteen steps. A digit picks a chord tone (higher digits climb an octave), a dot rests. */
  lead: string;
  bass: string;
  kick: string;
  hat: string;
  wave: OscillatorType;
}

const minor = [0, 3, 7, 10];
const major = [0, 4, 7, 11];
const up = (chord: number[], by: number) => chord.map((n) => n + by);

/** In the same order as the records on the shelf. */
const TRACKS: Track[] = [
  { bpm: 84, root: 57, wave: 'triangle', chords: [minor, up(major, -4), up(major, 3), up(major, -2)], lead: '0..2..3...1.2...', bass: 'x.....x.x.......', kick: 'x.......x.x.....', hat: '..x...x...x...x.' },
  { bpm: 112, root: 60, wave: 'triangle', chords: [major, up(major, 5), major, up(major, 7)], lead: '0.23.2.40.23.1..', bass: 'x..x..x.x..x..x.', kick: 'x...x...x...x...', hat: '..x...x...x...xx' },
  { bpm: 120, root: 52, wave: 'square', chords: [minor, minor, up(minor, 5), up(minor, 3)], lead: '4...2...4...2...', bass: 'x.x.x.x.x.x.x.x.', kick: 'x...x...x...x...', hat: '..x...x...x...x.' },
  { bpm: 92, root: 55, wave: 'sine', chords: [major, up(minor, 9), up(minor, 2), up(major, 7)], lead: '0.1.2.3.2.1.....', bass: 'x.......x.......', kick: 'x.....x...x.....', hat: 'x.x.x.x.x.x.x.x.' },
  { bpm: 98, root: 50, wave: 'sawtooth', chords: [minor, up(major, -4), minor, up(major, -2)], lead: '0..0..3...2..1..', bass: 'x..x....x..x....', kick: 'x.....x.x.......', hat: '....x.......x...' },
  { bpm: 76, root: 62, wave: 'sine', chords: [major, up(minor, 4), up(major, 5), up(major, 5)], lead: '4..3..2..1..0...', bass: 'x...............', kick: 'x.......x.......', hat: '....x.......x...' },
  { bpm: 106, root: 58, wave: 'triangle', chords: [major, up(major, 5), up(minor, 9), up(major, 7)], lead: '0.1.2.3.4.5.....', bass: 'x...x...x...x...', kick: 'x...x...x...x...', hat: '..x...x...x...x.' },
  { bpm: 70, root: 54, wave: 'sine', chords: [minor, up(minor, 5), up(major, -4), minor], lead: '5....2.....3....', bass: 'x.........x.....', kick: 'x...............', hat: '..........x.....' },
];

const LOOKAHEAD = 0.25; // seconds of notes queued ahead of the clock
const frequency = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

function noiseBuffer(ctx: AudioContext, seconds: number, sample: () => number) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = sample();
  return buffer;
}

export class RecordPlayer {
  private ctx: AudioContext;
  private master: GainNode;
  private hiss: AudioBuffer;
  private crackle: AudioBuffer;
  private stopDeck: (() => void) | null = null;

  /** Must be created from a click, or the browser keeps it silent. */
  constructor() {
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    const limiter = this.ctx.createDynamicsCompressor();
    this.master.connect(limiter).connect(this.ctx.destination);
    this.hiss = noiseBuffer(this.ctx, 0.2, () => Math.random() * 2 - 1);
    // Mostly quiet, with a scattering of clicks, like dust in the groove.
    this.crackle = noiseBuffer(this.ctx, 3, () => (Math.random() < 0.0003 ? Math.random() * 1.6 - 0.8 : (Math.random() - 0.5) * 0.02));
  }

  /** Put a record on. `delay` is how long the needle takes to land, in seconds. */
  play(index: number, delay = 0.1) {
    this.stop();
    void this.ctx.resume();
    const { ctx } = this;
    const track = TRACKS[index % TRACKS.length];
    const landed = ctx.currentTime + delay;

    const deck = ctx.createGain();
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 3400;
    deck.connect(warmth).connect(this.master);

    const surface = ctx.createBufferSource();
    surface.buffer = this.crackle;
    surface.loop = true;
    const surfaceGain = ctx.createGain();
    surfaceGain.gain.value = 0.35;
    surface.connect(surfaceGain).connect(deck);
    surface.start(landed);
    this.thump(deck, landed, 0.35);

    const stepLength = 60 / track.bpm / 4;
    let step = 0;
    let next = landed + 0.5;
    const queue = () => {
      // After a stall, skip ahead instead of playing the missed notes at once.
      if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
      while (next < ctx.currentTime + LOOKAHEAD) {
        this.step(track, step++, next, stepLength, deck);
        next += stepLength;
      }
    };
    queue();
    const timer = window.setInterval(queue, 60);

    this.stopDeck = () => {
      window.clearInterval(timer);
      deck.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      surface.stop(Math.max(landed, ctx.currentTime) + 0.4);
      window.setTimeout(() => warmth.disconnect(), 400);
    };
  }

  stop() {
    this.stopDeck?.();
    this.stopDeck = null;
  }

  dispose() {
    this.stop();
    void this.ctx.close();
  }

  private step(track: Track, step: number, time: number, length: number, out: AudioNode) {
    const beat = step % 16;
    const chord = track.chords[Math.floor(step / 16) % track.chords.length];
    if (beat === 0) chord.forEach((n) => this.note(out, 'sine', track.root + n, time, length * 15, 0.05, 0.12));
    if (track.bass[beat] === 'x') this.note(out, 'triangle', track.root + chord[0] - 24, time, length * 3, 0.3, 0.01);
    if (track.lead[beat] !== '.') {
      const tone = Number(track.lead[beat]);
      const midi = track.root + 12 + chord[tone % chord.length] + 12 * Math.floor(tone / chord.length);
      // Bright waves carry more energy, so they play softer.
      const loud = track.wave === 'square' || track.wave === 'sawtooth' ? 0.05 : 0.15;
      this.note(out, track.wave, midi, time, length * 3.5, loud, 0.008);
    }
    if (track.kick[beat] === 'x') this.thump(out, time, 0.5);
    if (track.hat[beat] === 'x') this.tick(out, time);
  }

  private note(out: AudioNode, wave: OscillatorType, midi: number, time: number, length: number, volume: number, attack: number) {
    const osc = this.ctx.createOscillator();
    osc.type = wave;
    osc.frequency.value = frequency(midi);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(volume, time + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, time + length);
    osc.connect(env).connect(out);
    osc.start(time);
    osc.stop(time + length + 0.02);
  }

  /** The kick drum, and the needle touching down. */
  private thump(out: AudioNode, time: number, volume: number) {
    const osc = this.ctx.createOscillator();
    osc.frequency.setValueAtTime(130, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(volume, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
    osc.connect(env).connect(out);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  private tick(out: AudioNode, time: number) {
    const source = this.ctx.createBufferSource();
    source.buffer = this.hiss;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2400;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.1, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    source.connect(filter).connect(env).connect(out);
    source.start(time);
    source.stop(time + 0.06);
  }
}
