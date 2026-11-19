/*
 * Aurora navigation sounds.
 *
 * Every sound is synthesised with Web Audio at play time, like the Fireplace
 * crackle in fireplace/startFireAudio.ts: no audio files are shipped or fetched.
 * The AudioContext is created lazily on the first sound, which always follows a
 * remote key press, so autoplay rules never block it.
 *
 * Three touches make navigation feel musical rather than mechanical:
 * - focus moves step through a five-note scale, rising to the right, with each
 *   row an octave apart;
 * - every sound is panned towards where focus is on screen;
 * - each app opens on its own note (pass `note`, e.g. from auroraAppFor).
 */

export type UiSound = "move" | "select" | "open" | "back" | "edge" | "pick" | "drop" | "startup";
export type UiRow = "header" | "apps" | "continue" | "inputs";

export interface UiSoundContext {
  /** Root note in Hz for open/back, e.g. from auroraAppFor(title).note. */
  note?: number;
  /** Horizontal place of the focused item, 0 (left edge) to 1 (right edge). Drives stereo. */
  position?: number;
  /** Which row focus is in. Rows sit an octave apart. */
  row?: UiRow;
  /** Index of the focused item in its row. Drives the note of a move. */
  step?: number;
}

type AudioWindow = Pick<typeof window, "performance" | "setTimeout"> & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

export interface UiSoundOptions {
  enabled: boolean;
  /** 0–1, multiplied into every sound. Keep well below content level. */
  volume: number;
}

export interface UiSounds {
  /** Whether sound can be heard right now: false until the TV allows audio (often the first key press). */
  canPlay(): boolean;
  configure(options: Partial<UiSoundOptions>): void;
  dispose(): void;
  play(sound: UiSound, where?: UiSoundContext): void;
}

/** Holding a direction repeats keys ~15–30 times a second; cap ticks so they never buzz. */
const MIN_INTERVAL_MS: Partial<Record<UiSound, number>> = { move: 55, edge: 160 };
/** Overall loudness before the user's volume, so 100% in Settings is still discreet. */
const HEADROOM = 0.35;
/** How far sounds lean left or right at the screen edges (-1…1 would be hard-panned). */
const PAN_WIDTH = 0.6;

/** Major pentatonic: every pair of notes sounds pleasant, so fast moves never clash. */
const PENTATONIC = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];
const MOVE_ROOT = 1046.5; // C6
const ROW_OCTAVE: Record<UiRow, number> = { header: 1, apps: 0, continue: -1, inputs: -2 };

/** Used when an app has no note of its own (see AuroraIcon/auroraApps.ts). */
const DEFAULT_NOTE = 523.25;

interface Tone {
  from: number;
  gain: number;
  length: number; // seconds
  lowPass?: number;
  start?: number; // seconds after "now"
  to?: number;
  type: OscillatorType;
}

const moveNote = (step = 0, row: UiRow = "apps") => {
  const octave = Math.floor(step / PENTATONIC.length) + ROW_OCTAVE[row];
  const degree = ((step % PENTATONIC.length) + PENTATONIC.length) % PENTATONIC.length;
  // Wrap after two octaves so long rows stay in a comfortable range.
  const wrapped = Math.max(-3, Math.min(1, octave));
  return MOVE_ROOT * PENTATONIC[degree] * Math.pow(2, wrapped);
};

const tones = (sound: UiSound, where: UiSoundContext): readonly Tone[] => {
  switch (sound) {
    case "move": {
      const f = moveNote(where.step, where.row);
      // Lower rows get a touch more body so the tick is still audible.
      const type: OscillatorType = f < 600 ? "triangle" : "sine";
      return [{ type, from: f, to: f * 0.94, length: 0.026, gain: 0.22 }];
    }
    case "select":
      return [
        { type: "triangle", from: 540, to: 410, length: 0.07, gain: 0.5 },
        { type: "sine", from: 1080, to: 820, length: 0.03, gain: 0.12 },
      ];
    case "open": {
      const root = where.note ?? DEFAULT_NOTE;
      return [
        { type: "sine", from: root, length: 0.075, gain: 0.38 },
        { type: "sine", from: root * 1.5, start: 0.06, length: 0.12, gain: 0.34 },
      ];
    }
    case "back": {
      const root = where.note ?? DEFAULT_NOTE;
      return [
        { type: "sine", from: root * 1.5, length: 0.07, gain: 0.3 },
        { type: "sine", from: root, start: 0.055, length: 0.1, gain: 0.3 },
      ];
    }
    case "edge":
      return [{ type: "sine", from: 150, to: 110, length: 0.08, gain: 0.55, lowPass: 600 }];
    case "pick":
      return [{ type: "triangle", from: 420, to: 700, length: 0.09, gain: 0.32 }];
    case "drop":
      return [{ type: "triangle", from: 700, to: 360, length: 0.085, gain: 0.36 }];
    case "startup":
      // A soft, slowly blooming Cadd9 chord, notes entering one after another.
      return [261.63, 392.0, 523.25, 587.33, 659.25].map((from, i) => ({
        type: "sine",
        from,
        start: i * 0.07,
        length: 1.6 - i * 0.1,
        gain: 0.16,
        lowPass: 2400,
      }));
  }
};

