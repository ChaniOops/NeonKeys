import * as Tone from 'tone';
import type { PianoVoice } from '../recording/types';

type SynthOptions = Record<string, unknown>;

export function createPianoSynth(voice: PianoVoice): Tone.PolySynth {
  switch (voice) {
    case 'pad':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.05, decay: 0.2, sustain: 0.6, release: 1.2 },
      } as unknown as SynthOptions) as unknown as Tone.PolySynth;
    case 'fmBass':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1.5,
        modulationIndex: 8,
        envelope: { attack: 0.01, decay: 0.4, sustain: 0.2, release: 0.5 },
      } as unknown as SynthOptions) as unknown as Tone.PolySynth;
    case 'squareLead':
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.3 },
      } as unknown as SynthOptions) as unknown as Tone.PolySynth;
    case 'pluck': {
      const Voice = Tone.PluckSynth as unknown as typeof Tone.Synth;
      return new Tone.PolySynth(Voice, {
        attackNoise: 1,
        dampening: 4000,
        resonance: 0.7,
      } as unknown as SynthOptions) as unknown as Tone.PolySynth;
    }
  }
}
