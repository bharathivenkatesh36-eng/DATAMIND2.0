import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  Calendar,
  Check,
  Compass,
  Lightbulb,
  MessageSquareText,
  Package,
  Rocket,
  Tag,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { ANALYSIS_GOALS, NEURAL_CORE_IMAGE } from '../data/mockWorkspace';
import type { GoalId } from '../types';

const GOAL_ICONS: Record<Exclude<GoalId, 'custom'>, typeof TrendingUp> = {
  trends: TrendingUp,
  problems: AlertTriangle,
  products: Package,
  customers: Users,
  performance: Zap,
  predict: Target,
  complete: Compass,
};

export function AnalysisGoalView() {
  const {
    navigate,
    selectedGoal,
    setSelectedGoal,
    executionBehavior,
    setExecutionBehavior,
    customQuestion,
    setCustomQuestion,
    healthScore,
    activeProject,
    askAnalyst,
  } = useWorkspace();

  const exploreGoals = ANALYSIS_GOALS.filter((g) => g.group === 'explore');
  const actionGoals = ANALYSIS_GOALS.filter((g) => g.group === 'action');

  const handleContinue = () => {
    if (selectedGoal === 'custom' && customQuestion.trim()) {
      void askAnalyst(customQuestion);
      return;
    }
    navigate('goal-dashboard');
  };

  return (
    <AppShell
      breadcrumb="4. Analysis Goal"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('ai-cleaning')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: AI Cleaning</span>
          </button>
          <button
            type="button"
            onClick={handleContinue}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Open Goal Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </>
      }
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-outline-luminous bg-midnight-bg hero-atmosphere p-6 lg:p-8 animate-enter">
        <div className="hero-scan-beam" aria-hidden="true" />
        <img
          src={NEURAL_CORE_IMAGE}
          alt="Neural core visualization"
          referrerPolicy="no-referrer"
          className="hidden md:block absolute right-0 top-0 h-full w-[48%] object-cover object-right opacity-35 mix-blend-screen pointer-events-none animate-float"
        />
        <div className="hero-core-glow absolute inset-0" />
        <NeuralCanvas
          variant="brain-network"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight-bg via-midnight-bg/85 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Tell DataMind What Matters To You · 148,606 cleaned rows · 12 cols</span>
            </span>
            <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
              WHAT DO YOU WANT TO DISCOVER?
            </h1>
            <p className="text-sm sm:text-[15px] text-on-surface-muted">
              Your choice shapes which columns, charts, and statistics DataMind prioritizes — no
              irrelevant visualizations.
            </p>
          </div>

          <div className="glass-chip rounded-xl border border-outline p-2 flex flex-col gap-1.5 shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted px-2">
              Execution Behavior
            </span>
            <div className="inline-flex p-0.5 rounded-lg bg-surface-base border border-outline">
              <button
                type="button"
                onClick={() => setExecutionBehavior('exact')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  executionBehavior === 'exact'
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>Exact Request</span>
              </button>
              <button
                type="button"
                onClick={() => setExecutionBehavior('ai-analyst')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  executionBehavior === 'ai-analyst'
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                <span>AI Analyst</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dataset Analysis Summary Banner */}
      <section className="glass-panel rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-on-surface">
            <Rocket className="w-4 h-4 text-electric-cyan" />
            <span>
              DataMind analyzed {activeProject.dataset} · 148,606 rows · 12 columns
            </span>
          </div>
          <span className="font-mono text-xs text-success">
            Health Score: {healthScore} / 100
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { icon: Calendar, label: 'Date / Time Columns', values: 'billing_cycle, updated_at' },
            { icon: Tag, label: 'Numerical Metrics', values: 'monthly_spend, tenure_months, support_tickets' },
            { icon: Package, label: 'Categories', values: 'plan_tier, region, payment_method' },
            { icon: Target, label: 'Potential Targets', values: 'churned, nps_score' },
          ].map((col) => {
            const Icon = col.icon;
            return (
              <div key={col.label} className="rounded-lg bg-surface-base border border-outline p-3">
                <div className="flex items-center gap-1.5 text-on-surface-muted text-[11px] mb-1">
                  <Icon className="w-3.5 h-3.5 text-electric-cyan" />
                  <span>{col.label}</span>
                </div>
                <div className="font-mono text-on-surface text-[11px] truncate">{col.values}</div>
              </div>
            );
          })}
        </div>

        <div className="flex items-start gap-2 text-xs text-ice-blue">
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-electric-cyan" />
          <p>
            Based on these characteristics, DataMind recommends{' '}
            <strong className="text-on-surface">Understand Customers</strong> and{' '}
            <strong className="text-on-surface">Predict the Future</strong>.
          </p>
        </div>
      </section>

      {/* Explore Section */}
      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="dm-section-title text-3xl text-on-surface">Explore</h2>
            <p className="text-xs text-on-surface-muted">Understand what&apos;s happening in your data</p>
          </div>
          <span className="font-mono text-xs text-on-surface-subtle">4 modules</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {exploreGoals.map((goal, idx) => {
            const Icon = GOAL_ICONS[goal.id as Exclude<GoalId, 'custom'>];
            const selected = selectedGoal === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => setSelectedGoal(goal.id)}
                className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-3 text-left transition-all animate-enter delay-${Math.min(4, idx + 1)} ${
                  selected ? 'border-electric-cyan ring-1 ring-electric-cyan/50 bg-surface-highest/60' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-lg bg-surface-base border border-outline-luminous flex items-center justify-center">
                    <Icon className="w-4 h-4 text-electric-cyan" />
                  </div>
                  <div className="flex items-center gap-2">
                    {goal.recommended && (
                      <span className="font-mono text-[10px] text-success">Recommended</span>
                    )}
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-electric-cyan text-on-electric-cyan flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="font-title font-semibold text-base text-on-surface">
                    {goal.title}
                  </h3>
                  <p className="text-xs text-ice-blue">{goal.question}</p>
                  <p className="text-xs text-on-surface-muted leading-relaxed pt-1">
                    {goal.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Take Action Section */}
      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="dm-section-title text-3xl text-on-surface">Take Action</h2>
            <p className="text-xs text-on-surface-muted">Turn findings into decisions</p>
          </div>
          <span className="font-mono text-xs text-on-surface-subtle">3 modules</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {actionGoals.map((goal, idx) => {
            const Icon = GOAL_ICONS[goal.id as Exclude<GoalId, 'custom'>];
            const selected = selectedGoal === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => setSelectedGoal(goal.id)}
                className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-3 text-left transition-all animate-enter delay-${Math.min(4, idx + 1)} ${
                  selected ? 'border-electric-cyan ring-1 ring-electric-cyan/50 bg-surface-highest/60' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 rounded-lg bg-surface-base border border-outline-luminous flex items-center justify-center">
                    <Icon className="w-4 h-4 text-electric-cyan" />
                  </div>
                  <div className="flex items-center gap-2">
                    {goal.recommended && (
                      <span className="font-mono text-[10px] text-success">Recommended</span>
                    )}
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-electric-cyan text-on-electric-cyan flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="font-title font-semibold text-base text-on-surface">
                    {goal.title}
                  </h3>
                  <p className="text-xs text-ice-blue">{goal.question}</p>
                  <p className="text-xs text-on-surface-muted leading-relaxed pt-1">
                    {goal.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Ask DataMind Custom Question */}
      <section className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareText className="w-5 h-5 text-electric-cyan" />
          <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">Ask DataMind</h2>
          <span className="font-mono text-xs text-on-surface-muted">
            · Free-form questions answered from your data
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={customQuestion}
            onChange={(e) => {
              setCustomQuestion(e.target.value);
              if (e.target.value.trim()) setSelectedGoal('custom');
            }}
            placeholder="e.g., Why did churn spike in November among annual subscribers?"
            className="flex-1 px-4 py-2.5 rounded-lg bg-surface-base border border-outline text-sm text-on-surface placeholder-on-surface-subtle focus:outline-none focus:border-electric-cyan"
          />
          <button
            type="button"
            onClick={() => {
              if (customQuestion.trim()) {
                void askAnalyst(customQuestion);
              } else {
                navigate('goal-dashboard');
              }
            }}
            className="cta-glow inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue whitespace-nowrap shrink-0"
          >
            <span>Analyze Question</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-on-surface-subtle">
          DataMind maps your question to relevant columns and opens the tailored analytical view.
        </p>
      </section>
    </AppShell>
  );
}
