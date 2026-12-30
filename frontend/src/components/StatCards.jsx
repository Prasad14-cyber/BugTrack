import React from 'react';
import {
  Bug,
  CircleDot,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export default function StatCards({ stats, loading, onCardClick, activeFilterKey }) {
  const cards = [
    {
      key: 'total',
      label: 'Total Bugs',
      value: stats?.total ?? 0,
      icon: Bug,
      colorClass: 'stat-blue',
      hint: 'All tracked issues',
    },
    {
      key: 'open',
      label: 'Open Bugs',
      value: stats?.open ?? 0,
      icon: CircleDot,
      colorClass: 'stat-amber',
      hint: 'Waiting to start',
    },
    {
      key: 'inProgress',
      label: 'In Progress',
      value: stats?.inProgress ?? 0,
      icon: Clock,
      colorClass: 'stat-indigo',
      hint: 'Actively being fixed',
    },
    {
      key: 'resolved',
      label: 'Resolved',
      value: stats?.resolved ?? 0,
      icon: CheckCircle2,
      colorClass: 'stat-green',
      hint: 'Completed fixes',
    },
    {
      key: 'critical',
      label: 'Critical Bugs',
      value: stats?.critical ?? 0,
      icon: AlertTriangle,
      colorClass: 'stat-red',
      hint: 'Highest priority',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Dashboard summary statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilterKey === card.key;

        return (
          <button
            key={card.key}
            type="button"
            className={`stat-card ${card.colorClass} ${isActive ? 'stat-card-active' : ''}`}
            onClick={() => onCardClick(card.key)}
          >
            <div className="stat-card-top">
              <span className="stat-label">{card.label}</span>
              <span className="stat-icon-wrap">
                <Icon size={20} />
              </span>
            </div>
            <div className="stat-value">
              {loading ? <span className="stat-skeleton" /> : card.value}
            </div>
            <p className="stat-hint">{card.hint}</p>
          </button>
        );
      })}
    </section>
  );
}
