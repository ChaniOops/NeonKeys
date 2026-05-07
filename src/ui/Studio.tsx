import { useEffect, useRef, useState } from 'react';
import { useStudioStore } from '../state/store';
import { recordingsRepo } from '../storage/recordingsRepo';
import { useKeyboardInput } from '../input/useKeyboardInput';
import { playRecording } from '../recording/playback';
import { TransportBar } from './TransportBar';
import { PianoKeyboard } from './PianoKeyboard';
import { DrumPads } from './DrumPads';
import { LibrarySidebar } from './LibrarySidebar';
import { NamingModal } from './NamingModal';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { BackgroundFX } from './BackgroundFX';
import { ParticleCanvas, type ParticleCanvasHandle } from './ParticleCanvas';
import './Studio.css';

export function Studio() {
  const mode = useStudioStore((s) => s.mode);
  const setRecordings = useStudioStore((s) => s.setRecordings);
  const setActivePlayback = useStudioStore((s) => s.setActivePlayback);

  const [litKeys, setLitKeys] = useState<Set<string>>(new Set());
  const [namingResolver, setNamingResolver] = useState<((value: string | null) => void) | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const particlesRef = useRef<ParticleCanvasHandle>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    recordingsRepo.list().then(setRecordings);
  }, [setRecordings]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(max-width: 767px)');
    if (!mq?.matches) return;
    useStudioStore.getState().setLibraryOpen(false);
  }, []);

  const { toggleRecording, instrumentKeyDown, instrumentKeyUp } = useKeyboardInput({
    onKeyVisualOn: (key) => {
      setLitKeys((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });
      const el = document.querySelector(`[data-key="${key}"]`) as HTMLElement | null;
      if (el && particlesRef.current) {
        const r = el.getBoundingClientRect();
        particlesRef.current.burst(r.left + r.width / 2, r.top + r.height / 2, '#00f0ff');
      }
    },
    onKeyVisualOff: (key) => {
      setLitKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    },
    onPromptName: () => new Promise<string | null>((resolve) => setNamingResolver(() => resolve)),
    onEmptyRecording: () => showToast('Nothing to save.'),
    onError: (msg) => showToast(msg),
  });

  const handlePlay = async (id: string) => {
    const rec = await recordingsRepo.get(id);
    if (!rec) return;
    useStudioStore.getState().activePlayback?.stop();
    const handle = playRecording(rec, () => setActivePlayback(null));
    setActivePlayback({ id, stop: handle.stop });
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const active = useStudioStore.getState().activePlayback;
    if (active && active.id === pendingDelete.id) {
      active.stop();
      setActivePlayback(null);
    }
    await recordingsRepo.remove(pendingDelete.id);
    setRecordings(await recordingsRepo.list());
    setPendingDelete(null);
  };

  const handleRequestDelete = async (id: string) => {
    const rec = await recordingsRepo.get(id);
    if (rec) setPendingDelete({ id, name: rec.name });
  };

  return (
    <div className="studio">
      <BackgroundFX />
      <ParticleCanvas ref={particlesRef} />

      <TransportBar onRecordToggle={toggleRecording} />

      <div className="studio__main">
        <div className="studio__instrument">
          {mode === 'piano'
            ? (
              <PianoKeyboard
                litKeys={litKeys}
                onInstrumentDown={instrumentKeyDown}
                onInstrumentUp={instrumentKeyUp}
              />
            )
            : (
              <DrumPads
                litKeys={litKeys}
                onInstrumentDown={instrumentKeyDown}
                onInstrumentUp={instrumentKeyUp}
              />
            )
          }
        </div>
        <LibrarySidebar onPlay={handlePlay} onRequestDelete={handleRequestDelete} />
      </div>

      {namingResolver && (
        <NamingModal
          onSave={(name) => { namingResolver(name); setNamingResolver(null); }}
          onCancel={() => { namingResolver(null); setNamingResolver(null); }}
        />
      )}

      {pendingDelete && (
        <ConfirmDeleteModal
          recordingName={pendingDelete.name}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {toast && <div className="studio__toast">{toast}</div>}
    </div>
  );
}
