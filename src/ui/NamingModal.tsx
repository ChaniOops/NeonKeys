import { useState } from 'react';
import './Modal.css';

type Props = {
  defaultName?: string;
  onSave: (name: string) => void;
  onCancel: () => void;
};

export function NamingModal({ defaultName = '', onSave, onCancel }: Props) {
  const [name, setName] = useState(defaultName);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="name-title">
      <div className="modal">
        <h2 id="name-title">Name your recording</h2>
        <input
          autoFocus
          className="modal__input"
          value={name}
          placeholder="e.g. Loop 1"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && name.trim()) onSave(name.trim());
            if (e.key === 'Escape') onCancel();
          }}
        />
        <div className="modal__actions">
          <button className="modal__btn modal__btn--ghost" onClick={onCancel}>Cancel</button>
          <button
            className="modal__btn modal__btn--primary"
            disabled={!name.trim()}
            onClick={() => onSave(name.trim())}
          >Save</button>
        </div>
      </div>
    </div>
  );
}
