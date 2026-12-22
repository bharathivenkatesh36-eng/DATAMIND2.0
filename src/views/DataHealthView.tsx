import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  ChevronDown,
  Columns3,
  Copy,
  Database,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { COLUMN_HEALTH_ROWS } from '../data/mockWorkspace';

export function DataHealthView() {
  const { navigate, healthScore, activeProject, showToast, mode } = useWorkspace();
  const [whyOpen, setWhyOpen] = useState(false);
  const [colFilter, setColFilter] = useState<'all' | 'attention' | 'healthy'>('all');

  const filteredCols = COLUMN_HEALTH_ROWS.filter(
    (c) => colFilter === 'all' || c.category === colFilter,
  );

  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (healthScore / 100) * circumference;

  return (
    <AppShell
      breadcrumb="2. Data Health"
      ambientVariant="health-pillars"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('ingestion')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Upload Data</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('ai-cleaning')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Continue to AI Cleaning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </>
      }
    >
      {/* Hero Banner with Health Score Ring */}
      <section className="relative overflow-hidden rounded-xl border border-outline-luminous bg-midnight-bg hero-atmosphere p-6 lg:p-8 animate-enter">
        <div className="hero-scan-beam" aria-hidden="true" />
        <div className="hero-core-glow absolute inset-0" />
        <NeuralCanvas
          variant="health-vortex"
          anchorSelector="#score-readout-core"
          occludeSelector="#intro-header-card"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div id="intro-header-card" className="flex flex-col gap-3 max-w-2xl rounded-xl p-1">
            <span className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Automatic Profiling · Distribution Scan</span>
            </span>
            <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
              DATA HEALTH SCORE
            </h1>
            <p className="text-sm sm:text-[15px] text-on-surface-muted">
              DataMind scanned every column for completeness, consistency, and statistical
              reliability. Nothing has been modified yet.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => showToast(`Re-scanned ${activeProject.dataset}: ${healthScore}/100`)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline-luminous text-on-surface text-xs font-medium hover:border-electric-cyan"
              >
                <RefreshCw className="w-3.5 h-3.5 text-electric-cyan" />
                <span>Re-run Profile</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('ai-cleaning')}
                className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
              >
                <Sparkles className="w-4 h-4" />
                <span>Proceed to AI Cleaning</span>
              </button>
            </div>
          </div>

          {/* Score Gauge */}
          <div id="score-readout-core" className="flex flex-col items-center gap-2 shrink-0">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <div className="absolute inset-2 rounded-full bg-electric-cyan/15 blur-xl animate-glow-pulse pointer-events-none" />
              <svg className="absolute inset-0 w-40 h-40 pointer-events-none animate-orbit" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="76" fill="none" stroke="#00D9FF" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="8 10" />
              </svg>
              <svg className="absolute inset-0 w-40 h-40 pointer-events-none animate-orbit-reverse" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="68" fill="none" stroke="#876BFF" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="4 12" />
              </svg>
              <svg className="w-36 h-36 -rotate-90 relative z-10" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  fill="none"
                  stroke="#14243A"
                  strokeWidth="10"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="54"
                  fill="none"
                  stroke={healthScore >= 90 ? '#21C45D' : '#00D9FF'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="animate-ring-fill transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums z-10">
                <span className="font-title font-bold text-4xl text-on-surface leading-none">
                  <AnimatedNumber value={healthScore} />
                </span>
                <span className="font-mono text-[11px] text-on-surface-muted mt-1">/ 100 PTS</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setWhyOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-mono text-ice-blue hover:text-electric-cyan"
            >
              <span>Why is my score {healthScore}?</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${whyOpen ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>

        {whyOpen && (
          <div className="relative z-10 mt-5 pt-4 border-t border-outline grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-on-surface-muted">
            <div>
              <span className="text-warning font-mono">−6 pts Consistency</span>
              <p className="mt-1">Mixed date formats in signup_date and 3 casing variants in region_code.</p>
            </div>
            <div>
              <span className="text-warning font-mono">−4 pts Completeness</span>
              <p className="mt-1">412 null values concentrated in tenure_months (0.28% of rows).</p>
            </div>
            <div>
              <span className="text-ice-blue font-mono">−4 pts Outliers</span>
              <p className="mt-1">42 extreme right-tail outliers (&gt;3.0 IQR) in monthly_spend.</p>
            </div>
          </div>
        )}
      </section>

      {/* Dataset Profile Strip */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
            Full Dataset Profile · {activeProject.dataset}
          </h2>
          <span className="font-mono text-xs text-on-surface-muted">42.8 MB · UTF-8</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 tabular-nums">
          {[
            { label: 'Total Rows', value: '148,920', note: '100% indexed', icon: Database },
            { label: 'Missing Values', value: '1,248', note: '0.84% null', icon: AlertTriangle, tone: 'text-warning' },
            { label: 'Duplicate Rows', value: '314', note: '0.21%', icon: Copy, tone: 'text-warning' },
            { label: 'Total Columns', value: '24', note: '10 cat · 14 num', icon: Columns3 },
            { label: 'Numeric Features', value: '14', note: 'Skew max 2.84', icon: BarChart3 },
            { label: 'Potential Targets', value: '2', note: 'churn_flag, ltv_90d', icon: Target, tone: 'text-electric-cyan' },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className={`glass-panel glass-panel-hover rounded-xl p-4 flex flex-col gap-2 animate-enter delay-${Math.min(4, idx + 1)}`}>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] text-on-surface-muted">{item.label}</span>
                  <Icon className="w-3.5 h-3.5 text-electric-cyan shrink-0" />
                </div>
                <div className={`font-title font-bold text-2xl leading-none ${item.tone ?? 'text-on-surface'}`}>
                  {item.value}
                </div>
                <div className="font-mono text-[11px] text-on-surface-subtle truncate">
                  {item.note}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Risk Callouts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-panel rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <span className="font-semibold text-warning">Business Risk: </span>
            <span className="text-on-surface-muted">
              1,248 missing records in customer tenure and support ticket counts could understate Q4
              churn exposure by ~4.2% if left uncleaned.
            </span>
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4 flex items-start justify-between gap-3">
          <div className="text-xs leading-relaxed">
            <span className="font-semibold text-electric-cyan">
              {mode === 'business' ? 'Balance Check: ' : 'Class Imbalance: '}
            </span>
            <span className="text-on-surface-muted font-mono">
              18.4% positive (churn_flag) · Max Skew 2.84 (monthly_spend) · 42 IQR outliers
            </span>
          </div>
          <span className="font-mono text-[11px] text-success whitespace-nowrap shrink-0">
            KS-Test Passed
          </span>
        </div>
      </section>

      {/* Score Breakdown + Column Matrix */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-4 tabular-nums">
          <div className="flex items-center justify-between">
            <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
              Score Breakdown
            </h2>
            <span className="font-mono text-[11px] text-on-surface-muted">4 Dimensions</span>
          </div>
          {[
            {
              title: 'Completeness',
              score: 94,
              color: 'bg-success',
              detail: '0.84% global null rate; concentrated in tenure_months (412 nulls).',
            },
            {
              title: 'Consistency & Format',
              score: 76,
              color: 'bg-warning',
              detail: 'Mixed ISO-8601 / MM-DD-YYYY timestamps in signup_date; 3 region variants.',
            },
            {
              title: 'Statistical Validity',
              score: 89,
              color: 'bg-electric-cyan',
              detail: '42 extreme right-tail outliers (>3.0 IQR) in monthly_spend; zero negatives.',
            },
            {
              title: 'Uniqueness',
              score: 85,
              color: 'bg-neural-blue',
              detail: '314 composite-key duplicates on (customer_id, billing_cycle).',
            },
          ].map((dim) => (
            <div key={dim.title} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-on-surface">{dim.title}</span>
                <span className="font-mono text-ice-blue">{dim.score} / 100</span>
              </div>
              <div className="h-2 rounded-full bg-surface-base overflow-hidden">
                <div
                  className={`h-full rounded-full bar-fill-anim ${dim.color}`}
                  style={{ width: `${dim.score}%` }}
                />
              </div>
              <p className="text-[11px] text-on-surface-muted leading-relaxed">{dim.detail}</p>
            </div>
          ))}
        </div>

        <div className="xl:col-span-7 glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Column Health Matrix
              </h2>
              <p className="font-mono text-[11px] text-on-surface-muted mt-0.5">
                5 key columns of 24
              </p>
            </div>
            <div className="inline-flex gap-1.5">
              {([
                { id: 'all', label: 'All (5)' },
                { id: 'attention', label: 'Needs Attention (3)' },
                { id: 'healthy', label: 'Healthy (2)' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setColFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                    colFilter === tab.id
                      ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                      : 'bg-surface-base border border-outline text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="border-b border-outline font-mono text-[11px] text-on-surface-subtle">
                  <th className="py-2.5 pr-3">Column</th>
                  <th className="py-2.5 px-2">Type</th>
                  <th className="py-2.5 px-2">Completeness</th>
                  <th className="py-2.5 px-2">Distribution / Skew</th>
                  <th className="py-2.5 pl-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/60">
                {filteredCols.map((row) => (
                  <tr key={row.column} className="hover:bg-surface-elevated/40">
                    <td className="py-3 pr-3 font-mono text-on-surface">{row.column}</td>
                    <td className="py-3 px-2 font-mono text-on-surface-muted">{row.type}</td>
                    <td className="py-3 px-2 font-mono text-on-surface">{row.completeness}</td>
                    <td className="py-3 px-2 font-mono text-on-surface-muted">{row.distribution}</td>
                    <td
                      className={`py-3 pl-2 text-right font-mono ${
                        row.category === 'healthy' ? 'text-success' : 'text-warning'
                      }`}
                    >
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
