import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Network,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';

const INSIGHTS = [
  {
    id: 'ins-1',
    category: 'impact' as const,
    title: 'Annual-to-monthly switchers churn 3.4x faster in Q4',
    confidence: '94% confidence',
    body: 'Customers who downgrade from annual billing to monthly billing exhibit a sharp hazard spike between days 18 and 45 post-switch, concentrated in Growth and Starter tiers.',
    evidence: "χ² = 48.2, df = 3, p = 1.9e-10 · Cramér's V = 0.41 · n = 18,420",
  },
  {
    id: 'ins-2',
    category: 'impact' as const,
    title: 'Support ticket spikes (>3/mo) precede spend contraction by 21 days',
    confidence: '91% confidence',
    body: 'Accounts crossing the 3-ticket monthly threshold reduce seat utilization by 28% on average within 3 weeks before submitting cancellation requests.',
    evidence: 'Granger F = 19.4, lag k = -21d, r = -0.68, p < 0.0001',
  },
  {
    id: 'ins-3',
    category: 'anomaly' as const,
    title: 'Starter cohort day-62 survival drop diverges from baseline',
    confidence: '89% confidence',
    body: 'Starter accounts show a localized retention cliff around day 62 when weekly active logins fall below 4 sessions per workspace.',
    evidence: 'Log-rank test p < 0.0001 · Kaplan-Meier hazard +2.1x',
  },
  {
    id: 'ins-4',
    category: 'anomaly' as const,
    title: 'Enterprise accounts above 74% seat utilization rarely downgrade',
    confidence: '96% confidence',
    body: 'Only 1.8% of high-utilization Enterprise accounts switch billing cadence, and they expand ARR 2.4x faster at annual renewal.',
    evidence: 'Relative risk RR = 0.19 · 95% CI [0.14, 0.25]',
  },
];

const SCATTER_POINTS = [
  [1, 310], [1, 280], [2, 260], [2, 240], [3, 215], [3, 195],
  [4, 180], [4, 165], [5, 140], [5, 155], [6, 120], [7, 98],
  [7, 110], [8, 86], [9, 72], [10, 64], [11, 58], [2, 295],
  [3, 230], [6, 132], [8, 95], [5, 170],
];