const closeAudio = (context: AudioContext) => {
  try {
    void context.close();
  } catch {
    // Older TV audio implementations can throw during teardown.
  }
};

const playTone = (context: AudioContext, output: AudioNode, tone: Tone) => {
  const begin = context.currentTime + (tone.start ?? 0);
  const end = begin + tone.length;
  const oscillator = context.createOscillator();
  oscillator.type = tone.type;
  oscillator.frequency.setValueAtTime(tone.from, begin);
  if (tone.to) {
    oscillator.frequency.exponentialRampToValueAtTime(tone.to, end);
  }
  const envelope = context.createGain();
  // Short attack avoids a click (longer for the chord); exponential release ends silent.
  const attack = tone.length > 0.5 ? 0.08 : 0.004;
  envelope.gain.setValueAtTime(0.0001, begin);
  envelope.gain.exponentialRampToValueAtTime(tone.gain, begin + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  let last: AudioNode = oscillator;
  if (tone.lowPass) {
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = tone.lowPass;
    oscillator.connect(filter);
    last = filter;
  }
  last.connect(envelope);
  envelope.connect(output);
  oscillator.start(begin);
  oscillator.stop(end + 0.02);
  oscillator.onended = () => envelope.disconnect();
};

/** A panner for this sound, or the master bus where StereoPannerNode is missing. */
const placeAt = (context: AudioContext, master: GainNode, position: number | undefined) => {
  if (position === undefined || typeof context.createStereoPanner !== "function") {
    return master;
  }
  const panner = context.createStereoPanner();
  const clamped = Math.max(0, Math.min(1, position));
  panner.pan.value = (clamped * 2 - 1) * PAN_WIDTH;
  panner.connect(master);
  return panner;
};

export const createUiSounds = (browser: AudioWindow, initial: UiSoundOptions): UiSounds => {
  const Audio = browser.AudioContext || browser.webkitAudioContext;
  let options = { ...initial };
  let context: AudioContext | undefined;
  let master: GainNode | undefined;
  let broken = !Audio;
  const lastPlayed: Partial<Record<UiSound, number>> = {};

  const ensure = () => {
    if (broken || !Audio) {
      return undefined;
    }
    if (!context) {
      try {
        context = new Audio();
        master = context.createGain();
        master.gain.value = options.volume * HEADROOM;
        master.connect(context.destination);
      } catch {
        broken = true; // Navigation must keep working without sound.
        return undefined;
      }
    }
    if (context.state === "suspended") {
      void context.resume();
    }
    return context;
  };

  return {
    canPlay() {
      const audio = ensure();
      return !!audio && audio.state === "running";
    },
    play(sound, where = {}) {
      if (!options.enabled || options.volume <= 0) {
        return;
      }
      const now = browser.performance.now();
      const gap = MIN_INTERVAL_MS[sound];
      if (gap && now - (lastPlayed[sound] ?? -Infinity) < gap) {
        return;
      }
      lastPlayed[sound] = now;
      const audio = ensure();
      if (!audio || !master) {
        return;
      }
      try {
        const output = placeAt(audio, master, where.position);
        const parts = tones(sound, where);
        parts.forEach((tone) => playTone(audio, output, tone));
        if (output !== master) {
          const longest = Math.max(...parts.map((t) => (t.start ?? 0) + t.length));
          browser.setTimeout(() => output.disconnect(), (longest + 0.1) * 1000);
        }
      } catch {
        // A single failed sound is not worth surfacing.
      }
    },
    configure(next) {
      options = { ...options, ...next };
      if (master) {
        master.gain.value = options.volume * HEADROOM;
      }
    },
    dispose() {
      if (context) {
        master?.disconnect();
        closeAudio(context);
      }
      context = undefined;
      master = undefined;
    },
  };
};
