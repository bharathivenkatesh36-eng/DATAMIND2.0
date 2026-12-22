import { useState, type FormEvent } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

export function CreateProjectModal() {
  const { createModalOpen, setCreateModalOpen, createProject, navigate } = useWorkspace();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('Churn & Retention Forecasting');

  if (!createModalOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    createProject(name || 'Q1 Net Dollar Retention', goal);
    setName('');
    setCreateModalOpen(false);
    navigate('ingestion');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-void-bg/85 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCreateModalOpen(false);
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-panel w-full max-w-md rounded-xl border border-outline-luminous p-6 flex flex-col gap-5 animate-enter"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs uppercase tracking-wider text-electric-cyan">
              New Workspace
            </span>
            <h2 id="cp-modal-title" className="dm-section-title text-3xl text-on-surface">
              Create DataMind Project
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => setCreateModalOpen(false)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-on-surface">Project Name</span>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Q1 Net Dollar Retention"
              className="w-full px-3 py-2.5 rounded-lg bg-surface-base border border-outline text-on-surface placeholder-on-surface-subtle text-sm focus:outline-none focus:border-electric-cyan focus:ring-1 focus:ring-electric-cyan"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-on-surface">Primary Objective</span>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-surface-base border border-outline text-on-surface text-sm focus:outline-none focus:border-electric-cyan focus:ring-1 focus:ring-electric-cyan"
            >
              <option>Churn &amp; Retention Forecasting</option>
              <option>Customer Lifetime Value (LTV)</option>
              <option>Unsupervised Cohort Segmentation</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setCreateModalOpen(false)}
            className="px-4 py-2 rounded-lg bg-surface-elevated border border-outline text-on-surface text-xs font-medium hover:border-outline-luminous transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cta-glow inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue whitespace-nowrap shrink-0"
          >
            <span>Launch Ingestion Wizard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
