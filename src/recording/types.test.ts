import { describe, it, expect } from 'vitest';
import { isRecording, type Recording } from './types';

describe('isRecording', () => {
  it('returns true for a valid recording', () => {
    const valid: Recording = {
      id: 'abc',
      name: 'Test',
      createdAt: 1700000000000,
      durationMs: 1500,
      events: [
        { t: 0, kind: 'noteOn', instrument: 'piano', voice: 'pad', note: 'C4', velocity: 1 },
        { t: 500, kind: 'noteOff', instrument: 'piano', note: 'C4' },
        { t: 700, kind: 'drumHit', instrument: 'drums', drum: 'kick', velocity: 1 },
      ],
    };
    expect(isRecording(valid)).toBe(true);
  });

  it('returns false for missing fields', () => {
    expect(isRecording({ id: 'abc' })).toBe(false);
    expect(isRecording(null)).toBe(false);
    expect(isRecording('not an object')).toBe(false);
  });

  it('returns false for malformed events', () => {
    const invalid = {
      id: 'abc',
      name: 'Test',
      createdAt: 1,
      durationMs: 1,
      events: [{ kind: 'wrongShape' }],
    };
    expect(isRecording(invalid)).toBe(false);
  });

  it('returns false for noteOn missing payload', () => {
    const invalid = {
      id: 'abc',
      name: 'Test',
      createdAt: 1,
      durationMs: 1,
      events: [{ t: 0, kind: 'noteOn' }],
    };
    expect(isRecording(invalid)).toBe(false);
  });

  it('returns false for noteOn with invalid voice enum', () => {
    const invalid = {
      id: 'abc',
      name: 'Test',
      createdAt: 1,
      durationMs: 1,
      events: [
        { t: 0, kind: 'noteOn', instrument: 'piano', voice: 'wrongVoice', note: 'C4', velocity: 1 },
      ],
    };
    expect(isRecording(invalid)).toBe(false);
  });

  it('returns false for drumHit with invalid drum enum', () => {
    const invalid = {
      id: 'abc',
      name: 'Test',
      createdAt: 1,
      durationMs: 1,
      events: [
        { t: 0, kind: 'drumHit', instrument: 'drums', drum: 'wrongDrum', velocity: 1 },
      ],
    };
    expect(isRecording(invalid)).toBe(false);
  });
});
