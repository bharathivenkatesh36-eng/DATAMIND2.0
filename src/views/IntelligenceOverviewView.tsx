import { useState, type FormEvent } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  CloudUpload,
  Cpu,
  Database,
  FolderOpen,
  Pause,
  Play,
  Plus,
  TableProperties,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { ANOMALY_STREAM, NEURAL_CORE_IMAGE } from '../data/mockWorkspace';

const TELEMETRY_SERIES: Record<'7D' | '30D' | '90D', { labels: string[]; auc: number[]; rows: number[] }> = {
  '7D': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    auc: [0.89, 0.90, 0.91, 0.915, 0.928, 0.934, 0.941],
    rows: [120, 145, 162, 180, 196, 218, 240],
  },
  '30D': {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'Now'],
    auc: [0.84, 0.86, 0.88, 0.90, 0.918, 0.93, 0.941],
    rows: [410, 560, 720, 890, 1080, 1250, 1420],
  },
  '90D': {
    labels: ['Oct 1', 'Oct 15', 'Nov 1', 'Nov 15', 'Dec 1', 'Dec 10', 'Now'],
    auc: [0.79, 0.82, 0.85, 0.88, 0.91, 0.929, 0.941],
    rows: [900, 1400, 1920, 2480, 3100, 3760, 4280],
  },
};

