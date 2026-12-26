/** One pitch: `step` counts white keys from middle C, `sharp` is the black key to its right. */
export type Pitch = { step: number; sharp?: boolean };

const SEMITONES = [0, 2, 4, 5, 7, 9, 11];
export const semitone = ({ step, sharp }: Pitch) => Math.floor(step / 7) * 12 + SEMITONES[step % 7] + (sharp ? 1 : 0);
/** No black key after Mi and Si. */
export const hasSharp = (step: number) => step % 7 !== 2 && step % 7 !== 6;

let audio: AudioContext | null = null;

/** A short, soft plucked tone: a triangle with a quiet octave above it, closing like a damped string. */
export function strike(pitch: Pitch) {
  audio ??= new AudioContext();
  void audio.resume();
  const now = audio.currentTime;
  const hz = 261.63 * 2 ** (semitone(pitch) / 12);
  const out = audio.createGain();
  const tone = audio.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(hz * 7, now);
  tone.frequency.exponentialRampToValueAtTime(hz * 1.6, now + 0.9);
  out.gain.setValueAtTime(0.0001, now);
  out.gain.exponentialRampToValueAtTime(0.22, now + 0.012);
  out.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
  tone.connect(out).connect(audio.destination);
  for (const [type, ratio, level] of [["triangle", 1, 1], ["sine", 2, 0.3]] as const) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = hz * ratio;
    gain.gain.value = level;
    osc.connect(gain).connect(tone);
    osc.start(now);
    osc.stop(now + 1.4);
  }
}