export function InsightsView() {
  const { navigate, showToast } = useWorkspace();
  const [filter, setFilter] = useState<'all' | 'impact' | 'anomaly'>('all');

  const visibleInsights = INSIGHTS.filter(
    (i) => filter === 'all' || i.category === filter,
  );

  return (
    <AppShell
      breadcrumb="5. Insights"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('goal-dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Goal Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('ml-lab')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Continue to ML Laboratory</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </>
      }
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-outline-luminous bg-midnight-bg hero-atmosphere p-6 lg:p-8 animate-enter">
        <div className="hero-scan-beam" aria-hidden="true" />
        <div className="hero-core-glow absolute inset-0" />
        <NeuralCanvas
          variant="brain-network"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <span className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>What Happened, And Why · Goal: Understand Customers · AI Analyst</span>
            </span>
            <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
              SMART VISUALIZATIONS &amp; INSIGHTS
            </h1>
            <p className="text-sm text-on-surface-muted">
              Charts chosen for your analysis goal, each paired with a statistically grounded read
              and hypothesis evidence.
            </p>
          </div>
          <button
            type="button"
            onClick={() => showToast('Refreshed EDA correlations across 148,606 rows')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline-luminous text-xs font-medium text-on-surface hover:border-electric-cyan shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-electric-cyan" />
            <span>Re-run EDA</span>
          </button>
        </div>
      </section>

      {/* 4 KPI Highlight Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {[
          { label: 'Top Churn Driver', value: 'Billing Switchers', note: 'OR = 3.42 · p < 0.001', icon: TrendingUp },
          { label: 'Strongest Signal', value: '-0.68', note: 'Pearson r = -0.68 · R² = 0.46', icon: Network },
          { label: 'At-Risk Cohort', value: '24,180', note: 'Cluster #2 · Silhouette 0.71', icon: Users },
          { label: 'Monthly Exposure', value: '$142.8k', note: '95% CI [$131.4k, $154.2k]', icon: CreditCard },
        ].map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2 animate-enter delay-${Math.min(4, idx + 1)}`}>
              <div className="flex items-center justify-between text-xs text-on-surface-muted">
                <span>{k.label}</span>
                <Icon className="w-4 h-4 text-electric-cyan" />
              </div>
              <div className="font-title font-bold text-2xl text-on-surface">{k.value}</div>
              <span className="font-mono text-[11px] text-ice-blue">{k.note}</span>
            </div>
          );
        })}
      </section>

      {/* 2x2 Smart Visualizations Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="dm-section-title text-3xl text-on-surface">Smart Visualizations</h2>
          <span className="font-mono text-xs text-on-surface-muted">4 active charts</span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* 1. Churn Rate by Billing Cycle */}
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-title font-semibold text-sm text-on-surface">
                  Churn Rate by Billing Cycle
                </h3>
                <p className="text-xs text-on-surface-muted">Monthly switchers vs. Annual locked cohort</p>
              </div>
              <span className="font-mono text-[11px] text-warning">Peak: 14.8% (Nov)</span>
            </div>
            <svg viewBox="0 0 420 175" className="w-full h-[175px]">
              {[40, 80, 120].map((y) => (
                <line key={y} x1="32" x2="400" y1={y} y2={y} stroke="#23354D" strokeDasharray="3 3" strokeOpacity="0.6" />
              ))}
              <polyline
                fill="none"
                stroke="#FF5449"
                strokeWidth="2.5"
                points="40,125 100,112 160,96 220,66 280,32 340,56 390,68"
                className="animate-chart-line"
              />
              <polyline
                fill="none"
                stroke="#00D9FF"
                strokeWidth="2.5"
                points="40,142 100,140 160,137 220,136 280,132 340,134 390,133"
                className="animate-chart-line delay-2"
              />
              {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'].map((m, i) => (
                <text key={m} x={40 + i * 58} y="164" fill="#A5AEC2" fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono, monospace">
                  {m}
                </text>
              ))}
            </svg>
            <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-subtle">
              <span>LOESS divergence p = 1.9e-10 (χ² = 48.2)</span>
              <span className="text-on-surface-muted">Red: Switchers · Cyan: Annual</span>
            </div>
          </div>

          {/* 2. Retention Cohort Matrix */}
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-3 tabular-nums">
            <div>
              <h3 className="font-title font-semibold text-sm text-on-surface">
                Retention Cohort Matrix
              </h3>
              <p className="text-xs text-on-surface-muted">Survival rate by tenure bracket &amp; plan tier</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse text-xs font-mono">
                <thead>
                  <tr className="text-on-surface-subtle text-[11px]">
                    <th className="py-2 text-left">Tier</th>
                    <th className="py-2">0–3m</th>
                    <th className="py-2">3–6m</th>
                    <th className="py-2">6–12m</th>
                    <th className="py-2">12m+</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline/40">
                  {[
                    { tier: 'Enterprise', vals: [94.2, 95.1, 95.8, 96.4] },
                    { tier: 'Growth', vals: [84.0, 86.5, 89.2, 92.1] },
                    { tier: 'Starter', vals: [68.4, 74.8, 80.1, 85.7] },
                  ].map((row) => (
                    <tr key={row.tier}>
                      <td className="py-3 text-left text-on-surface font-medium">{row.tier}</td>
                      {row.vals.map((v, idx) => {
                        const bg =
                          v >= 92
                            ? 'bg-success/25 text-success'
                            : v >= 85
                              ? 'bg-electric-cyan/20 text-ice-blue'
                              : v >= 78
                                ? 'bg-warning/20 text-warning'
                                : 'bg-error/20 text-error';
                        return (
                          <td key={idx} className="p-1">
                            <div className={`rounded-md py-2 ${bg}`}>{v.toFixed(1)}%</div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] font-mono text-on-surface-subtle">
              Kaplan-Meier hazard peaks at t = 62d for Starter tier (log-rank p &lt; 0.0001).
            </p>
          </div>

          {/* 3. Scatter Plot */}
          <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-title font-semibold text-sm text-on-surface">
                  Support Tickets vs. Monthly Spend
                </h3>
                <p className="text-xs text-on-surface-muted">Bivariate cluster &amp; linear regression fit</p>
              </div>
              <span className="font-mono text-xs text-electric-cyan">r = -0.68</span>
            </div>
            <svg viewBox="0 0 420 175" className="w-full h-[175px]">
              {[30, 75, 120].map((y) => (
                <line key={y} x1="36" x2="395" y1={y} y2={y} stroke="#23354D" strokeDasharray="3 3" strokeOpacity="0.6" />
              ))}
              <line x1="48" y1="30" x2="380" y2="142" stroke="#876BFF" strokeWidth="1.8" className="chart-line-anim" />
              {SCATTER_POINTS.map(([tx, spend], i) => {
                const cx = 36 + (tx / 12) * 355;
                const cy = 152 - (spend / 340) * 128;
                return (
                  <g key={i} className="micro-node" style={{ animationDelay: `${i * 120}ms` }}>
                    <circle cx={cx} cy={cy} r="7" fill="#00D9FF" fillOpacity="0.18" className="halo-pulse" />
                    <circle cx={cx} cy={cy} r="4" fill="#00D9FF" fillOpacity="0.92" />
                  </g>
                );
              })}
              <text x="215" y="169" fill="#A5AEC2" fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono, monospace">
                support_tickets (30d)
              </text>
            </svg>
            <p className="text-[11px] font-mono text-on-surface-subtle">
              Spearman ρ = -0.66, OLS slope = -$42.50/ticket (SE = 3.8, p &lt; 0.0001).
            </p>
          </div>

          {/* 4. Driver Attribution */}
          <div className="glass-panel rounded-xl p-5 flex flex-col justify-between gap-3 tabular-nums">
            <div>
              <h3 className="font-title font-semibold text-sm text-on-surface">
                Driver Attribution (SHAP / EDA)
              </h3>
              <p className="text-xs text-on-surface-muted">Normalized contribution to churned variance</p>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { name: 'billing_switch_flag', val: 0.38, pct: 100, color: 'bg-error' },
                { name: 'support_tickets', val: 0.27, pct: 71, color: 'bg-warning' },
                { name: 'tenure_months', val: 0.19, pct: 50, color: 'bg-electric-cyan' },
                { name: 'nps_score', val: 0.11, pct: 29, color: 'bg-neural-violet' },
              ].map((d) => (
                <div key={d.name} className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-on-surface">{d.name}</span>
                    <span className="text-ice-blue">{d.val.toFixed(2)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-base overflow-hidden">
                    <div className={`h-full rounded-full bar-fill-anim ${d.color}`} style={{ width: `${d.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] font-mono text-on-surface-subtle">
              Mutual information I(X;Y) = 0.44 nats across top 2 predictors.
            </p>
          </div>
        </div>
      </section>

      {/* Key Insights Feed */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="dm-section-title text-3xl text-on-surface">Key Insights</h2>
            <p className="text-xs text-on-surface-muted">Ranked by statistical confidence and revenue impact</p>
          </div>
          <div className="inline-flex gap-1.5">
            {([
              { id: 'all', label: 'All (4)' },
              { id: 'impact', label: 'High Impact (2)' },
              { id: 'anomaly', label: 'Anomalies (2)' },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                  filter === t.id
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'bg-surface-base border border-outline text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleInsights.map((ins, idx) => (
            <article key={ins.id} className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2.5 animate-enter delay-${Math.min(4, idx + 1)}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono">
                  {ins.category === 'impact' ? (
                    <TrendingUp className="w-4 h-4 text-electric-cyan" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-warning" />
                  )}
                  <span className={ins.category === 'impact' ? 'text-electric-cyan' : 'text-warning'}>
                    {ins.category === 'impact' ? 'High Impact' : 'Anomaly'}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-success">{ins.confidence}</span>
              </div>
              <h3 className="font-title font-semibold text-base text-on-surface">{ins.title}</h3>
              <p className="text-xs text-on-surface-muted leading-relaxed">{ins.body}</p>
              <div className="pt-2 border-t border-outline/60 font-mono text-[11px] text-ice-blue">
                Evidence: {ins.evidence}
              </div>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
