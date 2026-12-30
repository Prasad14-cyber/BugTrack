import React from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function DeleteConfirmModal({ bug, deleting, onCancel, onConfirm }) {
  if (!bug) return null;

  return (
    <div className="modal-overlay" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="modal-content modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="delete-header">
            <span className="delete-icon-wrap">
              <AlertTriangle size={20} />
            </span>
            <h2>Delete Bug</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            aria-label="Cancel deletion"
            disabled={deleting}
          >
            <X size={20} />
          </button>
        </div>

        <div className="delete-body">
          <p>
            Are you sure you want to permanently delete{' '}
            <strong>{bug.bugId}</strong> — &ldquo;{bug.title}&rdquo;?
          </p>
          <p className="delete-warning">This action cannot be undone.</p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting && <Loader2 size={16} className="spin" />}
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
}
