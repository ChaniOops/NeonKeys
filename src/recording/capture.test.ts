import { describe, it, expect } from 'vitest';
import {
  createCaptureState,
  appendEvent,
  finalizeRecording,
  type CaptureState,
} from './capture';
import type { RecordingEvent } from './types';

const noteOn = (t: number, note: string): RecordingEvent => ({
  t, kind: 'noteOn', instrument: 'piano', voice: 'pad', note, velocity: 1,
});
const noteOff = (t: number, note: string): RecordingEvent => ({
  t, kind: 'noteOff', instrument: 'piano', note,
});
const drumHit = (t: number, drum: 'kick' | 'snare'): RecordingEvent => ({
  t, kind: 'drumHit', instrument: 'drums', drum, velocity: 1,
});

describe('createCaptureState', () => {
  it('initializes with empty events and given t0', () => {
    const s = createCaptureState(1000);
    expect(s.t0Ms).toBe(1000);
    expect(s.events).toEqual([]);
    expect(s.heldNotes.size).toBe(0);
  });
});

describe('appendEvent', () => {
  it('records noteOn and tracks held note', () => {
    let s: CaptureState = createCaptureState(0);
    s = appendEvent(s, noteOn(100, 'C4'));
    expect(s.events).toHaveLength(1);
    expect(s.heldNotes.has('C4')).toBe(true);
  });

  it('clears held note on noteOff', () => {
    let s: CaptureState = createCaptureState(0);
    s = appendEvent(s, noteOn(100, 'C4'));
    s = appendEvent(s, noteOff(200, 'C4'));
    expect(s.heldNotes.has('C4')).toBe(false);
    expect(s.events).toHaveLength(2);
  });

  it('records drum hits without affecting held notes', () => {
    let s: CaptureState = createCaptureState(0);
    s = appendEvent(s, drumHit(50, 'kick'));
    expect(s.events).toHaveLength(1);
    expect(s.heldNotes.size).toBe(0);
  });
});

describe('finalizeRecording', () => {
  it('returns null for empty events', () => {
    const s = createCaptureState(0);
    expect(finalizeRecording(s, 1000, 'My', 'id-1', 1)).toBeNull();
  });

  it('builds a Recording with given metadata', () => {
    let s = createCaptureState(0);
    s = appendEvent(s, noteOn(100, 'C4'));
    s = appendEvent(s, noteOff(200, 'C4'));
    const r = finalizeRecording(s, 500, 'My Song', 'rec-1', 1700000000000);
    expect(r).not.toBeNull();
    expect(r!.id).toBe('rec-1');
    expect(r!.name).toBe('My Song');
    expect(r!.createdAt).toBe(1700000000000);
    expect(r!.durationMs).toBe(500);
    expect(r!.events).toHaveLength(2);
  });

  it('emits synthetic noteOff for hanging notes at endMs', () => {
    let s = createCaptureState(0);
    s = appendEvent(s, noteOn(100, 'C4'));
    // Note never released — finalize should add a noteOff at endMs.
    const r = finalizeRecording(s, 800, 'Hanging', 'id', 0);
    expect(r!.events).toHaveLength(2);
    const last = r!.events[1];
    expect(last.kind).toBe('noteOff');
    expect(last.t).toBe(800);
    if (last.kind === 'noteOff') expect(last.note).toBe('C4');
  });
});
