import { useCallback, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { useStudioStore } from '../state/store';
import { keyToNote, isReservedKey } from './keymap';
import {
  pianoNoteOn, pianoNoteOff, drumHit,
} from '../audio/engine';
import {
  createCaptureState, appendEvent, finalizeRecording, type CaptureState,
} from '../recording/capture';
import { recordingsRepo } from '../storage/recordingsRepo';
import type { RecordingEvent } from '../recording/types';

type Callbacks = {
  onKeyVisualOn: (key: string) => void;
  onKeyVisualOff: (key: string) => void;
  onPromptName: () => Promise<string | null>;
  onEmptyRecording: () => void;
  onError: (message: string) => void;
};

function relTime(transport: ReturnType<typeof useStudioStore.getState>['transport']): number {
  if (transport.kind !== 'recording') return 0;
  return Tone.now() * 1000 - transport.startedAtMs;
}

export function useKeyboardInput(cb: Callbacks) {
  const captureRef = useRef<CaptureState | null>(null);
  const heldKeysRef = useRef<Set<string>>(new Set());
  const cbRef = useRef(cb);
  cbRef.current = cb;

  const stopAndSave = useCallback(async () => {
    const transport = useStudioStore.getState().transport;
    if (transport.kind !== 'recording' || !captureRef.current) return;
    const endMs = Tone.now() * 1000 - transport.startedAtMs;

    const name = await cbRef.current.onPromptName();
    if (name === null) {
      captureRef.current = null;
      useStudioStore.getState().setTransport({ kind: 'idle' });
      return;
    }

    const recording = finalizeRecording(captureRef.current, endMs, name, crypto.randomUUID(), Date.now());
    captureRef.current = null;
    useStudioStore.getState().setTransport({ kind: 'idle' });

    if (!recording) {
      cbRef.current.onEmptyRecording();
      return;
    }
    try {
      await recordingsRepo.save(recording);
      const all = await recordingsRepo.list();
      useStudioStore.getState().setRecordings(all);
    } catch (err) {
      cbRef.current.onError("Couldn't save recording — try again.");
    }
  }, []);

  const toggleRecording = useCallback(async () => {
    const state = useStudioStore.getState();
    if (state.transport.kind === 'idle') {
      const startedAtMs = Tone.now() * 1000;
      captureRef.current = createCaptureState(startedAtMs);
      useStudioStore.getState().setTransport({ kind: 'recording', startedAtMs });
    } else if (state.transport.kind === 'recording') {
      await stopAndSave();
    }
  }, [stopAndSave]);

  const instrumentKeyDown = useCallback((rawKey: string) => {
    const key = rawKey.toLowerCase();
    if (heldKeysRef.current.has(key)) return;
    if (isReservedKey(rawKey)) return;

    const { mode, voice, transport } = useStudioStore.getState();
    const hit = keyToNote(rawKey, mode);
    if (!hit) return;

    heldKeysRef.current.add(key);
    cbRef.current.onKeyVisualOn(key);

    let event: RecordingEvent;
    if (hit.kind === 'piano') {
      pianoNoteOn(hit.note, 1);
      event = { t: relTime(transport), kind: 'noteOn', instrument: 'piano', voice, note: hit.note, velocity: 1 };
    } else {
      drumHit(hit.drum);
      event = { t: relTime(transport), kind: 'drumHit', instrument: 'drums', drum: hit.drum, velocity: 1 };
    }

    if (transport.kind === 'recording' && captureRef.current) {
      captureRef.current = appendEvent(captureRef.current, event);
    }
  }, []);

  const instrumentKeyUp = useCallback((rawKey: string) => {
    const key = rawKey.toLowerCase();
    heldKeysRef.current.delete(key);
    cbRef.current.onKeyVisualOff(key);

    const { mode, transport } = useStudioStore.getState();
    const hit = keyToNote(rawKey, mode);
    if (!hit || hit.kind !== 'piano') return;

    pianoNoteOff(hit.note);

    if (transport.kind === 'recording' && captureRef.current) {
      const event: RecordingEvent = {
        t: relTime(transport), kind: 'noteOff', instrument: 'piano', note: hit.note,
      };
      captureRef.current = appendEvent(captureRef.current, event);
    }
  }, []);

  useEffect(() => {
    function cancelRecording() {
      captureRef.current = null;
      useStudioStore.getState().setTransport({ kind: 'idle' });
    }

    function isEditableTarget(target: EventTarget | null): boolean {
      if (!(target instanceof HTMLElement)) return false;
      return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
    }

    const onDown = async (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (isEditableTarget(e.target)) return;

      if (e.key === ' ') {
        e.preventDefault();
        await toggleRecording();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        useStudioStore.getState().toggleMode();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        if (useStudioStore.getState().transport.kind === 'recording') {
          cancelRecording();
        }
        return;
      }
      if (e.key.toLowerCase() === 'l') {
        useStudioStore.getState().toggleLibrary();
        return;
      }

      if (isReservedKey(e.key)) return;

      instrumentKeyDown(e.key);
    };

    const onUp = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      instrumentKeyUp(e.key);
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [toggleRecording, instrumentKeyDown, instrumentKeyUp]);

  return { heldKeysRef, toggleRecording, instrumentKeyDown, instrumentKeyUp };
}
