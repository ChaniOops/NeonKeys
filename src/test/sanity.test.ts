import { describe, it, expect } from 'vitest';

describe('sanity', () => {
  it('runs Vitest correctly', () => {
    expect(1 + 1).toBe(2);
  });

  it('has fake-indexeddb available', () => {
    expect(typeof indexedDB).toBe('object');
    expect(indexedDB).toBeDefined();
  });
});
