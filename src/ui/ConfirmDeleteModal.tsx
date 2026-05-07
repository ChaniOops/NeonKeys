import './Modal.css';

type Props = {
  recordingName: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDeleteModal({ recordingName, onConfirm, onCancel }: Props) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h2>Delete recording?</h2>
        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', margin: '0 0 16px' }}>
          "{recordingName}" will be removed. This can't be undone.
        </p>
        <div className="modal__actions">
          <button className="modal__btn modal__btn--ghost" onClick={onCancel}>Cancel</button>
          <button className="modal__btn modal__btn--danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}
