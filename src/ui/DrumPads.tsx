import type { PointerEvent } from 'react';
import './DrumPads.css';
import type { DrumName } from '../recording/types';

type PadDef = { key: string; drum: DrumName; label: string; color: string };

const PADS: PadDef[] = [
  // Top row
  { key: 'q', drum: 'crash', label: 'Crash', color: 'var(--neon-yellow)' },
  { key: 'w', drum: 'ride', label: 'Ride', color: 'var(--neon-yellow)' },
  { key: 'e', drum: 'rim', label: 'Rim', color: 'var(--neon-lime)' },
  { key: 'r', drum: 'cowbell', label: 'Cowbell', color: 'var(--neon-lime)' },
  // Home row
  { key: 'a', drum: 'kick', label: 'Kick', color: 'var(--neon-cyan)' },
  { key: 's', drum: 'snare', label: 'Snare', color: 'var(--neon-cyan)' },
  { key: 'd', drum: 'closedHat', label: 'C.Hat', color: 'var(--neon-magenta)' },
  { key: 'f', drum: 'openHat', label: 'O.Hat', color: 'var(--neon-magenta)' },
  { key: 'g', drum: 'tomLo', label: 'Tom Lo', color: 'var(--neon-cyan)' },
  { key: 'h', drum: 'tomMid', label: 'Tom Mid', color: 'var(--neon-cyan)' },
  { key: 'j', drum: 'tomHi', label: 'Tom Hi', color: 'var(--neon-cyan)' },
  { key: 'k', drum: 'clap', label: 'Clap', color: 'var(--neon-magenta)' },
];

type Props = {
  litKeys: Set<string>;
  onInstrumentDown: (key: string) => void;
  onInstrumentUp: (key: string) => void;
};

export function DrumPads({ litKeys, onInstrumentDown, onInstrumentUp }: Props) {
  const bindPadPointer = (padKey: string) => ({
    type: 'button' as const,
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      onInstrumentDown(padKey);
    },
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
      onInstrumentUp(padKey);
    },
    onPointerCancel: () => onInstrumentUp(padKey),
  });

  return (
    <div className="drums" role="application" aria-label="Drum pads">
      {PADS.map((pad) => {
        const lit = litKeys.has(pad.key);
        return (
          <button
            key={pad.key}
            {...bindPadPointer(pad.key)}
            data-key={pad.key}
            className={`pad ${lit ? 'pad--lit' : ''}`}
            style={{
              borderColor: pad.color,
              boxShadow: lit ? `0 0 20px ${pad.color}, 0 0 40px ${pad.color}` : 'none',
              background: lit ? pad.color : `color-mix(in srgb, ${pad.color} 15%, transparent)`,
              color: lit ? 'var(--bg-deep)' : pad.color,
            }}
            aria-label={`${pad.label} (${pad.key.toUpperCase()})`}
          >
            <span className="pad__label">{pad.label}</span>
            <span className="pad__key">{pad.key.toUpperCase()}</span>
          </button>
        );
      })}
    </div>
  );
}
