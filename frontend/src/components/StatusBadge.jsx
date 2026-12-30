import React from 'react';

const PRIORITY_CLASS_MAP = {
  Low: 'badge-priority-low',
  Medium: 'badge-priority-medium',
  High: 'badge-priority-high',
  Critical: 'badge-priority-critical',
};

const STATUS_CLASS_MAP = {
  Open: 'badge-status-open',
  'In Progress': 'badge-status-progress',
  Resolved: 'badge-status-resolved',
  Closed: 'badge-status-closed',
};

export function PriorityBadge({ priority }) {
  const className = PRIORITY_CLASS_MAP[priority] || 'badge-default';
  return (
    <span className={`badge ${className}`}>
      <span className="badge-dot" />
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  const className = STATUS_CLASS_MAP[status] || 'badge-default';
  return (
    <span className={`badge ${className}`}>
      <span className="badge-dot" />
      {status}
    </span>
  );
}
