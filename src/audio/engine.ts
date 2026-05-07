import * as Tone from 'tone';
import { createPianoSynth } from './pianoVoices';
import { createDrumKit, type DrumKit } from './drumVoices';
import type { PianoVoice, DrumName } from '../recording/types';

let started = false;
let masterGain: Tone.Gain | null = null;
let reverb: Tone.Reverb | null = null;
let compressor: Tone.Compressor | null = null;
let pianoSynth: Tone.PolySynth | null = null;
let currentVoice: PianoVoice = 'pad';
let drums: DrumKit | null = null;

export async function startAudio(): Promise<void> {
  if (started) return;
  await Tone.start();

  reverb = new Tone.Reverb({ decay: 2, wet: 0.18 });
  await reverb.generate();
  compressor = new Tone.Compressor(-18, 4);
  masterGain = new Tone.Gain(0.85);

  reverb.chain(compressor, masterGain, Tone.getDestination());

  pianoSynth = createPianoSynth(currentVoice).connect(reverb);
  drums = createDrumKit(reverb);

  started = true;
}

export function setPianoVoice(voice: PianoVoice): void {
  if (!started || !reverb) return;
  pianoSynth?.disconnect();
  pianoSynth?.dispose();
  currentVoice = voice;
  pianoSynth = createPianoSynth(voice).connect(reverb);
}

export function getPianoVoice(): PianoVoice {
  return currentVoice;
}

export function pianoNoteOn(note: string, velocity = 1): void {
  pianoSynth?.triggerAttack(note, undefined, velocity);
}

export function pianoNoteOff(note: string): void {
  pianoSynth?.triggerRelease(note);
}

export function drumHit(drum: DrumName): void {
  drums?.[drum]();
}

export function isStarted(): boolean {
  return started;
}
