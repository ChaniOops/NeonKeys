import * as Tone from 'tone';
import type { Recording, RecordingEvent } from './types';
import { pianoNoteOn, pianoNoteOff, drumHit, setPianoVoice } from '../audio/engine';

export type PlaybackHandle = {
  stop: () => void;
  durationMs: number;
};

export function playRecording(rec: Recording, onEnd?: () => void): PlaybackHandle {
  const ids: number[] = [];
  let stopped = false;
  let lastVoice: string | null = null;

  Tone.getTransport().stop();
  Tone.getTransport().cancel();
  Tone.getTransport().position = 0;

  for (const ev of rec.events) {
    const id = Tone.getTransport().schedule(() => {
      if (stopped) return;
      fireEvent(ev);
    }, ev.t / 1000);
    ids.push(id);
  }

  const endId = Tone.getTransport().schedule(() => {
    if (!stopped && onEnd) onEnd();
  }, rec.durationMs / 1000 + 0.05);
  ids.push(endId);

  Tone.getTransport().start();

  function fireEvent(ev: RecordingEvent): void {
    if (ev.kind === 'noteOn') {
      if (lastVoice !== ev.voice) {
        setPianoVoice(ev.voice);
        lastVoice = ev.voice;
      }
      pianoNoteOn(ev.note, ev.velocity);
    } else if (ev.kind === 'noteOff') {
      pianoNoteOff(ev.note);
    } else if (ev.kind === 'drumHit') {
      drumHit(ev.drum);
    }
  }

  return {
    stop: () => {
      stopped = true;
      ids.forEach((id) => Tone.getTransport().clear(id));
      Tone.getTransport().stop();
    },
    durationMs: rec.durationMs,
  };
}
