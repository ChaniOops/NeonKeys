import type { Recording, RecordingEvent } from './types';

export type CaptureState = {
  t0Ms: number;
  events: RecordingEvent[];
  heldNotes: Set<string>;
};

export function createCaptureState(t0Ms: number): CaptureState {
  return { t0Ms, events: [], heldNotes: new Set() };
}

export function appendEvent(state: CaptureState, event: RecordingEvent): CaptureState {
  const events = [...state.events, event];
  const heldNotes = new Set(state.heldNotes);
  if (event.kind === 'noteOn') heldNotes.add(event.note);
  else if (event.kind === 'noteOff') heldNotes.delete(event.note);
  return { ...state, events, heldNotes };
}

export function finalizeRecording(
  state: CaptureState,
  endMs: number,
  name: string,
  id: string,
  createdAt: number,
): Recording | null {
  if (state.events.length === 0) return null;

  const closingOffs: RecordingEvent[] = [];
  for (const note of state.heldNotes) {
    closingOffs.push({ t: endMs, kind: 'noteOff', instrument: 'piano', note });
  }

  return {
    id,
    name,
    createdAt,
    durationMs: endMs,
    events: [...state.events, ...closingOffs],
  };
}
