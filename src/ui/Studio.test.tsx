import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Studio } from './Studio';
import { recordingsRepo } from '../storage/recordingsRepo';
import { useStudioStore } from '../state/store';

vi.mock('../audio/engine', () => ({
  startAudio: vi.fn().mockResolvedValue(undefined),
  setPianoVoice: vi.fn(),
  getPianoVoice: vi.fn(() => 'pad'),
  pianoNoteOn: vi.fn(),
  pianoNoteOff: vi.fn(),
  drumHit: vi.fn(),
  isStarted: vi.fn(() => true),
}));

vi.mock('../recording/playback', () => ({
  playRecording: vi.fn(() => ({ stop: vi.fn(), durationMs: 0 })),
}));

beforeEach(async () => {
  // Reset state and DB between tests.
  useStudioStore.setState({
    mode: 'piano', voice: 'pad', transport: { kind: 'idle' },
    recordings: [], libraryOpen: true, activePlayback: null,
  });
  const all = await recordingsRepo.list();
  for (const r of all) await recordingsRepo.remove(r.id);
});

describe('Studio CRUD flows', () => {
  it('records, names, and lists a new recording', async () => {
    const user = userEvent.setup();
    render(<Studio />);

    // Start recording
    fireEvent.keyDown(window, { key: ' ' });
    // Press a piano key while recording
    fireEvent.keyDown(window, { key: 'q' });
    fireEvent.keyUp(window, { key: 'q' });
    // Stop recording
    fireEvent.keyDown(window, { key: ' ' });

    const input = await screen.findByPlaceholderText('e.g. Loop 1');
    await user.type(input, 'MyTake');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(screen.getByText('MyTake')).toBeInTheDocument();
    });
  });

  it('renames a recording inline', async () => {
    const user = userEvent.setup();
    await recordingsRepo.save({
      id: 'r1', name: 'Old', createdAt: 1, durationMs: 0,
      events: [{ t: 0, kind: 'noteOn', instrument: 'piano', voice: 'pad', note: 'C4', velocity: 1 }],
    });
    useStudioStore.getState().setRecordings(await recordingsRepo.list());

    render(<Studio />);
    await user.click(screen.getByLabelText('Rename recording'));
    const input = screen.getByDisplayValue('Old');
    await user.clear(input);
    await user.type(input, 'New{Enter}');

    await waitFor(() => {
      expect(screen.getByText('New')).toBeInTheDocument();
    });
  });

  it('deletes a recording after confirmation', async () => {
    const user = userEvent.setup();
    await recordingsRepo.save({
      id: 'r1', name: 'Doomed', createdAt: 1, durationMs: 0,
      events: [{ t: 0, kind: 'drumHit', instrument: 'drums', drum: 'kick', velocity: 1 }],
    });
    useStudioStore.getState().setRecordings(await recordingsRepo.list());

    render(<Studio />);
    await user.click(screen.getByLabelText('Delete recording'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(screen.queryByText('Doomed')).not.toBeInTheDocument();
    });
  });
});
