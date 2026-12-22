import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Play,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { ML_ALGORITHMS } from '../data/mockWorkspace';

export function MlLaboratoryView() {
  const {
    navigate,
    setSelectedModel,
    hyperparams,
    updateHyperparams,
    features,
    toggleFeature,
    autoPilotObjective,
    setAutoPilotObjective,
    showToast,
    mode,
  } = useWorkspace();

  const [labMode, setLabMode] = useState<'autopilot' | 'expert'>('expert');
  const [branchFilter, setBranchFilter] = useState<'all' | 'supervised' | 'unsupervised'>('all');
  const [runningAuto, setRunningAuto] = useState(false);

  const visibleAlgos = ML_ALGORITHMS.filter(
    (a) => branchFilter === 'all' || a.branch === branchFilter,
  );
  const supervised = visibleAlgos.filter((a) => a.branch === 'supervised');
  const unsupervised = visibleAlgos.filter((a) => a.branch === 'unsupervised');

  const handleRunAutoPilot = () => {
    setRunningAuto(true);
    showToast('Auto-Pilot ML benchmarking 4 candidate pipelines...');
    window.setTimeout(() => {
      setRunningAuto(false);
      showToast('Auto-Pilot complete: XGBoost Classifier selected (0.941 AUC)');
    }, 900);
  };

  return (
    <AppShell
      breadcrumb="ML Laboratory"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('insights')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Insights</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(mode === 'business' ? 'predictions-business' : 'predictions')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Continue to Predictions</span>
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
          variant="ml-reactor"
          activeKey={labMode}
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <span className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Dual-Mode Intelligence Studio · Automated Auto-Pilot &amp; Expert Tuning</span>
            </span>
            <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
              MACHINE LEARNING LABORATORY
            </h1>
            <p className="text-sm text-on-surface-muted">
              Operate in Expert Tuning for full algorithm selection, hyperparameter control, and
              feature engineering — or switch to Auto-Pilot ML for automated pipeline execution.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-surface-base border border-outline shrink-0">
            <button
              type="button"
              onClick={() => {
                setLabMode('autopilot');
                navigate('autopilot-hub');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap ${
                labMode === 'autopilot'
                  ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto-Pilot ML</span>
            </button>
            <button
              type="button"
              onClick={() => setLabMode('expert')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap ${
                labMode === 'expert'
                  ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Expert Tuning</span>
            </button>
          </div>
        </div>
      </section>

      {/* Auto-Pilot Pipeline Banner */}
      <section className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="dm-section-title text-3xl text-on-surface">
              Goal-Driven Auto-Pilot Pipeline
            </h2>
            <p className="font-mono text-xs text-on-surface-muted mt-0.5">
              Auto-selected Supervised Churn Engine · 48,920 records analyzed ·{' '}
              <span className="text-success">Trained &amp; Ready</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRunAutoPilot}
              disabled={runningAuto}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-elevated border border-outline-luminous text-xs font-medium text-on-surface hover:border-electric-cyan disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5 text-electric-cyan" />
              <span>{runningAuto ? 'Running...' : 'Execute Auto-Pilot'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('autopilot-hub')}
              className="cta-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
            >
              <span>Open Auto-Pilot Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            { id: 'churn', label: 'Predict Customer Churn', icon: ShieldCheck },
            { id: 'ltv', label: 'Forecast Account Value', icon: TrendingUp },
            { id: 'segments', label: 'Discover Customer Segments', icon: Sparkles },
          ] as const).map((obj) => {
            const Icon = obj.icon;
            return (
              <button
                key={obj.id}
                type="button"
                onClick={() => setAutoPilotObjective(obj.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  autoPilotObjective === obj.id
                    ? 'bg-surface-highest border-electric-cyan text-ice-blue'
                    : 'bg-surface-base border-outline text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-electric-cyan" />
                <span>{obj.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
          {[
            { step: '01 · Dataset Scan', title: 'Schema & Signal Audit', desc: '48,920 rows · 24 signals · 99.4% complete' },
            { step: '02 · Auto-Routing', title: 'Supervised Path Chosen', desc: 'High-precision retention classification' },
            { step: '03 · Auto-Training', title: '4 Models Benchmarked', desc: 'Cross-validated top performer in 14.2s' },
            { step: '04 · Ready', title: 'Executive Hub Synced', desc: 'Plain-language forecasts ready for review' },
          ].map((s, idx) => (
            <div key={s.step} className={`rounded-lg bg-surface-base border border-outline p-3.5 flex flex-col gap-1 animate-enter delay-${Math.min(4, idx + 1)}`}>
              <div className="flex items-center justify-between font-mono text-[11px] text-electric-cyan">
                <span>{s.step}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-success" />
              </div>
              <div className="font-semibold text-on-surface">{s.title}</div>
              <div className="text-on-surface-muted">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1.5">
          {([
            { id: 'all', label: 'All Branches (8)' },
            { id: 'supervised', label: 'Supervised Learning (5)' },
            { id: 'unsupervised', label: 'Unsupervised Clustering (3)' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBranchFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                branchFilter === tab.id
                  ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                  : 'bg-surface-base border border-outline text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-on-surface-subtle">
          Select any algorithm card to launch training
        </span>
      </div>

      {/* Supervised Algorithms */}
      {supervised.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="dm-section-title text-3xl text-on-surface">
                Supervised Learning Branch
              </h2>
              <p className="text-xs text-on-surface-muted">
                Labeled target prediction · Target: churn_90d
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 tabular-nums">
            {supervised.map((algo, idx) => (
              <button
                key={algo.id}
                type="button"
                onClick={() => {
                  setSelectedModel(algo.id);
                  navigate('ml-training');
                }}
                className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col justify-between gap-4 text-left h-full animate-enter delay-${Math.min(4, idx + 1)}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-on-surface-muted">{algo.kind}</span>
                    <span className="text-electric-cyan font-semibold">{algo.metric}</span>
                  </div>
                  <h3 className="font-title font-semibold text-base text-on-surface">
                    {algo.name}
                  </h3>
                  <p className="text-xs text-on-surface-muted leading-relaxed">
                    {algo.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-outline flex items-center justify-between text-xs font-mono">
                  <span className="text-success">{algo.tag}</span>
                  <span className="text-electric-cyan inline-flex items-center gap-1">
                    {algo.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Unsupervised Algorithms */}
      {unsupervised.length > 0 && (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="dm-section-title text-3xl text-on-surface">Unsupervised Branch</h2>
            <p className="text-xs text-on-surface-muted">Latent cohort discovery · Unlabeled</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
            {unsupervised.map((algo, idx) => (
              <button
                key={algo.id}
                type="button"
                onClick={() => {
                  setSelectedModel(algo.id);
                  navigate('ml-training');
                }}
                className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col justify-between gap-4 text-left h-full animate-enter delay-${Math.min(4, idx + 1)}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-on-surface-muted">{algo.kind}</span>
                    <span className="text-neural-violet font-semibold">{algo.metric}</span>
                  </div>
                  <h3 className="font-title font-semibold text-base text-on-surface">
                    {algo.name}
                  </h3>
                  <p className="text-xs text-on-surface-muted leading-relaxed">
                    {algo.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-outline flex items-center justify-between text-xs font-mono">
                  <span className="text-ice-blue">{algo.tag}</span>
                  <span className="text-electric-cyan inline-flex items-center gap-1">
                    {algo.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Split: Hyperparameters + Feature Engineering */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 tabular-nums">
        <div className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
              Hyperparameter Tuning
            </h2>
            <span className="font-mono text-xs text-on-surface-muted">Manual override</span>
          </div>
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between font-mono">
              <span className="text-on-surface-muted">Learning Rate (η)</span>
              <span className="text-electric-cyan">{hyperparams.learningRate.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="0.30"
              step="0.01"
              value={hyperparams.learningRate}
              onChange={(e) => updateHyperparams({ learningRate: Number(e.target.value) })}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between font-mono">
              <span className="text-on-surface-muted">Max Tree Depth</span>
              <span className="text-electric-cyan">{hyperparams.maxDepth}</span>
            </div>
            <input
              type="range"
              min="2"
              max="12"
              step="1"
              value={hyperparams.maxDepth}
              onChange={(e) => updateHyperparams({ maxDepth: Number(e.target.value) })}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex justify-between font-mono">
              <span className="text-on-surface-muted">L2 Regularization (λ)</span>
              <span className="text-electric-cyan">{hyperparams.l2Reg.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={hyperparams.l2Reg}
              onChange={(e) => updateHyperparams({ l2Reg: Number(e.target.value) })}
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline">
            <select
              value={hyperparams.cvFolds}
              onChange={(e) =>
                updateHyperparams({
                  cvFolds: e.target.value as typeof hyperparams.cvFolds,
                })
              }
              className="rounded-lg bg-surface-base border border-outline text-xs text-on-surface px-3 py-1.5"
            >
              <option>5-Fold Stratified CV</option>
              <option>10-Fold Stratified CV</option>
              <option>3-Fold Rapid Sweep</option>
            </select>
            <button
              type="button"
              onClick={() => showToast('Hyperparameters locked for training')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Lock Hyperparameters</span>
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 lg:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-electric-cyan" />
                <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                  Feature Engineering
                </h2>
              </div>
              <span className="font-mono text-xs text-electric-cyan">
                {features.filter((f) => f.active).length} / {features.length} Active
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {features.map((feat) => (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => toggleFeature(feat.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border font-mono text-xs transition-colors ${
                    feat.active
                      ? 'bg-surface-highest border-electric-cyan/60 text-ice-blue'
                      : 'bg-surface-base border-outline text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  <span className="truncate">{feat.label}</span>
                  {feat.active && <Check className="w-3.5 h-3.5 text-success shrink-0 ml-2" />}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-outline text-xs">
            <span className="font-mono text-success">Zero target leakage verified</span>
            <button
              type="button"
              onClick={() =>
                showToast(`Rebuilt feature matrix (${features.filter((f) => f.active).length} active signals)`)
              }
              className="inline-flex items-center gap-1.5 text-electric-cyan hover:text-ice-blue font-mono"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Rebuild Matrix</span>
            </button>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
