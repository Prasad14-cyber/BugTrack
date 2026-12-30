import React from 'react';
import { Eye, Pencil, Trash2, Folder, User, Loader2, Inbox, Plus } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './StatusBadge';

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export default function BugTable({
  bugs,
  loading,
  updatingIds,
  hasActiveFilters,
  onView,
  onEdit,
  onDelete,
  onQuickStatusChange,
  onQuickPriorityChange,
  onNewBug,
  onClearFilters,
}) {
  if (loading) {
    return (
      <div className="state-box">
        <Loader2 size={32} className="spin state-icon-blue" />
        <p className="state-title">Loading bugs...</p>
        <p className="state-desc">Fetching latest records from MongoDB.</p>
      </div>
    );
  }

  if (bugs.length === 0) {
    return (
      <div className="state-box">
        <div className="empty-icon-wrap">
          <Inbox size={32} />
        </div>
        <p className="state-title">
          {hasActiveFilters ? 'No matching bugs found' : 'No bugs reported yet'}
        </p>
        <p className="state-desc">
          {hasActiveFilters
            ? 'Try adjusting your search text or clearing the active filters.'
            : 'Keep your project running smoothly by logging your first bug report.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onNewBug}>
            <Plus size={16} />
            Report First Bug
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="bug-table">
        <thead>
          <tr>
            <th>Bug ID</th>
            <th>Title &amp; Project</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Assigned To</th>
            <th>Created</th>
            <th className="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {bugs.map((bug) => {
            const isUpdating = updatingIds.has(bug._id);

            return (
              <tr key={bug._id} className={isUpdating ? 'row-updating' : ''}>
                <td>
                  <button
                    type="button"
                    className="bug-id-link"
                    onClick={() => onView(bug)}
                    title="View bug details"
                  >
                    {bug.bugId}
                  </button>
                </td>
                <td>
                  <div className="bug-title-cell">
                    <button
                      type="button"
                      className="bug-title-btn"
                      onClick={() => onView(bug)}
                    >
                      {bug.title}
                    </button>
                    <span className="bug-project">
                      <Folder size={13} />
                      {bug.projectName}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="inline-badge-select">
                    <PriorityBadge priority={bug.priority} />
                    <select
                      className="invisible-select"
                      value={bug.priority}
                      disabled={isUpdating}
                      onChange={(e) => onQuickPriorityChange(bug._id, e.target.value)}
                      aria-label={`Change priority for ${bug.bugId}`}
                      title="Click to update priority"
                    >
                      {PRIORITY_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td>
                  <div className="inline-badge-select">
                    <StatusBadge status={bug.status} />
                    <select
                      className="invisible-select"
                      value={bug.status}
                      disabled={isUpdating}
                      onChange={(e) => onQuickStatusChange(bug._id, e.target.value)}
                      aria-label={`Change status for ${bug.bugId}`}
                      title="Click to update status"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td>
                  <span className="developer-cell">
                    <User size={14} />
                    {bug.assignedDeveloper}
                  </span>
                </td>
                <td className="date-cell">{formatDate(bug.createdAt)}</td>
                <td>
                  <div className="action-btns">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onView(bug)}
                      title="View details"
                      aria-label={`View ${bug.bugId}`}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(bug)}
                      title="Edit bug"
                      aria-label={`Edit ${bug.bugId}`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => onDelete(bug)}
                      title="Delete bug"
                      aria-label={`Delete ${bug.bugId}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
