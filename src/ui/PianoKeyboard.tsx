import type { PointerEvent } from 'react';
import './PianoKeyboard.css';

type KeyDef = { key: string; note: string; black?: boolean };

const KEYS: KeyDef[] = [
  // Lower octave
  { key: 'z', note: 'C3' }, { key: 's', note: 'C#3', black: true },
  { key: 'x', note: 'D3' }, { key: 'd', note: 'D#3', black: true },
  { key: 'c', note: 'E3' },
  { key: 'v', note: 'F3' }, { key: 'g', note: 'F#3', black: true },
  { key: 'b', note: 'G3' }, { key: 'h', note: 'G#3', black: true },
  { key: 'n', note: 'A3' }, { key: 'j', note: 'A#3', black: true },
  { key: 'm', note: 'B3' },
  // Upper octave
  { key: 'q', note: 'C4' }, { key: '2', note: 'C#4', black: true },
  { key: 'w', note: 'D4' }, { key: '3', note: 'D#4', black: true },
  { key: 'e', note: 'E4' },
  { key: 'r', note: 'F4' }, { key: '5', note: 'F#4', black: true },
  { key: 't', note: 'G4' }, { key: '6', note: 'G#4', black: true },
  { key: 'y', note: 'A4' }, { key: '7', note: 'A#4', black: true },
  { key: 'u', note: 'B4' },
];

type Props = {
  litKeys: Set<string>;
  onInstrumentDown: (key: string) => void;
  onInstrumentUp: (key: string) => void;
};

export function PianoKeyboard({ litKeys, onInstrumentDown, onInstrumentUp }: Props) {
  const whites = KEYS.filter((k) => !k.black);

  const bindPointer = (k: string) => ({
    type: 'button' as const,
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      onInstrumentDown(k);
    },
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
      onInstrumentUp(k);
    },
    onPointerCancel: () => onInstrumentUp(k),
  });

  return (
    <div className="piano-scroll">
      <div className="piano" role="application" aria-label="Piano keyboard">
        <div className="piano__whites">
          {whites.map((k) => (
            <button
              key={k.key}
              {...bindPointer(k.key)}
              data-key={k.key}
              className={`piano-key piano-key--white ${litKeys.has(k.key) ? 'piano-key--lit' : ''}`}
              aria-label={`${k.note} key ${k.key.toUpperCase()}`}
            >
              <span className="piano-key__note">{k.note}</span>
              <span className="piano-key__char">{k.key.toUpperCase()}</span>
            </button>
          ))}
        </div>
        <div className="piano__blacks">
          {KEYS.map((k) => (
            k.black ? (
              <button
                key={k.key}
                {...bindPointer(k.key)}
                data-key={k.key}
                className={`piano-key piano-key--black ${litKeys.has(k.key) ? 'piano-key--lit' : ''}`}
                aria-label={`${k.note} sharp ${k.key.toUpperCase()}`}
              >
                <span className="piano-key__char">{k.key.toUpperCase()}</span>
              </button>
            ) : (
              <div key={'spacer-' + k.key} className="piano-key__spacer" />
            )
          ))}
        </div>
      </div>
    </div>
  );
}
