import { useState } from 'react';
import { ArrowLeft, ArrowRight, Play, SlidersHorizontal } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { ML_ALGORITHMS } from '../data/mockWorkspace';
import type { MlModelId } from '../types';

const MODEL_TABS: { id: MlModelId; label: string }[] = [
  { id: 'xgboost', label: 'XGBoost' },
  { id: 'gb-regressor', label: 'GB Regressor' },
  { id: 'kmeans', label: 'K-Means' },
  { id: 'dbscan', label: 'DBSCAN' },
];

export function MlTrainingView() {
  const {
    navigate,
    selectedModel,
    setSelectedModel,
    hyperparams,
    updateHyperparams,
    showToast,
    addActivity,
  } = useWorkspace();

  const [epoch, setEpoch] = useState(142);
  const [training, setTraining] = useState(false);
  const [runBoost, setRunBoost] = useState(0);

  const algo =
    ML_ALGORITHMS.find((a) => a.id === selectedModel) ?? ML_ALGORITHMS[0];

  const auc = Math.min(0.972, algo.baseAuc + runBoost * 0.004 + (hyperparams.maxDepth - 6) * 0.0015);
  const f1 = Math.min(0.938, algo.baseF1 + runBoost * 0.005);
  const loss = Math.max(0.168, algo.baseLoss - runBoost * 0.009);
  const latency = Math.max(0.4, algo.baseLatency + (hyperparams.nEstimators - 240) * 0.002);

  const handleRunEpoch = () => {
    setTraining(true);
    window.setTimeout(() => {
      setEpoch((e) => e + 15);
      setRunBoost((b) => Math.min(4, b + 1));
      setTraining(false);
      addActivity('Model trained', `${algo.name} (${auc.toFixed(3)} AUC)`, 'cyan');
      showToast(`Epoch completed: ${algo.name} converged at ${loss.toFixed(3)} log-loss`);
    }, 650);
  };

  const trainCurve = [0.68, 0.51, 0.40, 0.32, 0.26, 0.22, 0.20, Math.max(0.14, loss - 0.025)];
  const valCurve = [0.69, 0.53, 0.43, 0.35, 0.29, 0.25, 0.23, loss];
  const w = 560;
  const h = 210;
  const padX = 40;
  const padY = 22;
  const xOf = (i: number) => padX + (i / (trainCurve.length - 1)) * (w - padX * 2);
  const yOf = (v: number) => h - padY - ((0.75 - v) / 0.65) * (h - padY * 2);
  const toPath = (arr: number[]) =>
    arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${h - padY - (h - padY * 2) + (yOf(v) - padY)}`).join(' ');

  return (
    <AppShell
      breadcrumb={`Training · ${algo.name}`}
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('ml-lab')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: ML Laboratory</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('predictions')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Open Predictive Simulator</span>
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
          variant="training-canyon"
          activeKey={selectedModel}
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('ml-lab')}
              className="inline-flex items-center gap-2 text-xs font-mono text-electric-cyan hover:text-ice-blue"
            >
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>ML Laboratory · {algo.branch === 'supervised' ? 'Supervised' : 'Unsupervised'}</span>
            </button>
            <div className="inline-flex p-0.5 rounded-lg bg-surface-base border border-outline">
              {MODEL_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedModel(t.id);
                    setRunBoost(0);
                  }}
                  className={`px-3 py-1 rounded-md font-mono text-[11px] whitespace-nowrap ${
                    selectedModel === t.id
                      ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
            {algo.name.toUpperCase()}
          </h1>
          <p className="text-sm text-on-surface-muted max-w-2xl">
            Configure hyperparameters, run 5-fold stratified cross-validation, and inspect
            convergence &amp; confusion diagnostics.
          </p>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {[
          { label: 'VALIDATION ROC-AUC', value: auc.toFixed(3), note: '5-fold stratified CV' },
          { label: 'F1 MACRO SCORE', value: f1.toFixed(3), note: 'Precision 0.91 · Recall 0.87' },
          { label: 'LOG-LOSS / CONVERGENCE', value: loss.toFixed(3), note: `Early stop @ epoch ${epoch}` },
          { label: 'TRAINING LATENCY', value: `${latency.toFixed(2)}s`, note: '184,210 rows processed' },
        ].map((k, idx) => (
          <div key={k.label} className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2 animate-enter delay-${Math.min(4, idx + 1)}`}>
            <span className="font-mono text-[11px] text-on-surface-muted">{k.label}</span>
            <div className="font-title font-bold text-3xl text-electric-cyan">{k.value}</div>
            <span className="font-mono text-[11px] text-on-surface-subtle">{k.note}</span>
          </div>
        ))}
      </section>

      {/* Hyperparameter Studio + Convergence Curve */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 tabular-nums">
        <div className="xl:col-span-4 glass-panel rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-electric-cyan" />
                <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                  Hyperparameter Studio
                </h2>
              </div>
              <span className="font-mono text-[11px] text-success inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-neural-pulse" />
                Live
              </span>
            </div>

            <label className="flex flex-col gap-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">n_estimators</span>
                <span className="text-electric-cyan">{hyperparams.nEstimators}</span>
              </div>
              <input
                type="range"
                min="80"
                max="500"
                step="20"
                value={hyperparams.nEstimators}
                onChange={(e) => updateHyperparams({ nEstimators: Number(e.target.value) })}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">max_depth</span>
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

            <label className="flex flex-col gap-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">learning_rate</span>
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
          </div>

          <button
            type="button"
            disabled={training}
            onClick={handleRunEpoch}
            className="cta-glow w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue disabled:opacity-60"
          >
            <Play className="w-4 h-4" />
            <span>{training ? 'Training Epoch...' : 'Run Training Epoch'}</span>
          </button>
        </div>

        <div className="xl:col-span-8 glass-panel rounded-xl p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Training vs. Validation Convergence
              </h2>
              <p className="text-xs text-on-surface-muted mt-0.5">
                Log-loss decay across {epoch} boosting iterations · Zero overfitting gap
              </p>
            </div>
            <div className="flex items-center gap-4 font-mono text-[11px] text-on-surface-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-electric-cyan inline-block" /> Train
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-neural-violet inline-block" /> Validation
              </span>
            </div>
          </div>

          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[210px]">
            {[0.2, 0.4, 0.6].map((val) => (
              <line
                key={val}
                x1={padX}
                x2={w - padX}
                y1={yOf(val)}
                y2={yOf(val)}
                stroke="#23354D"
                strokeDasharray="4 4"
                strokeOpacity="0.6"
              />
            ))}
            <path key={`val-${selectedModel}-${runBoost}`} d={toPath(valCurve)} fill="none" stroke="#876BFF" strokeWidth="2.2" className="chart-line-anim" />
            <path key={`train-${selectedModel}-${runBoost}`} d={toPath(trainCurve)} fill="none" stroke="#00D9FF" strokeWidth="2.6" className="animate-chart-line" />
            {[0, 20, 40, 60, 80, 100, 120, epoch].map((ep, i) => (
              <text
                key={i}
                x={xOf(i)}
                y={h - 4}
                textAnchor="middle"
                fill="#A5AEC2"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {ep}
              </text>
            ))}
          </svg>

          <div className="pt-3 border-t border-outline text-xs text-on-surface-muted">
            <span className="text-success font-mono font-semibold">Evaluation Diagnostics: </span>
            True Positive Rate 87.4% · False Positive Rate 6.1% · Top split features:{' '}
            <span className="font-mono text-ice-blue">
              billing_switch_flag, contract_tier, support_tickets_30d
            </span>
            .
          </div>
        </div>
      </section>
    </AppShell>
  );
}
