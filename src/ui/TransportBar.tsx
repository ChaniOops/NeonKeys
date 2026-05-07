import { useEffect, useState } from 'react';
import * as Tone from 'tone';
import { useStudioStore } from '../state/store';
import { setPianoVoice } from '../audio/engine';
import type { PianoVoice } from '../recording/types';
import './TransportBar.css';

const VOICES: { id: PianoVoice; label: string }[] = [
  { id: 'pad', label: 'Pad' },
  { id: 'fmBass', label: 'FM Bass' },
  { id: 'squareLead', label: 'Square Lead' },
  { id: 'pluck', label: 'Pluck' },
];

type Props = { onRecordToggle: () => void };

export function TransportBar({ onRecordToggle }: Props) {
  const mode = useStudioStore((s) => s.mode);
  const voice = useStudioStore((s) => s.voice);
  const transport = useStudioStore((s) => s.transport);
  const libraryOpen = useStudioStore((s) => s.libraryOpen);
  const toggleMode = useStudioStore((s) => s.toggleMode);
  const toggleLibrary = useStudioStore((s) => s.toggleLibrary);
  const setVoiceState = useStudioStore((s) => s.setVoice);

  const recording = transport.kind === 'recording';
  const elapsed = useElapsedMs(recording, recording ? transport.startedAtMs : 0);

  return (
    <div className="transport-bar" role="toolbar" aria-label="Transport">
      <button
        type="button"
        className={`mode-toggle mode-toggle--${mode}`}
        onClick={toggleMode}
        aria-label={`Switch to ${mode === 'piano' ? 'drums' : 'piano'}`}
      >
        {mode.toUpperCase()}
      </button>

      {mode === 'piano' && (
        <select
          className="voice-select"
          value={voice}
          onChange={(e) => {
            const v = e.target.value as PianoVoice;
            setVoiceState(v);
            setPianoVoice(v);
          }}
        >
          {VOICES.map((v) => (
            <option key={v.id} value={v.id}>{v.label}</option>
          ))}
        </select>
      )}

      <button
        type="button"
        className={`record-btn ${recording ? 'record-btn--active' : ''}`}
        onClick={onRecordToggle}
        aria-pressed={recording}
        aria-label={recording ? 'Stop recording' : 'Start recording'}
      >
        <span className="record-btn__dot" />
        {recording ? 'STOP' : 'REC'}
      </button>

      <button
        type="button"
        className="transport-bar__library"
        onClick={toggleLibrary}
        aria-pressed={libraryOpen}
        aria-label={libraryOpen ? 'Hide recording library' : 'Show recording library'}
      >
        LIB
      </button>

      <span className="elapsed" aria-live="polite">
        {formatMs(elapsed)}
      </span>

      {recording && (
        <div className="recording-progress" aria-hidden="true" />
      )}
    </div>
  );
}

function useElapsedMs(active: boolean, startedAtMs: number) {
  const [now, setNow] = useState(startedAtMs);
  useEffect(() => {
    if (!active) { setNow(startedAtMs); return; }
    const interval = setInterval(() => setNow(Tone.now() * 1000), 100);
    return () => clearInterval(interval);
  }, [active, startedAtMs]);
  return active ? Math.max(0, now - startedAtMs) : 0;
}

function formatMs(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60).toString().padStart(2, '0');
  const s = (total % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
