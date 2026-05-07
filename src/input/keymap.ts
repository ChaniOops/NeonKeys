import type { DrumName, InstrumentMode } from '../recording/types';

export type KeyHit =
  | { kind: 'piano'; note: string }
  | { kind: 'drums'; drum: DrumName };

const PIANO_MAP: Record<string, string> = {
  // Lower octave whites C3-B3
  z: 'C3', x: 'D3', c: 'E3', v: 'F3', b: 'G3', n: 'A3', m: 'B3',
  // Lower octave sharps
  s: 'C#3', d: 'D#3', g: 'F#3', h: 'G#3', j: 'A#3',
  // Upper octave whites C4-B4
  q: 'C4', w: 'D4', e: 'E4', r: 'F4', t: 'G4', y: 'A4', u: 'B4',
  // Upper octave sharps
  '2': 'C#4', '3': 'D#4', '5': 'F#4', '6': 'G#4', '7': 'A#4',
};

const DRUM_MAP: Record<string, DrumName> = {
  // Home row
  a: 'kick', s: 'snare', d: 'closedHat', f: 'openHat',
  g: 'tomLo', h: 'tomMid', j: 'tomHi', k: 'clap',
  // Top row
  q: 'crash', w: 'ride', e: 'rim', r: 'cowbell',
};

export const RESERVED_KEYS = new Set([' ', 'Tab', 'Escape', 'l']);

export function keyToNote(rawKey: string, mode: InstrumentMode): KeyHit | null {
  const key = rawKey.toLowerCase();
  if (mode === 'piano') {
    const note = PIANO_MAP[key];
    return note ? { kind: 'piano', note } : null;
  }
  const drum = DRUM_MAP[key];
  return drum ? { kind: 'drums', drum } : null;
}

export function isReservedKey(rawKey: string): boolean {
  return RESERVED_KEYS.has(rawKey) || RESERVED_KEYS.has(rawKey.toLowerCase());
}
