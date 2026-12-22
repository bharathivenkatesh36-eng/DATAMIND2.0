import { useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  History,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';

export function AiCleaningView() {
  const {
    navigate,
    cleaningRules,
    snapshots,
    healthScore,
    baseHealthScore,
    acceptCleaningRule,
    skipCleaningRule,
    customizeCleaningRule,
    acceptAllCleaningRules,
    restoreSnapshot,
    showToast,
  } = useWorkspace();

  const [filter, setFilter] = useState<'all' | 'pending' | 'applied'>('all');
  const [expandedRule, setExpandedRule] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [historyOpen, setHistoryOpen] = useState(true);
  const [scanTick, setScanTick] = useState(0);

  const triggerScan = () => setScanTick((n) => n + 1);

  const handleCardSpotlight = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const visibleRules = cleaningRules.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return r.status === 'pending';
    return r.status === 'applied';
  });

  const appliedCount = cleaningRules.filter((r) => r.status === 'applied').length;
  const pendingCount = cleaningRules.filter((r) => r.status === 'pending').length;

  const handleDownloadCsv = () => {
    const csvRows = [
      'customer_id,tenure_months,monthly_spend,support_tickets,plan_tier,churn_flag',
      'CUS-88412,18,249.50,1,Enterprise,0',
      'CUS-88413,36,480.00,0,Enterprise,0',
      'CUS-88419,6,89.00,5,Growth,1',
      'CUS-88424,24,195.25,2,Growth,0',
      'CUS-88431,11,685.00,4,Starter,1',
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `churn_telemetry_cleaned_score_${healthScore}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded cleaned CSV (Health ${healthScore}/100)`);
  };

  return (
    <AppShell
      breadcrumb="3. AI Cleaning"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('data-health')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Data Health</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('analysis-goal')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Continue to Analysis Goal</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </>
      }
    >
      {/* Header Banner */}
      <section className="relative overflow-hidden glass-panel rounded-xl p-6 lg:p-8 hero-atmosphere flex flex-col lg:flex-row lg:items-center justify-between gap-6 animate-enter">
        <div className="hero-scan-beam" aria-hidden="true" />
        <div className="hero-core-glow absolute inset-0" />
        <NeuralCanvas
          variant="cleaning-blackhole"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-2.5 max-w-2xl">
          <div className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
            <span>Nothing Changes Without Your Say-So · 148,920 rows · {cleaningRules.length} rules</span>
          </div>
          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
            AI CLEANING STUDIO
          </h1>
          <p className="text-sm text-on-surface-muted">
            Review the reasoning for each issue DataMind found, then accept, customize the method,
            or skip it.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-elevated border border-outline-luminous text-on-surface text-xs font-medium hover:border-electric-cyan"
          >
            <Download className="w-4 h-4 text-electric-cyan" />
            <span>Download Cleaned CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              acceptAllCleaningRules();
              triggerScan();
            }}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <Sparkles className="w-4 h-4" />
            <span>Accept All Recommended</span>
          </button>
        </div>
      </section>

      {/* Live Health Delta Bar */}
      <section className="glass-panel rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 tabular-nums">
        <div className="flex flex-col gap-3 flex-1 min-w-[260px]">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-success" />
              <div>
                <div className="text-[11px] font-mono text-on-surface-muted">
                  Projected Health Delta
                </div>
                <div className="flex items-center gap-2 font-title font-bold text-xl text-on-surface">
                  <span className="text-on-surface-muted">{baseHealthScore}</span>
                  <ArrowRight className="w-4 h-4 text-electric-cyan" />
                  <span className="text-success">
                    <AnimatedNumber value={healthScore} /> / 100
                  </span>
                  <span className="font-mono text-xs text-electric-cyan">
                    +{healthScore - baseHealthScore} pts applied
                  </span>
                </div>
              </div>
            </div>

            <div className="h-8 w-px bg-outline hidden sm:block" />

            <div>
              <div className="text-[11px] font-mono text-on-surface-muted">Actions Resolved</div>
              <div className="font-mono text-sm font-semibold text-on-surface">
                {appliedCount} of {cleaningRules.length}
              </div>
            </div>
          </div>
          <div className="h-1.5 w-full max-w-md rounded-full bg-surface-base border border-outline overflow-hidden">
            <div
              className="h-full rounded-full health-bar-fill"
              style={{ width: `${Math.min(100, Math.max(0, healthScore))}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {([
            { id: 'all', label: `All (${cleaningRules.length})` },
            { id: 'pending', label: `Pending (${pendingCount})` },
            { id: 'applied', label: `Applied (${appliedCount})` },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                filter === t.id
                  ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                  : 'bg-surface-base border border-outline text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* Cleaning Rules List */}
      <section className="flex flex-col gap-4">
        {visibleRules.map((rule, idx) => {
          const isOpen = expandedRule === rule.id;
          const activeOpt = selectedOptions[rule.id] ?? rule.options[0].id;
          return (
            <article
              key={`${rule.id}-${scanTick}`}
              onMouseMove={handleCardSpotlight}
              className={`glass-panel glass-panel-hover spotlight-card ${
                scanTick > 0 ? 'scan-running' : ''
              } rounded-xl p-5 lg:p-6 flex flex-col gap-4 animate-enter delay-${Math.min(4, idx + 1)}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-ice-blue">Column: {rule.column}</span>
                    <span className="text-on-surface-subtle">·</span>
                    <span className="text-on-surface-muted">{rule.issueType}</span>
                    <span className="text-on-surface-subtle">·</span>
                    <span className="text-success">+{rule.deltaPts} pts</span>
                  </div>
                  <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                    {rule.title}
                  </h2>
                </div>
                <span
                  className={`font-mono text-xs font-medium inline-flex items-center gap-1.5 ${
                    rule.status === 'applied'
                      ? 'text-success'
                      : rule.status === 'skipped'
                        ? 'text-on-surface-subtle'
                        : 'text-warning'
                  }`}
                >
                  {rule.status === 'pending' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-warning animate-neural-pulse" />
                  )}
                  {rule.status === 'applied'
                    ? 'Applied'
                    : rule.status === 'skipped'
                      ? 'Skipped'
                      : 'Pending Review'}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-on-surface-muted leading-relaxed">
                {rule.description}
              </p>

              <div className="rounded-lg bg-surface-base border border-outline p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                <span className="text-electric-cyan">Method: {rule.selectedMethod}</span>
                <div className="flex flex-wrap items-center gap-2 text-on-surface-muted tabular-nums">
                  <span>Before: {rule.beforeText}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-electric-cyan" />
                  <span className="text-success">After: {rule.afterText}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      acceptCleaningRule(rule.id);
                      triggerScan();
                    }}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      rule.status === 'applied'
                        ? 'bg-success/15 text-success border border-success/40'
                        : 'bg-electric-cyan text-on-electric-cyan hover:bg-ice-blue'
                    }`}
                  >
                    {rule.status === 'applied' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>{rule.status === 'applied' ? 'Applied' : 'Accept'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedRule(isOpen ? null : rule.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-xs text-on-surface"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-electric-cyan" />
                    <span>Customize</span>
                  </button>
                  {rule.status !== 'applied' && (
                    <button
                      type="button"
                      onClick={() => {
                        skipCleaningRule(rule.id);
                        triggerScan();
                      }}
                      className="px-3.5 py-2 rounded-lg text-xs text-on-surface-muted hover:text-on-surface transition-colors"
                    >
                      Skip
                    </button>
                  )}
                </div>
              </div>

              {isOpen && (
                <div className="pt-3 border-t border-outline flex flex-col sm:flex-row sm:items-center gap-3">
                  <select
                    value={activeOpt}
                    onChange={(e) =>
                      setSelectedOptions((prev) => ({ ...prev, [rule.id]: e.target.value }))
                    }
                    className="flex-1 rounded-lg bg-surface-base border border-outline text-xs text-on-surface px-3 py-2 focus:outline-none focus:border-electric-cyan"
                  >
                    {rule.options.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} (+{opt.deltaPts} pts)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      customizeCleaningRule(rule.id, activeOpt);
                      setExpandedRule(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue whitespace-nowrap"
                  >
                    Apply Selected Method
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Version History Snapshots */}
      <section className="glass-panel rounded-xl p-5 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setHistoryOpen((o) => !o)}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-electric-cyan" />
            <h3 className="text-sm font-semibold text-on-surface">
              Version History ({snapshots.length} Snapshots)
            </h3>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-on-surface-muted transition-transform ${
              historyOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {historyOpen && (
          <div className="flex flex-col divide-y divide-outline/60 tabular-nums">
            {snapshots.map((snap, idx) => (
              <div
                key={snap.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono">
                  <span className="text-electric-cyan font-semibold">{snap.version}</span>
                  <span className="text-on-surface">{snap.label}</span>
                  <span className="text-on-surface-subtle">·</span>
                  <span className="text-on-surface-muted">
                    Health {snap.score}/100 ({snap.delta >= 0 ? `+${snap.delta}` : snap.delta})
                  </span>
                  <span className="text-on-surface-subtle">·</span>
                  <span className="text-on-surface-muted">
                    {snap.rows.toLocaleString()} rows
                  </span>
                </div>
                {idx === 0 ? (
                  <span className="font-mono text-[11px] text-success">Current Active</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => restoreSnapshot(snap.id)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-ice-blue hover:text-electric-cyan"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restore</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