export function IntelligenceOverviewView() {
  const {
    navigate,
    projects,
    setActiveProjectId,
    setCreateModalOpen,
    setAnalystOpen,
    askAnalyst,
    activity,
    healthScore,
  } = useWorkspace();

  const [streamPaused, setStreamPaused] = useState(false);
  const [range, setRange] = useState<'7D' | '30D' | '90D'>('7D');
  const [hoveredIdx, setHoveredIdx] = useState<number>(6);
  const [quickPrompt, setQuickPrompt] = useState('');

  const data = TELEMETRY_SERIES[range];
  const width = 620;
  const height = 210;
  const padX = 36;
  const padY = 20;

  const xOf = (i: number) => padX + (i / (data.labels.length - 1)) * (width - padX * 2);
  const yAuc = (v: number) => {
    const min = 0.76;
    const max = 0.96;
    return height - padY - ((v - min) / (max - min)) * (height - padY * 2);
  };
  const yRows = (v: number) => {
    const max = Math.max(...data.rows) * 1.15;
    return height - padY - (v / max) * (height - padY * 2);
  };

  const aucPath = data.auc.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yAuc(v)}`).join(' ');
  const aucArea = `${aucPath} L ${xOf(data.auc.length - 1)} ${height - padY} L ${xOf(0)} ${height - padY} Z`;
  const rowsPath = data.rows.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yRows(v)}`).join(' ');

  const handlePromptSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) {
      setAnalystOpen(true);
      return;
    }
    const q = quickPrompt;
    setQuickPrompt('');
    void askAnalyst(q);
  };

  return (
    <AppShell breadcrumb="Intelligence Overview" ambientVariant="none">
      {/* Hero Banner matching Stitch Intelligence Overview verbatim (single overview-sphere animation) */}
      <section className="relative overflow-hidden rounded-xl border border-outline-luminous bg-void-bg hero-atmosphere shadow-[inset_0_1px_0_0_rgba(0,217,255,0.34),0_24px_60px_-20px_rgba(0,217,255,0.28)] min-h-[296px] lg:min-h-[320px] p-6 lg:p-9 flex flex-col justify-center animate-enter">
        <NeuralCanvas
          variant="overview-sphere"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-100"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-void-bg/92 via-void-bg/45 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-void-bg/85 to-transparent pointer-events-none"
        />

        <div className="relative z-10 flex flex-col gap-5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-electric-cyan">
            <span>Neural Workspace</span>
            <span className="text-on-surface-subtle">·</span>
            <span className="text-on-surface-muted">3.2M Nodes</span>
            <span className="text-on-surface-subtle">·</span>
            <span className="text-ice-blue">99.4% Coherence</span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
              INTELLIGENCE OVERVIEW
            </h1>
            <p className="text-sm sm:text-[15px] text-on-surface-muted leading-relaxed">
              Your data workspace. One intelligent environment — real-time neural telemetry,
              automated synthesis, and predictive command.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('ingestion')}
              className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs sm:text-sm font-semibold hover:bg-ice-blue whitespace-nowrap shrink-0"
            >
              <CloudUpload className="w-4 h-4" />
              <span>Upload Dataset</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-surface-elevated border border-outline-luminous text-on-surface text-xs sm:text-sm font-medium hover:border-electric-cyan transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 text-electric-cyan" />
              <span>Create New Project</span>
            </button>
          </div>
        </div>
      </section>

      {/* Live Anomaly Stream Bar */}
      <section className="glass-panel rounded-xl px-4 py-2.5 flex items-center gap-3 overflow-hidden">
        <span className="font-mono text-[11px] text-electric-cyan uppercase tracking-wider shrink-0 inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
          <span>Anomaly Stream</span>
        </span>
        <div className="flex-1 overflow-hidden">
          <div className={`marquee-track gap-8 text-xs font-mono ${streamPaused ? 'paused' : ''}`}>
            {[...ANOMALY_STREAM, ...ANOMALY_STREAM].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-2 whitespace-nowrap">
                <span className={`font-semibold ${item.color}`}>{item.level}</span>
                <span className="text-on-surface">{item.source}</span>
                <span className="text-on-surface-muted">{item.message}</span>
                <span className="text-on-surface-subtle">{item.age}</span>
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setStreamPaused((p) => !p)}
          aria-label={streamPaused ? 'Resume stream' : 'Pause stream'}
          className="w-7 h-7 rounded-md bg-surface-base border border-outline text-on-surface-muted hover:text-electric-cyan flex items-center justify-center shrink-0"
        >
          {streamPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => navigate('data-health')}
          className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-electric-cyan hover:text-ice-blue whitespace-nowrap shrink-0"
        >
          <span>Data Health</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {[
          {
            label: 'Total Projects',
            value: String(projects.length),
            note: `${projects.filter((p) => p.status === 'active').length} active`,
            icon: FolderOpen,
            color: '#00D9FF',
            spark: '0,22 18,18 36,20 54,12 72,14 90,6',
            action: () => navigate('projects'),
          },
          {
            label: 'Datasets Processed',
            value: '28',
            note: '1.4M rows',
            icon: Database,
            color: '#73E7FF',
            spark: '0,24 18,20 36,14 54,16 72,9 90,5',
            action: () => navigate('ingestion'),
          },
          {
            label: 'Analyses Completed',
            value: '64',
            note: '98.4% pass',
            icon: Activity,
            color: '#21C45D',
            spark: '0,18 18,19 36,15 54,11 72,8 90,4',
            action: () => navigate('insights'),
          },
          {
            label: 'Models Trained',
            value: '19',
            note: '3 deployed',
            icon: Cpu,
            color: '#876BFF',
            spark: '0,24 18,21 36,17 54,13 72,10 90,7',
            action: () => navigate('ml-lab'),
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.action}
              className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-3 text-left animate-enter delay-${Math.min(4, idx + 1)}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-on-surface-muted">{kpi.label}</span>
                <Icon className="w-4 h-4 text-electric-cyan" />
              </div>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="font-title font-bold text-3xl text-on-surface leading-none">
                    {kpi.value}
                  </div>
                  <div className="font-mono text-xs text-ice-blue mt-1.5">{kpi.note}</div>
                </div>
                <svg width="92" height="28" viewBox="0 0 92 28" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke={kpi.color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={kpi.spark}
                    className="animate-sparkline"
                  />
                </svg>
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Split Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Column: Chart + Recent Projects */}
        <div className="xl:col-span-8 flex flex-col gap-5">
          {/* Pipeline & Model Telemetry Chart */}
          <div className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                  Pipeline &amp; Model Telemetry
                </h2>
                <p className="text-xs text-on-surface-muted mt-1">
                  Validation ROC-AUC vs. ingested dataset volume
                </p>
              </div>
              <div className="inline-flex p-0.5 rounded-lg bg-surface-base border border-outline">
                {(['7D', '30D', '90D'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRange(r);
                      setHoveredIdx(6);
                    }}
                    className={`px-3 py-1 rounded-md font-mono text-xs transition-colors ${
                      range === r
                        ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
              <span className="text-ice-blue">
                {data.labels[hoveredIdx]} · ROC-AUC {data.auc[hoveredIdx].toFixed(3)} ·{' '}
                {data.rows[hoveredIdx]}k rows
              </span>
              <div className="flex items-center gap-4 text-on-surface-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-electric-cyan inline-block" /> Model ROC-AUC
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-neural-violet inline-block" /> Rows Processed
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[210px] min-w-[440px]">
                <defs>
                  <linearGradient id="aucFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0.2, 0.45, 0.7, 0.95].map((pct) => (
                  <line
                    key={pct}
                    x1={padX}
                    x2={width - padX}
                    y1={padY + pct * (height - padY * 2)}
                    y2={padY + pct * (height - padY * 2)}
                    stroke="#23354D"
                    strokeDasharray="4 4"
                    strokeOpacity="0.6"
                  />
                ))}
                <path d={aucArea} fill="url(#aucFill)" />
                <path key={`rows-${range}`} d={rowsPath} fill="none" stroke="#876BFF" strokeWidth="2" className="chart-line-anim" />
                <path key={`auc-${range}`} d={aucPath} fill="none" stroke="#00D9FF" strokeWidth="2.5" className="animate-chart-line" />
                {data.labels.map((label, i) => (
                  <g
                    key={label}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(i)}
                    onClick={() => setHoveredIdx(i)}
                  >
                    <rect
                      x={xOf(i) - 24}
                      y={padY}
                      width={48}
                      height={height - padY}
                      fill="transparent"
                    />
                    {hoveredIdx === i && (
                      <circle
                        cx={xOf(i)}
                        cy={yAuc(data.auc[i])}
                        r="8"
                        fill="none"
                        stroke="#00D9FF"
                        strokeWidth="1.5"
                        className="animate-beacon"
                      />
                    )}
                    <circle
                      cx={xOf(i)}
                      cy={yAuc(data.auc[i])}
                      r={hoveredIdx === i ? 5 : 3}
                      fill="#00D9FF"
                      stroke="#03060D"
                      strokeWidth="1.5"
                    />
                    <text
                      x={xOf(i)}
                      y={height - 4}
                      textAnchor="middle"
                      fill="#A5AEC2"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Recent Projects Table */}
          <div className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Recent Projects
              </h2>
              <button
                type="button"
                onClick={() => navigate('projects')}
                className="inline-flex items-center gap-1 text-xs font-mono text-electric-cyan hover:text-ice-blue"
              >
                <span>All Projects</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-outline font-mono text-[11px] text-on-surface-subtle">
                    <th className="py-2.5 pr-4 font-medium">Project</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 font-medium">Progress</th>
                    <th className="py-2.5 px-3 font-medium">Modified</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline/60 tabular-nums">
                  {projects.slice(0, 4).map((p) => (
                    <tr key={p.id} className="hover:bg-surface-elevated/50 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-on-surface">{p.name}</div>
                        <div className="font-mono text-[11px] text-on-surface-muted">{p.dataset}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px]">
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
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-surface-base overflow-hidden">
                            <div
                              className={`h-full rounded-full animate-progress ${
                                p.status === 'completed' ? 'bg-success' : 'bg-electric-cyan'
                              }`}
                              style={{ width: `${p.progress}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-on-surface">{p.progress}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-on-surface-muted whitespace-nowrap">
                        {p.modified}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveProjectId(p.id);
                            navigate(p.route);
                          }}
                          className="text-electric-cyan hover:text-ice-blue font-mono text-[11px]"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Ask AI Analyst, Dataset Health, Quick Actions, Activity */}
        <div className="xl:col-span-4 flex flex-col gap-5">
          {/* Ask AI Analyst Card */}
          <div className="glass-panel border border-outline-luminous rounded-xl overflow-hidden flex flex-col">
            <div className="relative h-32 w-full overflow-hidden">
              <img
                src={NEURAL_CORE_IMAGE}
                alt="Glowing cyan neural intelligence core"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-base via-surface-base/70 to-transparent" />
              <svg
                className="absolute right-3 top-2 w-24 h-24 opacity-65 pointer-events-none animate-orbit"
                viewBox="0 0 100 100"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="50" cy="50" r="44" stroke="#00D9FF" strokeWidth="0.8" strokeDasharray="4 6" strokeOpacity="0.65" />
                <circle cx="50" cy="50" r="32" stroke="#73E7FF" strokeWidth="0.75" strokeDasharray="10 8" strokeOpacity="0.5" />
                <circle cx="50" cy="6" r="2.2" fill="#00D9FF" />
                <circle cx="82" cy="50" r="1.8" fill="#876BFF" />
              </svg>
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-midnight-bg border border-outline-luminous text-electric-cyan font-mono text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-electric-cyan animate-neural-pulse" />
                  <span>AI Analyst Ready</span>
                </span>
              </div>
            </div>
            <div className="p-5 flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                    <svg className="absolute inset-0 w-8 h-8 animate-orbit pointer-events-none" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="16" fill="none" stroke="#00D9FF" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="4 6" />
                    </svg>
                    <svg className="absolute inset-0 w-8 h-8 animate-orbit-reverse pointer-events-none" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="12.5" fill="none" stroke="#876BFF" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 7" />
                    </svg>
                    <Brain className="w-4 h-4 text-electric-cyan relative z-10" />
                  </div>
                  <h2 className="dm-section-title text-2xl text-on-surface">Ask AI Analyst</h2>
                </div>
                <span className="font-mono text-[11px] text-success">Ready</span>
              </div>
              <p className="text-xs text-on-surface-muted leading-relaxed">
                Query dataset relationships, surface hidden anomalies, or request model
                recommendations.
              </p>
            <div className="flex flex-wrap gap-1.5">
              {['Summarize Q4 Churn', 'Find top correlations'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void askAnalyst(chip)}
                  className="px-2.5 py-1 rounded-md bg-surface-base border border-outline hover:border-outline-luminous text-[11px] text-ice-blue transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
            <form onSubmit={handlePromptSubmit} className="flex flex-col gap-2">
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Ask a question about your data..."
                className="w-full px-3 py-2 rounded-lg bg-surface-base border border-outline text-xs text-on-surface placeholder-on-surface-subtle focus:outline-none focus:border-electric-cyan"
              />
              <button
                type="submit"
                className="cta-glow inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
              >
                <Brain className="w-3.5 h-3.5" />
                <span>Open AI Analyst</span>
              </button>
            </form>
            </div>
          </div>

          {/* Dataset Health Mini Summary */}
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-3 tabular-nums">
            <div className="flex items-center justify-between">
              <h2 className="dm-section-title text-2xl text-on-surface">Dataset Health</h2>
              <span className="font-mono font-semibold text-lg text-electric-cyan">
                <AnimatedNumber value={healthScore} decimals={1} suffix="%" />
              </span>
            </div>
            {[
              { label: 'Completeness', value: 98.2, color: 'bg-success' },
              { label: 'Schema Consistency', value: 99.1, color: 'bg-electric-cyan' },
              { label: 'Outlier Cleanliness', value: 85.4, color: 'bg-warning' },
            ].map((bar) => (
              <div key={bar.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-muted">{bar.label}</span>
                  <span className="font-mono text-on-surface">{bar.value}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-base overflow-hidden">
                  <div className={`h-full rounded-full bar-fill-anim ${bar.color}`} style={{ width: `${bar.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
            <h2 className="dm-section-title text-2xl text-on-surface">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Upload Dataset', icon: CloudUpload, route: 'ingestion' as const },
                { label: 'Explore Data', icon: TableProperties, route: 'data-health' as const },
                { label: 'Start Analysis', icon: BarChart3, route: 'analysis-goal' as const },
                { label: 'Train Model', icon: Cpu, route: 'ml-lab' as const },
              ].map((qa) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={qa.label}
                    type="button"
                    onClick={() => navigate(qa.route)}
                    className="flex flex-col items-start gap-2 p-3 rounded-lg bg-surface-base border border-outline hover:border-electric-cyan text-left transition-colors"
                  >
                    <Icon className="w-4 h-4 text-electric-cyan" />
                    <span className="text-xs font-medium text-on-surface">{qa.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
            <h2 className="dm-section-title text-2xl text-on-surface">Recent Activity</h2>
            <div className="flex flex-col divide-y divide-outline/60">
              {activity.slice(0, 4).map((a) => (
                <div key={a.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-on-surface">{a.title}</div>
                    <div className="font-mono text-[11px] text-on-surface-muted truncate">
                      {a.detail}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-on-surface-subtle shrink-0">
                    {a.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
