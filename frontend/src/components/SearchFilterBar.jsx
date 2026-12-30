import React from 'react';
import { Search, X, Filter } from 'lucide-react';

const STATUS_OPTIONS = ['All', 'Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITY_OPTIONS = ['All', 'Low', 'Medium', 'High', 'Critical'];

export default function SearchFilterBar({
  search,
  statusFilter,
  priorityFilter,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onClearFilters,
  resultCount,
}) {
  const hasActiveFilters =
    search.trim() !== '' || statusFilter !== 'All' || priorityFilter !== 'All';

  return (
    <div className="filter-bar">
      <div className="search-input-wrap">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search bugs by title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search bugs by title"
        />
        {search && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="filter-controls">
        <div className="select-wrap">
          <Filter size={15} className="select-icon" />
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter by status"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All Statuses' : status}
              </option>
            ))}
          </select>
        </div>

        <select
          className="filter-select"
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value)}
          aria-label="Filter by priority"
        >
          {PRIORITY_OPTIONS.map((priority) => (
            <option key={priority} value={priority}>
              {priority === 'All' ? 'All Priorities' : priority}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn-clear-filters"
            onClick={onClearFilters}
          >
            <X size={14} />
            Reset
          </button>
        )}
      </div>

      <span className="filter-count">
        {resultCount} {resultCount === 1 ? 'bug' : 'bugs'}
      </span>
    </div>
  );
}
