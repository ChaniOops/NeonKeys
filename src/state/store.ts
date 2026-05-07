import { create } from 'zustand';
import type { InstrumentMode, PianoVoice, Recording } from '../recording/types';

export type TransportState =
  | { kind: 'idle' }
  | { kind: 'recording'; startedAtMs: number }
  | { kind: 'playing'; recordingId: string };

type StudioState = {
  mode: InstrumentMode;
  voice: PianoVoice;
  transport: TransportState;
  recordings: Recording[];
  libraryOpen: boolean;
  activePlayback: { id: string; stop: () => void } | null;

  toggleMode: () => void;
  setMode: (mode: InstrumentMode) => void;
  setVoice: (voice: PianoVoice) => void;
  setTransport: (t: TransportState) => void;
  setRecordings: (recs: Recording[]) => void;
  toggleLibrary: () => void;
  setLibraryOpen: (open: boolean) => void;
  setActivePlayback: (p: { id: string; stop: () => void } | null) => void;
};

export const useStudioStore = create<StudioState>((set) => ({
  mode: 'piano',
  voice: 'pad',
  transport: { kind: 'idle' },
  recordings: [],
  libraryOpen: true,
  activePlayback: null,

  toggleMode: () => set((s) => ({ mode: s.mode === 'piano' ? 'drums' : 'piano' })),
  setMode: (mode) => set({ mode }),
  setVoice: (voice) => set({ voice }),
  setTransport: (transport) => set({ transport }),
  setRecordings: (recordings) => set({ recordings }),
  toggleLibrary: () => set((s) => ({ libraryOpen: !s.libraryOpen })),
  setLibraryOpen: (libraryOpen) => set({ libraryOpen }),
  setActivePlayback: (activePlayback) => set({ activePlayback }),
}));
