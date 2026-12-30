import React from 'react';
import { X, Calendar, Folder, User, Pencil, Trash2, Clock } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './StatusBadge';

const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function BugDetailModal({ bug, onClose, onEdit, onDelete }) {
  if (!bug) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="detail-header-meta">
            <span className="detail-bug-id">{bug.bugId}</span>
            <PriorityBadge priority={bug.priority} />
            <StatusBadge status={bug.status} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close detail view"
          >
            <X size={20} />
          </button>
        </div>

        <div className="detail-body">
          <h2 className="detail-title">{bug.title}</h2>

          <div className="detail-description-box">
            <p className="detail-section-label">DESCRIPTION</p>
            <p className="detail-description">{bug.description}</p>
          </div>

          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <Folder size={16} className="detail-meta-icon" />
              <div>
                <span className="detail-meta-label">Project</span>
                <span className="detail-meta-value">{bug.projectName}</span>
              </div>
            </div>

            <div className="detail-meta-item">
              <User size={16} className="detail-meta-icon" />
              <div>
                <span className="detail-meta-label">Assigned Developer</span>
                <span className="detail-meta-value">{bug.assignedDeveloper}</span>
              </div>
            </div>

            <div className="detail-meta-item">
              <Calendar size={16} className="detail-meta-icon" />
              <div>
                <span className="detail-meta-label">Created Date</span>
                <span className="detail-meta-value">{formatDateTime(bug.createdAt)}</span>
              </div>
            </div>

            <div className="detail-meta-item">
              <Clock size={16} className="detail-meta-icon" />
              <div>
                <span className="detail-meta-label">Last Updated</span>
                <span className="detail-meta-value">{formatDateTime(bug.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer modal-footer-between">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => {
              onClose();
              onDelete(bug);
            }}
          >
            <Trash2 size={16} />
            Delete Bug
          </button>

          <div className="modal-footer-right">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(bug);
              }}
            >
              <Pencil size={16} />
              Edit Bug
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
