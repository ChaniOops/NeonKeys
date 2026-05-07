export type PianoVoice = 'pad' | 'fmBass' | 'squareLead' | 'pluck';

export type DrumName =
  | 'kick' | 'snare' | 'closedHat' | 'openHat'
  | 'tomLo' | 'tomMid' | 'tomHi'
  | 'crash' | 'ride'
  | 'clap' | 'rim' | 'cowbell';

export type RecordingEvent =
  | { t: number; kind: 'noteOn'; instrument: 'piano'; voice: PianoVoice; note: string; velocity: number }
  | { t: number; kind: 'noteOff'; instrument: 'piano'; note: string }
  | { t: number; kind: 'drumHit'; instrument: 'drums'; drum: DrumName; velocity: number };

export type Recording = {
  id: string;
  name: string;
  createdAt: number;
  durationMs: number;
  events: RecordingEvent[];
};

export type InstrumentMode = 'piano' | 'drums';

const VALID_PIANO_VOICES = new Set<PianoVoice>(['pad', 'fmBass', 'squareLead', 'pluck']);

const VALID_DRUM_NAMES = new Set<DrumName>([
  'kick', 'snare', 'closedHat', 'openHat',
  'tomLo', 'tomMid', 'tomHi',
  'crash', 'ride',
  'clap', 'rim', 'cowbell',
]);

function isEvent(e: unknown): boolean {
  if (typeof e !== 'object' || e === null) return false;
  const ev = e as Record<string, unknown>;
  if (typeof ev.t !== 'number') return false;
  if (typeof ev.kind !== 'string') return false;
  switch (ev.kind) {
    case 'noteOn':
      return (
        ev.instrument === 'piano' &&
        typeof ev.voice === 'string' &&
        VALID_PIANO_VOICES.has(ev.voice as PianoVoice) &&
        typeof ev.note === 'string' &&
        typeof ev.velocity === 'number'
      );
    case 'noteOff':
      return ev.instrument === 'piano' && typeof ev.note === 'string';
    case 'drumHit':
      return (
        ev.instrument === 'drums' &&
        typeof ev.drum === 'string' &&
        VALID_DRUM_NAMES.has(ev.drum as DrumName) &&
        typeof ev.velocity === 'number'
      );
    default:
      return false;
  }
}

export function isRecording(value: unknown): value is Recording {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.name === 'string' &&
    typeof r.createdAt === 'number' &&
    typeof r.durationMs === 'number' &&
    Array.isArray(r.events) &&
    r.events.every(isEvent)
  );
}
