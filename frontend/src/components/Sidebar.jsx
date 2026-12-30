import React from 'react';
import {
  Bug,
  LayoutDashboard,
  ListTodo,
  AlertCircle,
  AlertTriangle,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'all', label: 'All Bugs', icon: ListTodo },
  { id: 'open', label: 'Open Bugs', icon: AlertCircle },
  { id: 'critical', label: 'Critical Bugs', icon: AlertTriangle },
];

export default function Sidebar({
  activeView,
  onSelectView,
  onNewBug,
  stats,
  isConnected,
  hasError,
  isOpen,
  onClose,
}) {
  const getCountForNav = (id) => {
    if (!stats) return null;
    if (id === 'all') return stats.total;
    if (id === 'open') return stats.open;
    if (id === 'critical') return stats.critical;
    return null;
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Bug size={22} />
            </div>
            <div>
              <span className="brand-name">BugTrack</span>
              <span className="brand-subtitle">Issue Management</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <button
          type="button"
          className="sidebar-new-btn"
          onClick={() => {
            onNewBug();
            onClose();
          }}
        >
          <Plus size={18} />
          <span>Report New Bug</span>
        </button>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          <p className="nav-section-label">WORKSPACE</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const count = getCountForNav(item.id);
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={() => {
                  onSelectView(item.id);
                  onClose();
                }}
              >
                <span className="nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {count !== null && (
                  <span className={`nav-count ${item.id === 'critical' && count > 0 ? 'nav-count-critical' : ''}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="db-indicator">
            <span
              className={`db-dot ${
                hasError ? 'db-dot-error' : isConnected ? '' : 'db-dot-loading'
              }`}
            />
            <div>
              <p className="db-title">
                {hasError
                  ? 'API Disconnected'
                  : isConnected
                  ? 'MongoDB Connected'
                  : 'Connecting...'}
              </p>
              <p className="db-sub">
                {hasError
                  ? 'Check backend & .env'
                  : 'Live API statistics'}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
