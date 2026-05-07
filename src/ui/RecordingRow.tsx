import { useState } from 'react';
import type { Recording } from '../recording/types';

type Props = {
  recording: Recording;
  onPlay: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
};

export function RecordingRow({ recording, onPlay, onRename, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(recording.name);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed.length > 0 && trimmed !== recording.name) {
      onRename(recording.id, trimmed);
    } else {
      setDraft(recording.name);
    }
    setEditing(false);
  };

  return (
    <div className="recording-row">
      <button className="recording-row__play" onClick={() => onPlay(recording.id)} aria-label={`Play ${recording.name}`}>
        ▶
      </button>
      {editing ? (
        <input
          autoFocus
          className="recording-row__input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') { setDraft(recording.name); setEditing(false); }
          }}
        />
      ) : (
        <span className="recording-row__name" onDoubleClick={() => setEditing(true)}>
          {recording.name}
        </span>
      )}
      <span className="recording-row__time">{formatDuration(recording.durationMs)}</span>
      <button className="recording-row__edit" aria-label="Rename recording" onClick={() => setEditing(true)}>✏</button>
      <button className="recording-row__delete" aria-label="Delete recording" onClick={() => onDelete(recording.id)}>🗑</button>
    </div>
  );
}

function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60).toString().padStart(2, '0');
  const s = (total % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
