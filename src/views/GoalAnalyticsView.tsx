import { useState } from 'react';
import { ArrowLeft, ArrowRight, Brain, Microscope, Target, TrendingUp } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { ANALYSIS_GOALS } from '../data/mockWorkspace';

const FORECAST_DATA: Record<'30D' | '90D' | 'Q4+Forecast', { labels: string[]; observed: number[]; baseline: number[] }> = {
  '30D': {
    labels: ['Nov 1', 'Nov 8', 'Nov 15', 'Nov 18', 'Nov 24', 'Dec 1'],
    observed: [9.2, 10.4, 12.1, 14.8, 11.6, 10.2],
    baseline: [9.0, 9.1, 9.2, 9.3, 9.2, 9.1],
  },
  '90D': {
    labels: ['Sep', 'Oct 1', 'Oct 18', 'Nov 1', 'Nov 18', 'Dec'],
    observed: [7.4, 8.2, 9.1, 10.6, 14.8, 10.4],
    baseline: [7.5, 7.8, 8.0, 8.4, 8.7, 8.6],
  },
  'Q4+Forecast': {
    labels: ['Oct', 'Nov 1', 'Nov 18', 'Dec', 'Jan (F)', 'Feb (F)', 'Mar (F)'],
    observed: [8.2, 10.6, 14.8, 10.4, 9.6, 9.0, 8.6],
    baseline: [8.0, 8.4, 8.9, 9.2, 8.8, 8.5, 8.2],
  },
};

