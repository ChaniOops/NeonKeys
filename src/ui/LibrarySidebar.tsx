import { useStudioStore } from '../state/store';
import { recordingsRepo } from '../storage/recordingsRepo';
import { RecordingRow } from './RecordingRow';
import './LibrarySidebar.css';

type Props = {
  onPlay: (id: string) => void;
  onRequestDelete: (id: string) => void;
};

export function LibrarySidebar({ onPlay, onRequestDelete }: Props) {
  const recordings = useStudioStore((s) => s.recordings);
  const open = useStudioStore((s) => s.libraryOpen);
  const toggleLibrary = useStudioStore((s) => s.toggleLibrary);
  const setRecordings = useStudioStore((s) => s.setRecordings);

  if (!open) {
    return (
      <button type="button" className="library-sidebar__collapsed" onClick={toggleLibrary} aria-label="Open library">
        <span className="library-sidebar__collapsed--narrow" aria-hidden="true">◀</span>
        <span className="library-sidebar__collapsed--wide">LIBRARY</span>
      </button>
    );
  }

  const handleRename = async (id: string, newName: string) => {
    await recordingsRepo.rename(id, newName);
    setRecordings(await recordingsRepo.list());
  };

  return (
    <aside className="library-sidebar" aria-label="Library">
      <header className="library-sidebar__header">
        <h2>LIBRARY</h2>
        <button type="button" onClick={toggleLibrary} aria-label="Close library">▶</button>
      </header>
      {recordings.length === 0 ? (
        <p className="library-sidebar__empty">
          No recordings yet. Tap <strong>REC</strong> or press <kbd>Space</kbd> to record.
        </p>
      ) : (
        <ul className="library-sidebar__list">
          {recordings.map((r) => (
            <li key={r.id}>
              <RecordingRow
                recording={r}
                onPlay={onPlay}
                onRename={handleRename}
                onDelete={onRequestDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
