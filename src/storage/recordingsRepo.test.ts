import { describe, it, expect, beforeEach } from 'vitest';
import { recordingsRepo } from './recordingsRepo';
import type { Recording } from '../recording/types';

function makeRecording(over: Partial<Recording> = {}): Recording {
  return {
    id: over.id ?? crypto.randomUUID(),
    name: over.name ?? 'Untitled',
    createdAt: over.createdAt ?? Date.now(),
    durationMs: over.durationMs ?? 0,
    events: over.events ?? [],
  };
}

beforeEach(async () => {
  // Wipe between tests — fake-indexeddb persists across tests in a run.
  const all = await recordingsRepo.list();
  for (const r of all) await recordingsRepo.remove(r.id);
});

describe('recordingsRepo', () => {
  it('saves and retrieves a recording', async () => {
    const r = makeRecording({ id: 'a', name: 'One' });
    await recordingsRepo.save(r);
    const got = await recordingsRepo.get('a');
    expect(got?.name).toBe('One');
  });

  it('lists recordings sorted by createdAt desc', async () => {
    await recordingsRepo.save(makeRecording({ id: 'old', createdAt: 1 }));
    await recordingsRepo.save(makeRecording({ id: 'new', createdAt: 2 }));
    const list = await recordingsRepo.list();
    expect(list.map(r => r.id)).toEqual(['new', 'old']);
  });

  it('renames a recording', async () => {
    await recordingsRepo.save(makeRecording({ id: 'a', name: 'Old' }));
    await recordingsRepo.rename('a', 'New');
    const got = await recordingsRepo.get('a');
    expect(got?.name).toBe('New');
  });

  it('removes a recording', async () => {
    await recordingsRepo.save(makeRecording({ id: 'a' }));
    await recordingsRepo.remove('a');
    expect(await recordingsRepo.get('a')).toBeUndefined();
  });

  it('returns undefined for missing id', async () => {
    expect(await recordingsRepo.get('does-not-exist')).toBeUndefined();
  });
});