export function GoalAnalyticsView() {
  const {
    navigate,
    selectedGoal,
    setSelectedGoal,
    executionBehavior,
    setExecutionBehavior,
  } = useWorkspace();

  const [horizon, setHorizon] = useState<'30D' | '90D' | 'Q4+Forecast'>('Q4+Forecast');
  const activeGoal =
    ANALYSIS_GOALS.find((g) => g.id === selectedGoal) ?? ANALYSIS_GOALS[0];

  const series = FORECAST_DATA[horizon];
  const w = 640;
  const h = 220;
  const padX = 40;
  const padY = 24;
  const xOf = (i: number) => padX + (i / (series.labels.length - 1)) * (w - padX * 2);
  const yOf = (v: number) => h - padY - ((v - 6) / 10) * (h - padY * 2);

  const obsPath = series.observed.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(v)}`).join(' ');
  const obsArea = `${obsPath} L ${xOf(series.observed.length - 1)} ${h - padY} L ${xOf(0)} ${h - padY} Z`;
  const basePath = series.baseline.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(v)}`).join(' ');

  return (
    <AppShell
      breadcrumb="Goal Dashboard"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('analysis-goal')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Analysis Goals</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('insights')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Continue to Insights</span>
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
          variant="radar-lock"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('analysis-goal')}
              className="inline-flex items-center gap-2 text-xs font-mono text-electric-cyan hover:text-ice-blue"
            >
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Goals · {activeGoal.title}</span>
            </button>

            <div className="inline-flex p-0.5 rounded-lg bg-surface-base border border-outline">
              <button
                type="button"
                onClick={() => setExecutionBehavior('exact')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-medium ${
                  executionBehavior === 'exact'
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'text-on-surface-muted'
                }`}
              >
                <Target className="w-3 h-3" /> Exact Request
              </button>
              <button
                type="button"
                onClick={() => setExecutionBehavior('ai-analyst')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-medium ${
                  executionBehavior === 'ai-analyst'
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'text-on-surface-muted'
                }`}
              >
                <Brain className="w-3 h-3" /> AI Analyst
              </button>
            </div>
          </div>

          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow max-w-3xl">
            {activeGoal.dashboardTitle}
          </h1>
          <p className="text-sm text-on-surface-muted max-w-2xl">{activeGoal.subtitle}</p>

          {/* Goal Switcher */}
          <div className="flex flex-wrap gap-2 pt-1">
            {ANALYSIS_GOALS.filter((g) => ['trends', 'problems', 'products', 'customers', 'complete'].includes(g.id)).map(
              (g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGoal(g.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    activeGoal.id === g.id
                      ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                      : 'bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {g.title}
                </button>
              ),
            )}
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {activeGoal.kpis.map((kpi, idx) => (
          <div key={kpi.label} className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2 animate-enter delay-${Math.min(4, idx + 1)}`}>
            <span className="text-xs text-on-surface-muted">{kpi.label}</span>
            <div className="font-title font-bold text-3xl text-on-surface">{kpi.value}</div>
            <span className="font-mono text-[11px] text-ice-blue">{kpi.note}</span>
          </div>
        ))}
      </section>

      {/* Chart + Variance Decomposition */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Observed Trajectory &amp; 90-Day Forecast
              </h2>
              <p className="text-xs text-on-surface-muted mt-1">
                Decomposed trendline with seasonal confidence band · Nov spike +3.4x inflection
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-surface-base border border-outline">
              {(['30D', '90D', 'Q4+Forecast'] as const).map((hKey) => (
                <button
                  key={hKey}
                  type="button"
                  onClick={() => setHorizon(hKey)}
                  className={`px-3 py-1 rounded-md font-mono text-[11px] whitespace-nowrap ${
                    horizon === hKey
                      ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {hKey}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[220px] min-w-[420px]">
              <defs>
                <linearGradient id="goalFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[8, 10, 12, 14].map((tick) => (
                <g key={tick}>
                  <line
                    x1={padX}
                    x2={w - padX}
                    y1={yOf(tick)}
                    y2={yOf(tick)}
                    stroke="#23354D"
                    strokeDasharray="4 4"
                    strokeOpacity="0.6"
                  />
                  <text
                    x={padX - 8}
                    y={yOf(tick) + 4}
                    textAnchor="end"
                    fill="#758198"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {tick}%
                  </text>
                </g>
              ))}
              <path d={obsArea} fill="url(#goalFill)" />
              <path key={`base-${horizon}`} d={basePath} fill="none" stroke="#876BFF" strokeWidth="2" className="chart-line-anim" />
              <path key={`obs-${horizon}`} d={obsPath} fill="none" stroke="#00D9FF" strokeWidth="2.5" className="animate-chart-line" />
              {series.labels.map((label, i) => (
                <g key={label}>
                  {i === series.labels.length - 1 && (
                    <circle cx={xOf(i)} cy={yOf(series.observed[i])} r="8" fill="none" stroke="#00D9FF" strokeWidth="1.5" className="animate-beacon" />
                  )}
                  <circle cx={xOf(i)} cy={yOf(series.observed[i])} r="4" fill="#00D9FF" />
                  <text
                    x={xOf(i)}
                    y={h - 4}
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
          <div className="flex flex-wrap items-center gap-5 text-xs font-mono text-on-surface-muted">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-electric-cyan inline-block" /> Observed Signal
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-neural-violet inline-block" /> Baseline / Forecast
            </span>
          </div>
        </div>

        <div className="xl:col-span-4 glass-panel rounded-xl p-5 lg:p-6 flex flex-col justify-between gap-4 tabular-nums">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Variance Decomposition
              </h2>
              <span className="font-mono text-xs text-electric-cyan">STL</span>
            </div>
            {[
              { label: 'Billing Switch Shock', pct: 46, color: 'bg-error' },
              { label: 'Q4 Seasonality', pct: 28, color: 'bg-electric-cyan' },
              { label: 'Ticket Escalations', pct: 17, color: 'bg-warning' },
              { label: 'Residual Noise', pct: 9, color: 'bg-neural-violet' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface">{item.label}</span>
                  <span className="font-mono text-ice-blue">{item.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-surface-base overflow-hidden">
                  <div className={`h-full rounded-full bar-fill-anim ${item.color}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="font-mono text-[11px] text-on-surface-subtle pt-3 border-t border-outline">
            Residual white-noise Ljung-Box Q = 11.4 (p = 0.49).
          </p>
        </div>
      </section>

      {/* In-Depth Diagnostic Analysis */}
      <section className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Microscope className="w-5 h-5 text-electric-cyan" />
            <h2 className="dm-section-title text-3xl text-on-surface">
              In-Depth Diagnostic Analysis
            </h2>
          </div>
          <span className="font-mono text-xs text-success">94% Diagnostic Confidence</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              kicker: 'Root-Cause Signal',
              title: 'Annual-to-Monthly Downgrades',
              body: 'Hazard ratio HR = 3.42 (95% CI [2.98, 3.91]), p = 1.9e-10 across 18,420 switchers.',
            },
            {
              kicker: 'Leading Indicator',
              title: '21-Day Ticket Precursor',
              body: 'Cross-correlation peak at lag k = -21d (r = -0.68, Granger F = 19.4, p < 0.0001).',
            },
            {
              kicker: 'Recommended Action',
              title: 'Proactive Renewal Guardrail',
              body: 'Uplift simulation projects -2.8pp churn reduction (NNT = 11.4, expected ROI 6.2x).',
            },
          ].map((card, idx) => (
            <div key={card.title} className={`rounded-lg bg-surface-base border border-outline p-4 space-y-1.5 animate-enter delay-${Math.min(4, idx + 1)}`}>
              <div className="font-mono text-[11px] text-electric-cyan">{card.kicker}</div>
              <h3 className="font-title font-semibold text-sm text-on-surface">{card.title}</h3>
              <p className="text-xs text-on-surface-muted leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="rounded-lg bg-surface-elevated/60 border border-outline-luminous p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
              <TrendingUp className="w-4 h-4 text-success" />
              <span>Business Stakeholder Summary</span>
            </div>
            <p className="text-xs text-on-surface-muted max-w-3xl leading-relaxed">
              Prioritizing annual-renewal lock-ins for billing switchers and automated CS escalation
              at 3+ support tickets addresses 74% of preventable Q1 churn without across-the-board
              discounting.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-success whitespace-nowrap shrink-0 tabular-nums">
            +$120.6k/mo recovery
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
          <div className="rounded-lg bg-surface-base border border-outline px-3 py-2.5">
            <div className="text-on-surface-subtle text-[10px]">VIF (Max Collinearity)</div>
            <div className="text-on-surface mt-0.5">1.84 (Clean)</div>
          </div>
          <div className="rounded-lg bg-surface-base border border-outline px-3 py-2.5">
            <div className="text-on-surface-subtle text-[10px]">KS-Stat / Drift</div>
            <div className="text-on-surface mt-0.5">D = 0.042 (p = 0.31)</div>
          </div>
          <div className="rounded-lg bg-surface-base border border-outline px-3 py-2.5">
            <div className="text-on-surface-subtle text-[10px]">Log-Loss / Brier</div>
            <div className="text-on-surface mt-0.5">0.218 / 0.064</div>
          </div>
          <div className="rounded-lg bg-surface-base border border-outline px-3 py-2.5">
            <div className="text-on-surface-subtle text-[10px]">SHAP Top Interaction</div>
            <div className="text-ice-blue mt-0.5">switch × tickets (+0.19)</div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
