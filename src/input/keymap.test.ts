import { describe, it, expect } from 'vitest';
import { keyToNote, isReservedKey, RESERVED_KEYS } from './keymap';

describe('keyToNote — piano mode', () => {
  it('maps lower-octave white keys', () => {
    expect(keyToNote('z', 'piano')).toEqual({ kind: 'piano', note: 'C3' });
    expect(keyToNote('m', 'piano')).toEqual({ kind: 'piano', note: 'B3' });
  });

  it('maps lower-octave sharps', () => {
    expect(keyToNote('s', 'piano')).toEqual({ kind: 'piano', note: 'C#3' });
    expect(keyToNote('j', 'piano')).toEqual({ kind: 'piano', note: 'A#3' });
  });

  it('maps upper-octave white keys', () => {
    expect(keyToNote('q', 'piano')).toEqual({ kind: 'piano', note: 'C4' });
    expect(keyToNote('u', 'piano')).toEqual({ kind: 'piano', note: 'B4' });
  });

  it('maps upper-octave sharps', () => {
    expect(keyToNote('2', 'piano')).toEqual({ kind: 'piano', note: 'C#4' });
    expect(keyToNote('7', 'piano')).toEqual({ kind: 'piano', note: 'A#4' });
  });

  it('returns null for unmapped piano keys', () => {
    expect(keyToNote('p', 'piano')).toBeNull();
    expect(keyToNote('1', 'piano')).toBeNull();
  });
});

describe('keyToNote — drums mode', () => {
  it('maps home-row drums', () => {
    expect(keyToNote('a', 'drums')).toEqual({ kind: 'drums', drum: 'kick' });
    expect(keyToNote('s', 'drums')).toEqual({ kind: 'drums', drum: 'snare' });
    expect(keyToNote('d', 'drums')).toEqual({ kind: 'drums', drum: 'closedHat' });
    expect(keyToNote('f', 'drums')).toEqual({ kind: 'drums', drum: 'openHat' });
    expect(keyToNote('k', 'drums')).toEqual({ kind: 'drums', drum: 'clap' });
  });

  it('maps top-row drums', () => {
    expect(keyToNote('q', 'drums')).toEqual({ kind: 'drums', drum: 'crash' });
    expect(keyToNote('r', 'drums')).toEqual({ kind: 'drums', drum: 'cowbell' });
  });

  it('returns null for unmapped drum keys', () => {
    expect(keyToNote('t', 'drums')).toBeNull();
    expect(keyToNote('z', 'drums')).toBeNull();
  });
});

describe('reserved keys', () => {
  it('exposes the full reserved set', () => {
    expect(RESERVED_KEYS).toEqual(new Set([' ', 'Tab', 'Escape', 'l']));
  });

  it('detects reserved keys case-insensitively for L', () => {
    expect(isReservedKey('L')).toBe(true);
    expect(isReservedKey('l')).toBe(true);
    expect(isReservedKey(' ')).toBe(true);
    expect(isReservedKey('a')).toBe(false);
  });
});
