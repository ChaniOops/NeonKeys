import * as Tone from 'tone';
import type { DrumName } from '../recording/types';

export type DrumKit = Record<DrumName, () => void>;

export function createDrumKit(destination: Tone.ToneAudioNode): DrumKit {
  const kick = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 6,
    envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.4 },
  }).connect(destination);

  const snareNoise = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.18, sustain: 0 },
  }).connect(destination);

  const closedHatNoise = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.04, sustain: 0 },
  });
  const closedHatFilter = new Tone.Filter(8000, 'bandpass').connect(destination);
  closedHatNoise.connect(closedHatFilter);

  const openHatNoise = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.3, sustain: 0 },
  });
  const openHatFilter = new Tone.Filter(7000, 'bandpass').connect(destination);
  openHatNoise.connect(openHatFilter);

  const tom = new Tone.MembraneSynth({
    pitchDecay: 0.08,
    octaves: 4,
    envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.3 },
  }).connect(destination);

  const crash = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 1.5, release: 0.5 },
    harmonicity: 5.1,
    modulationIndex: 32,
    resonance: 4000,
    octaves: 1.5,
  }).connect(destination);

  const ride = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.8, release: 0.4 },
    harmonicity: 4.1,
    modulationIndex: 22,
    resonance: 3000,
    octaves: 1.2,
  }).connect(destination);

  const clapNoise = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.001, decay: 0.15, sustain: 0 },
  }).connect(destination);

  const rimOsc = new Tone.MembraneSynth({
    pitchDecay: 0.01,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.05, sustain: 0 },
  }).connect(destination);

  const cowbellOsc = new Tone.MetalSynth({
    envelope: { attack: 0.001, decay: 0.1, release: 0.05 },
    harmonicity: 3.1,
    modulationIndex: 12,
    resonance: 2000,
    octaves: 0.5,
  }).connect(destination);

  return {
    kick: () => kick.triggerAttackRelease('C2', '8n'),
    snare: () => snareNoise.triggerAttackRelease('16n'),
    closedHat: () => closedHatNoise.triggerAttackRelease('32n'),
    openHat: () => openHatNoise.triggerAttackRelease('8n'),
    tomLo: () => tom.triggerAttackRelease('A2', '8n'),
    tomMid: () => tom.triggerAttackRelease('D3', '8n'),
    tomHi: () => tom.triggerAttackRelease('G3', '8n'),
    crash: () => crash.triggerAttackRelease('C4', '2n'),
    ride: () => ride.triggerAttackRelease('C4', '4n'),
    clap: () => clapNoise.triggerAttackRelease('16n'),
    rim: () => rimOsc.triggerAttackRelease('C5', '32n'),
    cowbell: () => cowbellOsc.triggerAttackRelease('A4', '16n'),
  };
}
