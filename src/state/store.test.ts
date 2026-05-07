import { describe, it, expect, beforeEach } from 'vitest';
import { useStudioStore } from './store';

beforeEach(() => {
  useStudioStore.setState({
    mode: 'piano',
    voice: 'pad',
    transport: { kind: 'idle' },
    recordings: [],
    libraryOpen: true,
    activePlayback: null,
  });
});

describe('useStudioStore', () => {
  it('toggles mode between piano and drums', () => {
    useStudioStore.getState().toggleMode();
    expect(useStudioStore.getState().mode).toBe('drums');
    useStudioStore.getState().toggleMode();
    expect(useStudioStore.getState().mode).toBe('piano');
  });

  it('sets the piano voice', () => {
    useStudioStore.getState().setVoice('fmBass');
    expect(useStudioStore.getState().voice).toBe('fmBass');
  });

  it('toggles library open state', () => {
    useStudioStore.getState().toggleLibrary();
    expect(useStudioStore.getState().libraryOpen).toBe(false);
  });

  it('updates recordings list', () => {
    const rec = { id: 'a', name: 'X', createdAt: 1, durationMs: 1, events: [] };
    useStudioStore.getState().setRecordings([rec]);
    expect(useStudioStore.getState().recordings).toHaveLength(1);
  });
});
