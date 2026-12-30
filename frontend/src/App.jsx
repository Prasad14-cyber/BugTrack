import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Menu,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import StatCards from './components/StatCards';
import SearchFilterBar from './components/SearchFilterBar';
import BugTable from './components/BugTable';
import BugModal from './components/BugModal';
import BugDetailModal from './components/BugDetailModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import {
  fetchDashboardStats,
  fetchBugs,
  createBug,
  updateBug,
  updateBugStatusOrPriority,
  deleteBug,
  getErrorMessage,
} from './services/api';

const VIEW_TITLES = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Monitor your project health and track bugs in real time.',
  },
  all: {
    title: 'All Bugs',
    subtitle: 'Browse, search, filter, and manage every reported bug.',
  },
  open: {
    title: 'Open Bugs',
    subtitle: 'Review newly reported bugs waiting for investigation.',
  },
  critical: {
    title: 'Critical Bugs',
    subtitle: 'High-impact issues that require immediate attention.',
  },
};

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Server data (all stored in MongoDB)
  const [stats, setStats] = useState(null);
  const [bugs, setBugs] = useState([]);

  // Loading & error states
  const [statsLoading, setStatsLoading] = useState(true);
  const [bugsLoading, setBugsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [bugsError, setBugsError] = useState('');
  const error = statsError || bugsError;
  const [updatingIds, setUpdatingIds] = useState(() => new Set());

  // Search & filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Modals
  const [bugModalOpen, setBugModalOpen] = useState(false);
  const [editingBug, setEditingBug] = useState(null);
  const [viewingBug, setViewingBug] = useState(null);
  const [deletingBug, setDeletingBug] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Tracks the latest bugs fetch so rapid filter changes don't show stale data
  const bugsRequestIdRef = useRef(0);
  const statsRequestIdRef = useRef(0);

  // Subtle inline notification banner
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce search input so we don't fire an API call on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadStats = useCallback(async () => {
    const requestId = ++statsRequestIdRef.current;
    setStatsLoading(true);
    try {
      const data = await fetchDashboardStats();
      if (requestId === statsRequestIdRef.current) {
        setStats(data);
        setStatsError('');
      }
    } catch (err) {
      if (requestId === statsRequestIdRef.current) {
        setStatsError(getErrorMessage(err));
      }
    } finally {
      if (requestId === statsRequestIdRef.current) {
        setStatsLoading(false);
      }
    }
  }, []);

  const loadBugs = useCallback(async () => {
    const requestId = ++bugsRequestIdRef.current;
    setBugsLoading(true);
    try {
      const data = await fetchBugs({
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
      });
      // Only apply results from the most recent request
      if (requestId === bugsRequestIdRef.current) {
        setBugs(data);
        setBugsError('');
      }
    } catch (err) {
      if (requestId === bugsRequestIdRef.current) {
        setBugsError(getErrorMessage(err));
      }
    } finally {
      if (requestId === bugsRequestIdRef.current) {
        setBugsLoading(false);
      }
    }
  }, [debouncedSearch, statusFilter, priorityFilter]);

  // Fetch initial dashboard stats on mount
  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Fetch bugs whenever filters change
  useEffect(() => {
    loadBugs();
  }, [loadBugs]);

  useEffect(() => {
    if (!viewingBug) return;
    const currentBug = bugs.find((bug) => bug._id === viewingBug._id);
    if (!currentBug) {
      setViewingBug(null);
    } else if (currentBug !== viewingBug) {
      setViewingBug(currentBug);
    }
  }, [bugs, viewingBug]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadStats(), loadBugs()]);
  }, [loadStats, loadBugs]);

  // Sidebar view switching maps directly to filters
  const handleSelectView = (viewId) => {
    setActiveView(viewId);
    setSearch('');
    setDebouncedSearch('');

    if (viewId === 'open') {
      setStatusFilter('Open');
      setPriorityFilter('All');
    } else if (viewId === 'critical') {
      setStatusFilter('All');
      setPriorityFilter('Critical');
    } else {
      setStatusFilter('All');
      setPriorityFilter('All');
    }
  };

  // Clicking a summary card filters the table
  const handleStatCardClick = (key) => {
    if (key === 'total') {
      setStatusFilter('All');
      setPriorityFilter('All');
    } else if (key === 'open') {
      setStatusFilter('Open');
      setPriorityFilter('All');
    } else if (key === 'inProgress') {
      setStatusFilter('In Progress');
      setPriorityFilter('All');
    } else if (key === 'resolved') {
      setStatusFilter('Resolved');
      setPriorityFilter('All');
    } else if (key === 'critical') {
      setStatusFilter('All');
      setPriorityFilter('Critical');
    }
  };

  const getActiveCardKey = () => {
    if (statusFilter === 'Open' && priorityFilter === 'All') return 'open';
    if (statusFilter === 'In Progress' && priorityFilter === 'All') return 'inProgress';
    if (statusFilter === 'Resolved' && priorityFilter === 'All') return 'resolved';
    if (statusFilter === 'All' && priorityFilter === 'Critical') return 'critical';
    if (statusFilter === 'All' && priorityFilter === 'All') return 'total';
    return null;
  };

  const handleClearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    if (activeView === 'open' || activeView === 'critical') {
      setActiveView('all');
    }
  };

  const handleOpenNewBug = () => {
    setEditingBug(null);
    setBugModalOpen(true);
  };

  const handleOpenEditBug = (bug) => {
    setEditingBug(bug);
    setBugModalOpen(true);
  };

  const handleSaveBug = async (formData) => {
    try {
      if (editingBug) {
        const updated = await updateBug(editingBug._id, formData);
        showToast(`${updated.bugId} updated successfully.`);
      } else {
        const created = await createBug(formData);
        showToast(`${created.bugId} created successfully.`);
      }
      await refreshAll();
    } catch (err) {
      throw getErrorMessage(err);
    }
  };

  const handleQuickStatusChange = async (id, newStatus) => {
    setUpdatingIds((previous) => new Set(previous).add(id));
    try {
      const updated = await updateBugStatusOrPriority(id, { status: newStatus });
      showToast(`${updated.bugId} marked as ${newStatus}.`);
      await refreshAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUpdatingIds((previous) => {
        const next = new Set(previous);
        next.delete(id);
        return next;
      });
    }
  };

  const handleQuickPriorityChange = async (id, newPriority) => {
    setUpdatingIds((previous) => new Set(previous).add(id));
    try {
      const updated = await updateBugStatusOrPriority(id, { priority: newPriority });
      showToast(`${updated.bugId} priority set to ${newPriority}.`);
      await refreshAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUpdatingIds((previous) => {
        const next = new Set(previous);
        next.delete(id);
        return next;
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBug) return;
    setIsDeleting(true);
    try {
      await deleteBug(deletingBug._id);
      showToast(`${deletingBug.bugId} deleted.`);
      setDeletingBug(null);
      await refreshAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters =
    search.trim() !== '' || statusFilter !== 'All' || priorityFilter !== 'All';
  const currentMeta = VIEW_TITLES[activeView] || VIEW_TITLES.dashboard;

  return (
    <div className="app-layout">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        onNewBug={handleOpenNewBug}
        stats={stats}
        isConnected={stats !== null && !error}
        hasError={Boolean(error)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-content">
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="page-title">{currentMeta.title}</h1>
              <p className="page-subtitle">{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={refreshAll}
              title="Refresh data from MongoDB"
            >
              <RefreshCw size={16} className={bugsLoading || statsLoading ? 'spin' : ''} />
              <span className="btn-label-desktop">Refresh</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleOpenNewBug}
            >
              <Plus size={17} />
              <span>Add Bug</span>
            </button>
          </div>
        </header>

        <div className="page-body">
          {/* Error Banner */}
          {error && (
            <div className="error-banner" role="alert">
              <div className="error-banner-left">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={refreshAll}>
                Retry
              </button>
            </div>
          )}

          {/* Summary Stat Cards (shown on Dashboard view) */}
          {activeView === 'dashboard' && (
            <StatCards
              stats={stats}
              loading={statsLoading}
              onCardClick={handleStatCardClick}
              activeFilterKey={getActiveCardKey()}
            />
          )}

          {/* Main Bugs Panel */}
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">
                  {activeView === 'dashboard' ? 'Recent Bugs' : currentMeta.title}
                </h2>
                <p className="panel-subtitle">
                  Click a bug ID or title for details, or click any status/priority badge to update it inline.
                </p>
              </div>
            </div>

            <SearchFilterBar
              search={search}
              statusFilter={statusFilter}
              priorityFilter={priorityFilter}
              onSearchChange={setSearch}
              onStatusChange={setStatusFilter}
              onPriorityChange={setPriorityFilter}
              onClearFilters={handleClearFilters}
              resultCount={bugs.length}
            />

            <BugTable
              bugs={bugs}
              loading={bugsLoading}
              updatingIds={updatingIds}
              hasActiveFilters={hasActiveFilters}
              onView={setViewingBug}
              onEdit={handleOpenEditBug}
              onDelete={setDeletingBug}
              onQuickStatusChange={handleQuickStatusChange}
              onQuickPriorityChange={handleQuickPriorityChange}
              onNewBug={handleOpenNewBug}
              onClearFilters={handleClearFilters}
            />
          </section>
        </div>
      </main>

      {/* Modals */}
      <BugModal
        isOpen={bugModalOpen}
        bug={editingBug}
        onClose={() => setBugModalOpen(false)}
        onSave={handleSaveBug}
      />

      <BugDetailModal
        bug={viewingBug}
        onClose={() => setViewingBug(null)}
        onEdit={handleOpenEditBug}
        onDelete={setDeletingBug}
      />

      <DeleteConfirmModal
        bug={deletingBug}
        deleting={isDeleting}
        onCancel={() => setDeletingBug(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Feedback Toast */}
      {toast && (
        <div
          className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}
          role="status"
        >
          {toast.type === 'error' ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
