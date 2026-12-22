import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  GitBranch,
  Shield,
  Sparkles,
  TrendingDown,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';
import { FINAL_PLAYBOOKS } from '../data/mockWorkspace';

const TRAJECTORY: Record<'Quarterly' | 'Monthly', { labels: string[]; ai: number[]; drift: number[] }> = {
  Quarterly: {
    labels: ['Q1', 'Q2', 'Q3', 'Q4 (Act)', 'Q1 (F)', 'Q2 (F)'],
    ai: [9.8, 10.2, 11.4, 10.1, 7.6, 6.2],
    drift: [9.8, 10.4, 11.9, 13.6, 15.2, 16.4],
  },
  Monthly: {
    labels: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan (F)', 'Feb (F)'],
    ai: [9.2, 10.5, 11.8, 9.6, 7.8, 6.4],
    drift: [9.2, 10.8, 14.8, 14.2, 15.1, 16.0],
  },
};

export function FinalReportView() {
  const {
    navigate,
    healthScore,
    approvedPlaybooks,
    toggleApprovePlaybook,
    activeProject,
    showToast,
  } = useWorkspace();

  const [cadence, setCadence] = useState<'Quarterly' | 'Monthly'>('Quarterly');
  const [lineageOpen, setLineageOpen] = useState(false);

  const series = TRAJECTORY[cadence];
  const w = 620;
  const h = 210;
  const padX = 40;
  const padY = 22;
  const xOf = (i: number) => padX + (i / (series.labels.length - 1)) * (w - padX * 2);
  const yOf = (v: number) => h - padY - ((v - 4) / 14) * (h - padY * 2);
  const aiPath = series.ai.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(v)}`).join(' ');
  const driftPath = series.drift.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(v)}`).join(' ');

  const summaryText = `DataMind AI Copilot — Final Intelligence Report (${activeProject.name})\nDataset: ${activeProject.dataset} (Health ${healthScore}/100)\nProtected ARR: $4.28M (+18.4% vs Q3)\nChampion Model: XGBoost Classifier (0.941 ROC-AUC, 0.892 F1, 0.068 Brier)\nProjected 90-day Churn Reduction: -38.4%\nTop Drivers: login_velocity_90d (-34%), ticket_spike_ratio (+28%), seat_utilization_pct (-22%)`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      showToast('Executive summary copied to clipboard');
    } catch {
      showToast('Executive summary ready to copy');
    }
  };

  const handleDownloadReport = () => {
    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `datamind_final_report_${activeProject.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded Final Intelligence Report');
  };

  return (
    <AppShell
      breadcrumb="7. Final Report"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('predictions')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Predictions</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <Download className="w-4 h-4" />
            <span>Export Complete Report</span>
          </button>
        </>
      }
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-outline-luminous bg-midnight-bg hero-atmosphere p-6 lg:p-8 animate-enter">
        <div className="hero-scan-beam" aria-hidden="true" />
        <div className="hero-core-glow absolute inset-0" />
        <NeuralCanvas
          variant="report-blueprint"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-4 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-electric-cyan">
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Pipeline Synthesis Complete · 7 / 7 Stages</span>
            </span>
            <span className="text-on-surface-subtle">·</span>
            <span className="text-on-surface-muted">Dec 19, 2026</span>
          </div>
          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
            FINAL INTELLIGENCE REPORT
          </h1>
          <p className="text-sm sm:text-[15px] text-on-surface-muted">
            Unified synthesis of {activeProject.dataset} across data hygiene, causal driver
            discovery, XGBoost ensemble training (0.941 AUC), and Q4 retention forecasts.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleDownloadReport}
              className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
            >
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-elevated border border-outline-luminous text-xs font-medium text-on-surface hover:border-electric-cyan"
            >
              <Copy className="w-4 h-4 text-electric-cyan" />
              <span>Copy Executive Summary</span>
            </button>
            <button
              type="button"
              onClick={() => setLineageOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-base border border-outline text-xs font-medium text-ice-blue hover:border-electric-cyan"
            >
              <GitBranch className="w-4 h-4" />
              <span>Inspect Neural Lineage</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
        {[
          { label: 'Protected ARR', value: '$4.28M', note: '+18.4% vs Q3 · 42 accounts', icon: Shield, tone: 'text-success' },
          { label: 'Champion Model', value: '0.941', note: 'XGBoost ROC-AUC (5-fold CV)', icon: Sparkles, tone: 'text-electric-cyan' },
          { label: 'Data Hygiene', value: `${healthScore}.4%`, note: '142,840 rows · 0 leakage', icon: CheckCircle2, tone: 'text-ice-blue' },
          { label: 'Churn Reduction', value: '-38.4%', note: '90-day playbook projection', icon: TrendingDown, tone: 'text-success' },
        ].map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2 animate-enter delay-${Math.min(4, idx + 1)}`}>
              <div className="flex items-center justify-between text-xs text-on-surface-muted">
                <span>{k.label}</span>
                <Icon className="w-4 h-4 text-electric-cyan" />
              </div>
              <div className={`font-title font-bold text-3xl ${k.tone}`}>{k.value}</div>
              <span className="font-mono text-[11px] text-on-surface-subtle">{k.note}</span>
            </div>
          );
        })}
      </section>

      {/* Trajectory Chart + Ensemble Performance */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 tabular-nums">
        <div className="xl:col-span-7 glass-panel rounded-xl p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Projected Churn vs. Protected ARR
              </h2>
              <p className="text-xs text-on-surface-muted mt-0.5">
                With AI Intervention vs. Baseline Drift · +$4.28M retained
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-surface-base border border-outline">
              {(['Quarterly', 'Monthly'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCadence(c)}
                  className={`px-3 py-1 rounded-md font-mono text-[11px] ${
                    cadence === c
                      ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[210px]">
            {[6, 10, 14].map((v) => (
              <line key={v} x1={padX} x2={w - padX} y1={yOf(v)} y2={yOf(v)} stroke="#23354D" strokeDasharray="4 4" strokeOpacity="0.6" />
            ))}
            <path key={`drift-${cadence}`} d={driftPath} fill="none" stroke="#FF5449" strokeWidth="2.2" className="chart-line-anim" />
            <path key={`ai-${cadence}`} d={aiPath} fill="none" stroke="#00D9FF" strokeWidth="2.6" className="animate-chart-line" />
            {series.labels.map((label, i) => (
              <g key={label}>
                {i === series.labels.length - 1 && (
                  <circle cx={xOf(i)} cy={yOf(series.ai[i])} r="8" fill="none" stroke="#00D9FF" strokeWidth="1.5" className="animate-beacon" />
                )}
                <circle cx={xOf(i)} cy={yOf(series.ai[i])} r="4" fill="#00D9FF" />
                <text x={xOf(i)} y={h - 4} textAnchor="middle" fill="#A5AEC2" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  {label}
                </text>
              </g>
            ))}
          </svg>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-outline text-xs font-mono">
            <div>
              <div className="text-on-surface-subtle text-[10px]">Retention Lift</div>
              <div className="text-success font-semibold mt-0.5">+14.2 pts</div>
            </div>
            <div>
              <div className="text-on-surface-subtle text-[10px]">Accounts Saved</div>
              <div className="text-on-surface font-semibold mt-0.5">42 / 58</div>
            </div>
            <div>
              <div className="text-on-surface-subtle text-[10px]">Confidence</div>
              <div className="text-ice-blue font-semibold mt-0.5">94.1%</div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 glass-panel rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Ensemble Performance
              </h2>
              <span className="font-mono text-xs text-success">XGBoost Champion</span>
            </div>
            <div className="divide-y divide-outline/60 text-xs font-mono">
              {[
                { name: 'XGBoost Classifier', auc: '0.941 AUC', f1: '0.892 F1', active: true },
                { name: 'Random Forest', auc: '0.918 AUC', f1: '0.864 F1', active: false },
                { name: 'Logistic Regression', auc: '0.864 AUC', f1: '0.811 F1', active: false },
              ].map((m) => (
                <div key={m.name} className="py-3 flex items-center justify-between gap-2">
                  <span className={m.active ? 'text-electric-cyan font-semibold' : 'text-on-surface'}>
                    {m.name}
                  </span>
                  <span className="text-on-surface-muted">
                    {m.auc} · {m.f1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-surface-base border border-outline-luminous p-4 flex items-center justify-between gap-4">
            <div className="text-xs space-y-1">
              <div className="font-semibold text-on-surface">Executive Reliability Grade</div>
              <p className="text-on-surface-muted">
                Log-Loss 0.214 · Brier 0.068 · CV Drift ±0.007
              </p>
            </div>
            <span className="font-title font-bold text-4xl text-success shrink-0">A+</span>
          </div>
        </div>
      </section>

      {/* Top Drivers */}
      <section className="glass-panel rounded-xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="dm-section-title text-3xl text-on-surface">
            Top Churn &amp; Retention Drivers
          </h2>
          <span className="font-mono text-xs text-on-surface-muted">SHAP + Business impact</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { col: 'login_velocity_90d', impact: '-34% Churn Risk', tone: 'text-success', desc: 'SHAP -0.42: Weekly active sessions above 4.2x strongly anchor renewal.' },
            { col: 'ticket_spike_ratio', impact: '+28% Churn Risk', tone: 'text-error', desc: 'SHAP +0.35: Escalated support volume within 45 days of renewal.' },
            { col: 'seat_utilization_pct', impact: '-22% Churn Risk', tone: 'text-success', desc: 'SHAP -0.26: Accounts utilizing >74% of licensed seats expand 2.4x faster.' },
          ].map((d) => (
            <div key={d.col} className="rounded-lg bg-surface-base border border-outline p-4 space-y-1.5">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-ice-blue">{d.col}</span>
                <span className={d.tone}>{d.impact}</span>
              </div>
              <p className="text-xs text-on-surface-muted leading-relaxed">{d.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prescriptive Playbooks */}
      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="dm-section-title text-3xl text-on-surface">
            Prediction Insights &amp; Playbooks
          </h2>
          <span className="font-mono text-xs text-on-surface-muted">
            {approvedPlaybooks.length} of {FINAL_PLAYBOOKS.length} approved
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {FINAL_PLAYBOOKS.map((pb, idx) => {
            const approved = approvedPlaybooks.includes(pb.id);
            return (
              <div key={pb.id} className={`glass-panel glass-panel-hover rounded-xl p-5 flex flex-col justify-between gap-4 animate-enter delay-${Math.min(4, idx + 1)}`}>
                <div className="space-y-2">
                  <span
                    className={`font-mono text-xs font-semibold ${
                      pb.tone === 'success'
                        ? 'text-success'
                        : pb.tone === 'warning'
                          ? 'text-warning'
                          : 'text-error'
                    }`}
                  >
                    {pb.badge}
                  </span>
                  <h3 className="font-title font-semibold text-base text-on-surface">{pb.title}</h3>
                  <p className="text-xs text-on-surface-muted leading-relaxed">{pb.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleApprovePlaybook(pb.id)}
                  className={`w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    approved
                      ? 'bg-success/15 border border-success/40 text-success'
                      : 'bg-electric-cyan text-on-electric-cyan hover:bg-ice-blue'
                  }`}
                >
                  {approved && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>{approved ? 'Playbook Approved' : 'Approve Playbook'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Neural Lineage Modal */}
      {lineageOpen && (
        <div
          className="fixed inset-0 z-50 bg-void-bg/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLineageOpen(false);
          }}
        >
          <div className="glass-panel rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="dm-section-title text-3xl text-on-surface">Neural Pipeline Lineage</h3>
              <button
                type="button"
                onClick={() => setLineageOpen(false)}
                className="w-8 h-8 rounded-lg bg-surface-base border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs font-mono">
              {[
                '01. Ingested: churn_telemetry_2026.csv (148,920 rows)',
                `02. Data Health: Audited 24 signals (${healthScore}/100)`,
                '03. AI Cleaning: Deduplicated 314 keys, 0 target leakage',
                '04. Goal & EDA: Understand Customers + Predict Future',
                '05. ML Training: XGBoost 5-Fold Stratified CV (0.941 AUC)',
                '06. Predictions: TreeSHAP live counterfactual engine',
                '07. Final Report: Executive synthesis exported',
              ].map((line) => (
                <div
                  key={line}
                  className="px-3 py-2 rounded-lg bg-surface-base border border-outline text-ice-blue"
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
