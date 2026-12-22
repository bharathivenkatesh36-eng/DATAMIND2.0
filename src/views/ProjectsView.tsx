import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FolderOpen,
  FolderX,
  LayoutGrid,
  List,
  PlusCircle,
  Search,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';

export function ProjectsView() {
  const { projects, setActiveProjectId, navigate, setCreateModalOpen, mode } = useWorkspace();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'active'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'name'>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.dataset.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
    if (sortBy === 'progress') return [...list].sort((a, b) => b.progress - a.progress);
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return [...list].sort((a, b) => a.order - b.order);
  }, [projects, query, statusFilter, sortBy]);

  const totalRows = projects.reduce((s, p) => s + p.rows, 0);
  const completedCount = projects.filter((p) => p.status === 'completed').length;

  return (
    <AppShell
      breadcrumb="Projects"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Overview</span>
          </button>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline font-mono text-xs text-on-surface-muted tabular-nums">
              Showing {filtered.length} of {projects.length} Projects
            </span>
            <button
              type="button"
              onClick={() => navigate('final-report')}
              className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
            >
              <span>Open Active: 7. Final Report</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      }
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-outline-luminous bg-midnight-bg hero-atmosphere p-6 lg:p-8 animate-enter">
        <div className="hero-scan-beam" aria-hidden="true" />
        <div className="hero-core-glow absolute inset-0" />
        <NeuralCanvas
          variant="projects-constellation"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="text-electric-cyan inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Workspace Registry · {projects.length} Active Pipelines</span>
            </span>
            <span className="font-handwriting text-xl text-ice-blue">
              Track datasets, health scores &amp; deployed models
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
              PROJECTS WORKSPACE
            </h1>
            <p className="text-sm sm:text-[15px] text-on-surface-muted max-w-2xl">
              Launch a new analytics pipeline or resume any active workspace across ingestion, AI
              cleaning, machine learning, and executive forecasting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs sm:text-sm font-semibold hover:bg-ice-blue whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Project</span>
            </button>
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-on-surface">{totalRows.toLocaleString()} Total Rows</span>
              <span className="text-on-surface-subtle">·</span>
              <span className="text-success">{completedCount} Completed Reports</span>
            </div>
          </div>
        </div>
      </section>

      {/* Controls Toolbar */}
      <section className="glass-panel rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
          <div className="relative flex-1 max-w-md min-w-0">
            <Search className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, datasets, or models..."
              aria-label="Search projects"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-base border border-outline text-on-surface placeholder-on-surface-subtle text-xs focus:outline-none focus:border-electric-cyan focus:ring-1 focus:ring-electric-cyan"
            />
          </div>

          <div role="tablist" className="inline-flex flex-wrap items-center gap-1.5">
            {([
              { id: 'all', label: `All (${projects.length})` },
              { id: 'completed', label: 'Completed' },
              { id: 'active', label: 'In Progress' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === tab.id
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'bg-surface-base border border-outline text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <label htmlFor="project-sort" className="font-mono text-xs text-on-surface-muted">
              Sort:
            </label>
            <select
              id="project-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'progress' | 'name')}
              className="rounded-lg bg-surface-base border border-outline text-on-surface text-xs py-1.5 pl-3 pr-7 focus:outline-none focus:border-electric-cyan"
            >
              <option value="recent">Last Modified</option>
              <option value="progress">Progress (High–Low)</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-surface-base border border-outline gap-1">
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`w-8 h-7 rounded flex items-center justify-center transition-colors ${
                viewMode === 'grid'
                  ? 'bg-electric-cyan text-on-electric-cyan'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`w-8 h-7 rounded flex items-center justify-center transition-colors ${
                viewMode === 'list'
                  ? 'bg-electric-cyan text-on-electric-cyan'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Projects Grid / List */}
      {filtered.length === 0 ? (
        <section className="glass-panel rounded-xl p-10 flex flex-col items-center justify-center text-center gap-3">
          <FolderX className="w-8 h-8 text-on-surface-muted" />
          <h2 className="dm-section-title text-3xl text-on-surface">No matching projects found</h2>
          <p className="text-sm text-on-surface-muted max-w-md">
            Try clearing your search query or switching the status filter to view all pipelines.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="mt-1 px-4 py-2 rounded-lg bg-surface-highest border border-outline-luminous text-electric-cyan text-xs font-medium"
          >
            Reset Filters
          </button>
        </section>
      ) : viewMode === 'grid' ? (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 tabular-nums">
          {filtered.map((p, idx) => {
            const isDone = p.status === 'completed';
            const toneClass =
              p.datasetTone === 'success'
                ? 'text-success'
                : p.datasetTone === 'warning'
                  ? 'text-warning'
                  : 'text-ice-blue';
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActiveProjectId(p.id);
                  navigate(p.route);
                }}
                className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col justify-between gap-4 text-left h-full hover:-translate-y-0.5 animate-enter delay-${Math.min(4, idx + 1)}`}
              >
                <div className="flex flex-col gap-3 w-full">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className={`inline-flex items-center gap-1.5 ${isDone ? 'text-success' : 'text-electric-cyan'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isDone ? 'bg-success' : 'bg-electric-cyan animate-neural-pulse'}`} />
                      {isDone ? 'Completed' : 'In Progress'}
                    </span>
                    <span className="text-on-surface-muted">Modified {p.modified}</span>
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface truncate">
                      {p.name}
                    </h2>
                    <span className="font-mono text-xs text-on-surface-muted truncate">
                      {p.dataset}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 w-full">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={toneClass}>{p.datasetStatus}</span>
                    <span className="text-on-surface">{p.progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-base overflow-hidden">
                    <div
                      className={`h-full rounded-full animate-progress ${isDone ? 'bg-success' : 'bg-electric-cyan'}`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>

                <div className="w-full pt-3 border-t border-outline flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-ice-blue truncate">
                    {mode === 'business' ? p.stage : p.model}
                  </span>
                  <span className="inline-flex items-center gap-1 text-electric-cyan font-medium whitespace-nowrap shrink-0">
                    <span>Open Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      ) : (
        <section className="flex flex-col gap-3 tabular-nums">
          {filtered.map((p, idx) => {
            const isDone = p.status === 'completed';
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActiveProjectId(p.id);
                  navigate(p.route);
                }}
                className={`glass-panel glass-panel-hover rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-left animate-enter delay-${Math.min(4, idx + 1)}`}
              >
                <div className="flex items-center gap-3.5 min-w-0 lg:w-1/3">
                  <div className="w-9 h-9 rounded-lg bg-surface-base border border-outline-luminous flex items-center justify-center shrink-0">
                    <FolderOpen className="w-4 h-4 text-electric-cyan" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-title font-semibold text-sm text-on-surface truncate">
                      {p.name}
                    </div>
                    <div className="font-mono text-xs text-on-surface-muted truncate">
                      {p.dataset}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 lg:gap-6 flex-1 lg:justify-between text-xs font-mono">
                  <span
                    className={
                      p.datasetTone === 'success'
                        ? 'text-success'
                        : p.datasetTone === 'warning'
                          ? 'text-warning'
                          : 'text-ice-blue'
                    }
                  >
                    {p.datasetStatus}
                  </span>
                  <div className="flex items-center gap-2.5 w-36">
                    <div className="flex-1 h-1.5 rounded-full bg-surface-base overflow-hidden">
                      <div
                        className={`h-full rounded-full animate-progress ${isDone ? 'bg-success' : 'bg-electric-cyan'}`}
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                    <span className="text-on-surface">{p.progress}%</span>
                  </div>
                  <span className="text-on-surface-muted">{p.modified}</span>
                  <span className="text-electric-cyan inline-flex items-center gap-1">
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}
    </AppShell>
  );
}
