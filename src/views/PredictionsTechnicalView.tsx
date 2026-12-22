import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Gauge,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';

type InferenceEngine = 'xgboost' | 'lightgbm' | 'survival';

const ENGINE_META: Record<InferenceEngine, { label: string; metric: string; offset: number }> = {
  xgboost: { label: 'XGBoost Churn Classifier', metric: '0.941 AUC', offset: 0 },
  lightgbm: { label: 'LightGBM Risk Scorer', metric: '0.928 AUC', offset: -2.4 },
  survival: { label: 'Neural Survival Net', metric: '0.914 C-Idx', offset: 1.8 },
};

export function PredictionsTechnicalView() {
  const { navigate, setMode, showToast } = useWorkspace();
  const [engine, setEngine] = useState<InferenceEngine>('xgboost');
  const [contractTier, setContractTier] = useState<'Monthly' | 'Quarterly' | 'Annual'>('Monthly');
  const [billingSwitch, setBillingSwitch] = useState<'Downgraded' | 'No Switch'>('Downgraded');
  const [tickets, setTickets] = useState(5);
  const [revenue, setRevenue] = useState(480);
  const [tenure, setTenure] = useState(8);
  const [adoption, setAdoption] = useState(44);

  const applyPreset = (p: 'switcher' | 'retention' | 'enterprise' | 'reset') => {
    if (p === 'switcher' || p === 'reset') {
      setContractTier('Monthly');
      setBillingSwitch('Downgraded');
      setTickets(5);
      setRevenue(480);
      setTenure(8);
      setAdoption(44);
    } else if (p === 'retention') {
      setContractTier('Annual');
      setBillingSwitch('No Switch');
      setTickets(2);
      setRevenue(480);
      setTenure(12);
      setAdoption(68);
    } else {
      setContractTier('Annual');
      setBillingSwitch('No Switch');
      setTickets(1);
      setRevenue(1850);
      setTenure(34);
      setAdoption(86);
    }
  };

  const prob = useMemo(() => {
    let score = 47.8 + ENGINE_META[engine].offset;
    if (billingSwitch === 'Downgraded') score += 18.5;
    if (contractTier === 'Monthly') score += 9.2;
    if (contractTier === 'Annual') score -= 14.5;
    score += (tickets - 2) * 3.1;
    score -= (adoption - 50) * 0.34;
    score -= (tenure - 12) * 0.42;
    return Number(Math.max(4.2, Math.min(96.8, score)).toFixed(1));
  }, [engine, billingSwitch, contractTier, tickets, adoption, tenure]);

  const delta = Number((prob - 47.8).toFixed(1));
  const ciLow = Math.max(1, prob - 4.4).toFixed(1);
  const ciHigh = Math.min(99, prob + 4.2).toFixed(1);
  const logOdds = Math.log(prob / Math.max(0.1, 100 - prob)).toFixed(3);

  const circumference = 2 * Math.PI * 52;
  const dashOffset = circumference - (prob / 100) * circumference;
  const ringColor = prob >= 60 ? '#FF5449' : prob >= 35 ? '#EE9800' : '#21C45D';

  const shapDrivers = [
    { name: 'billing_switch_flag', impact: billingSwitch === 'Downgraded' ? 0.34 : -0.18 },
    { name: 'contract_tier', impact: contractTier === 'Monthly' ? 0.19 : contractTier === 'Annual' ? -0.24 : 0.04 },
    { name: 'support_tickets_30d', impact: Number(((tickets - 2) * 0.065).toFixed(2)) },
    { name: 'feature_adoption_pct', impact: Number((-(adoption - 55) * 0.006).toFixed(2)) },
    { name: 'account_tenure_months', impact: Number((-(tenure - 18) * 0.009).toFixed(2)) },
  ];

  return (
    <AppShell
      breadcrumb="6. Predictions"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('ml-training')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: ML Training</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('final-report')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Open 7. Final Report</span>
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
          variant="prediction-cone"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Inference Engine · Live feature inference &amp; what-if counterfactuals</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setMode('business');
                navigate('predictions-business');
              }}
              className="text-xs font-mono text-ice-blue hover:text-electric-cyan"
            >
              Switch to Executive Business Mode →
            </button>
          </div>
          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
            PREDICTIVE SIMULATOR
          </h1>
          <p className="text-sm text-on-surface-muted max-w-2xl">
            Select a trained model to generate its live feature schema, test counterfactual
            retention levers in real time, and inspect calibrated risk scores.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl">
            {([
              { id: 'xgboost' as const, icon: Zap },
              { id: 'lightgbm' as const, icon: Gauge },
              { id: 'survival' as const, icon: Brain },
            ]).map((m) => {
              const Icon = m.icon;
              const meta = ENGINE_META[m.id];
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setEngine(m.id)}
                  className={`p-3.5 rounded-xl border flex items-center gap-3 text-left transition-colors ${
                    engine === m.id
                      ? 'bg-surface-highest border-electric-cyan'
                      : 'bg-surface-base border-outline hover:border-outline-luminous'
                  }`}
                >
                  <Icon className="w-4 h-4 text-electric-cyan shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-on-surface truncate">{meta.label}</div>
                    <div className="font-mono text-[11px] text-ice-blue">{meta.metric}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Simulator Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 tabular-nums">
        {/* Left Feature Controls */}
        <div className="xl:col-span-7 glass-panel rounded-xl p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-electric-cyan" />
              <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
                Feature Schema &amp; What-If Controls
              </h2>
            </div>
            <span className="font-mono text-[11px] text-on-surface-muted">
              6 top features bound
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('switcher')}
              className="px-3 py-1 rounded-md bg-error/10 border border-error/40 text-error text-xs font-medium"
            >
              High-Risk Switcher
            </button>
            <button
              type="button"
              onClick={() => applyPreset('retention')}
              className="px-3 py-1 rounded-md bg-electric-cyan/10 border border-electric-cyan/40 text-ice-blue text-xs font-medium"
            >
              Proactive Retention Offer
            </button>
            <button
              type="button"
              onClick={() => applyPreset('enterprise')}
              className="px-3 py-1 rounded-md bg-success/10 border border-success/40 text-success text-xs font-medium"
            >
              Stable Enterprise Cohort
            </button>
            <button
              type="button"
              onClick={() => applyPreset('reset')}
              className="px-3 py-1 rounded-md bg-surface-base border border-outline text-on-surface-muted text-xs hover:text-on-surface"
            >
              Reset Baseline
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-on-surface">contract_tier</span>
                <span className="text-on-surface-subtle">Categorical</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-surface-base border border-outline">
                {(['Monthly', 'Quarterly', 'Annual'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setContractTier(tier)}
                    className={`py-1.5 rounded text-xs font-medium ${
                      contractTier === tier
                        ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-on-surface">billing_switch_flag</span>
                <span className="text-warning">Top Driver</span>
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-surface-base border border-outline">
                {(['Downgraded', 'No Switch'] as const).map((flag) => (
                  <button
                    key={flag}
                    type="button"
                    onClick={() => setBillingSwitch(flag)}
                    className={`py-1.5 rounded text-xs font-medium ${
                      billingSwitch === flag
                        ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    {flag}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-on-surface">support_tickets_30d</span>
                <span className="text-warning">{tickets} tickets</span>
              </div>
              <input type="range" min="0" max="12" value={tickets} onChange={(e) => setTickets(Number(e.target.value))} />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-on-surface">monthly_revenue_usd</span>
                <span className="text-electric-cyan">${revenue.toLocaleString()}</span>
              </div>
              <input type="range" min="100" max="2400" step="20" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-on-surface">account_tenure_months</span>
                <span className="text-electric-cyan">{tenure} mo</span>
              </div>
              <input type="range" min="1" max="48" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-on-surface">feature_adoption_pct</span>
                <span className="text-success">{adoption}%</span>
              </div>
              <input type="range" min="10" max="100" value={adoption} onChange={(e) => setAdoption(Number(e.target.value))} />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline">
            <span className="font-mono text-xs text-on-surface-muted">
              Counterfactual Delta:{' '}
              <span className={delta >= 0 ? 'text-error' : 'text-success'}>
                {delta >= 0 ? `+${delta}` : delta}pp vs baseline
              </span>
            </span>
            <button
              type="button"
              onClick={() =>
                showToast(`Inference complete (${ENGINE_META[engine].label}): ${prob}% churn risk`)
              }
              className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
            >
              <Zap className="w-4 h-4" />
              <span>Run Neural Prediction</span>
            </button>
          </div>
        </div>

        {/* Right Prediction Output & SHAP */}
        <div className="xl:col-span-5 glass-panel rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
              Prediction Output
            </h2>
            <span
              className={`font-mono text-xs font-semibold ${
                prob >= 60 ? 'text-error' : prob >= 35 ? 'text-warning' : 'text-success'
              }`}
            >
              {prob >= 60 ? 'High Churn Risk' : prob >= 35 ? 'Moderate Risk' : 'Low Churn Risk'}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <div className="absolute inset-2 rounded-full bg-electric-cyan/15 blur-xl animate-glow-pulse pointer-events-none" />
              <svg className="absolute inset-0 w-36 h-36 pointer-events-none animate-orbit" viewBox="0 0 144 144">
                <circle cx="72" cy="72" r="68" fill="none" stroke="#00D9FF" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="8 8" />
              </svg>
              <svg className="w-32 h-32 -rotate-90 relative z-10" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#14243A" strokeWidth="10" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="animate-ring-fill transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <span className="font-title font-bold text-3xl text-on-surface">
                  <AnimatedNumber value={prob} decimals={1} suffix="%" duration={480} />
                </span>
                <span className="font-mono text-[10px] text-on-surface-muted">90d Churn</span>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="font-semibold text-on-surface">
                Data Scientist Telemetry
              </div>
              <p className="font-mono text-[11px] text-ice-blue">
                95% CI [{ciLow}%, {ciHigh}%]
              </p>
              <p className="font-mono text-[11px] text-on-surface-muted">
                Log-odds {Number(logOdds) >= 0 ? `+${logOdds}` : logOdds} · Calibrated Brier 0.064 ·
                14ms TreeSHAP
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-outline">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-on-surface">Feature Attribution (SHAP)</span>
              <span className="text-on-surface-subtle">Live driver impact</span>
            </div>
            {shapDrivers.map((d) => {
              const positive = d.impact >= 0;
              const widthPct = Math.min(100, Math.abs(d.impact) * 260);
              return (
                <div key={d.name} className="flex flex-col gap-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-on-surface-muted">{d.name}</span>
                    <span className={positive ? 'text-error' : 'text-success'}>
                      {positive ? `+${d.impact}` : d.impact}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-surface-base overflow-hidden">
                    <div
                      className={`h-full rounded-full bar-fill-anim transition-all duration-300 ${positive ? 'bg-error' : 'bg-success'}`}
                      style={{ width: `${Math.max(4, widthPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
