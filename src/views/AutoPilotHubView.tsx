import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';

export function AutoPilotHubView() {
  const { navigate, autoPilotObjective, setAutoPilotObjective, showToast } = useWorkspace();

  const [spend, setSpend] = useState(4800);
  const [tenure, setTenure] = useState(8);
  const [logins, setLogins] = useState(11);
  const [tickets, setTickets] = useState(7);
  const [plan, setPlan] = useState<'Enterprise Annual' | 'Growth Monthly' | 'Starter Plan'>(
    'Growth Monthly',
  );

  const applyPreset = (preset: 'risk' | 'healthy' | 'expand') => {
    if (preset === 'risk') {
      setSpend(4800);
      setTenure(8);
      setLogins(11);
      setTickets(7);
      setPlan('Growth Monthly');
    } else if (preset === 'healthy') {
      setSpend(9200);
      setTenure(30);
      setLogins(44);
      setTickets(1);
      setPlan('Enterprise Annual');
    } else {
      setSpend(6400);
      setTenure(18);
      setLogins(52);
      setTickets(0);
      setPlan('Enterprise Annual');
    }
  };

  const riskPct = useMemo(() => {
    let score = 38;
    score += tickets * 4.5;
    score -= Math.min(28, logins * 0.55);
    score -= Math.min(18, tenure * 0.5);
    if (plan === 'Enterprise Annual') score -= 18;
    if (plan === 'Starter Plan') score += 8;
    return Math.round(Math.max(6, Math.min(96, score)));
  }, [tickets, logins, tenure, plan]);

  const circumference = 2 * Math.PI * 52;
  const dashOffset = circumference - (riskPct / 100) * circumference;

  const toneColor = riskPct >= 65 ? '#FF5449' : riskPct >= 35 ? '#EE9800' : '#21C45D';

  return (
    <AppShell
      breadcrumb="Auto-Pilot ML Hub"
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
            onClick={() => navigate('predictions-business')}
            className="cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <span>Open Executive Predictions</span>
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
          variant="autopilot-vortex"
          activeKey={autoPilotObjective}
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-4 max-w-3xl">
          <span className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
            <span>Zero-Config Business AutoML · No algorithm setup needed</span>
          </span>
          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
            AUTO-PILOT ML HUB
          </h1>
          <p className="text-sm text-on-surface-muted">
            Pick your business objective below. DataMind automatically inspects your dataset,
            selects the optimal strategy, trains the engine, and delivers plain-language
            predictions.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {([
              { id: 'churn', label: 'Predict Customer Churn', icon: ShieldCheck },
              { id: 'ltv', label: 'Forecast Account Value', icon: TrendingUp },
              { id: 'segments', label: 'Discover Customer Segments', icon: Sparkles },
            ] as const).map((o) => {
              const Icon = o.icon;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setAutoPilotObjective(o.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    autoPilotObjective === o.id
                      ? 'bg-electric-cyan text-on-electric-cyan border-electric-cyan font-semibold'
                      : 'bg-surface-elevated border-outline text-on-surface hover:border-outline-luminous'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{o.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => navigate('ml-lab')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-base border border-outline text-on-surface-muted hover:text-electric-cyan text-xs font-medium"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Manual Algorithm Studio</span>
            </button>
          </div>
        </div>
      </section>

      {/* Automated Pipeline Status */}
      <section className="glass-panel rounded-xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="dm-section-title text-2xl sm:text-3xl text-on-surface">
              Automated Intelligence Pipeline
            </h2>
            <p className="font-mono text-xs text-on-surface-muted">
              Auto-selected Supervised Churn Engine · 48,920 customer records analyzed
            </p>
          </div>
          <button
            type="button"
            onClick={() => showToast('Re-ran Auto-Pilot pipeline across 48,920 records')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-elevated border border-outline-luminous text-xs font-medium text-on-surface hover:border-electric-cyan"
          >
            <RefreshCw className="w-3.5 h-3.5 text-electric-cyan" />
            <span>Re-run Auto-Pilot</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
          {[
            { s: '01 · Dataset Scan', t: 'Schema & Signal Audit', d: '48,920 rows · 24 signals · 99.4% complete' },
            { s: '02 · Auto-Routing', t: 'Supervised Path Chosen', d: 'Selected high-accuracy retention scoring' },
            { s: '03 · Auto-Training', t: '4 Models Benchmarked', d: 'Tuned & validated top model in 14.2s' },
            { s: '04 · Live Engine', t: 'Prediction Hub Active', d: 'Ready for instant account forecasts' },
          ].map((item, idx) => (
            <div key={item.s} className={`rounded-lg bg-surface-base border border-outline p-3.5 animate-enter delay-${Math.min(4, idx + 1)}`}>
              <div className="flex items-center justify-between font-mono text-[11px] text-electric-cyan mb-1">
                <span>{item.s}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-success" />
              </div>
              <div className="font-semibold text-on-surface">{item.t}</div>
              <div className="text-on-surface-muted mt-0.5">{item.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Scenario Simulator */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 tabular-nums">
        <div className="xl:col-span-7 glass-panel rounded-xl p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="dm-section-title text-3xl text-on-surface">
              Account Scenario Inputs
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('risk')}
                className="px-2.5 py-1 rounded-md bg-error/10 border border-error/40 text-error text-[11px] font-medium"
              >
                At-Risk Account
              </button>
              <button
                type="button"
                onClick={() => applyPreset('healthy')}
                className="px-2.5 py-1 rounded-md bg-success/10 border border-success/40 text-success text-[11px] font-medium"
              >
                Healthy Enterprise
              </button>
              <button
                type="button"
                onClick={() => applyPreset('expand')}
                className="px-2.5 py-1 rounded-md bg-electric-cyan/10 border border-electric-cyan/40 text-ice-blue text-[11px] font-medium"
              >
                Expansion Candidate
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Monthly Subscription Spend</span>
                <span className="font-mono text-electric-cyan">${spend.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="500"
                max="15000"
                step="100"
                value={spend}
                onChange={(e) => setSpend(Number(e.target.value))}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Customer Tenure (Months)</span>
                <span className="font-mono text-electric-cyan">{tenure} mo</span>
              </div>
              <input
                type="range"
                min="1"
                max="48"
                value={tenure}
                onChange={(e) => setTenure(Number(e.target.value))}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Weekly Team Logins</span>
                <span className="font-mono text-electric-cyan">{logins} / wk</span>
              </div>
              <input
                type="range"
                min="1"
                max="60"
                value={logins}
                onChange={(e) => setLogins(Number(e.target.value))}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-on-surface-muted">Support Tickets (30d)</span>
                <span className="font-mono text-warning">{tickets}</span>
              </div>
              <input
                type="range"
                min="0"
                max="12"
                value={tickets}
                onChange={(e) => setTickets(Number(e.target.value))}
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-on-surface-muted">Contract Plan</span>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as typeof plan)}
              className="rounded-lg bg-surface-base border border-outline text-on-surface px-3 py-2 focus:outline-none focus:border-electric-cyan"
            >
              <option>Enterprise Annual</option>
              <option>Growth Monthly</option>
              <option>Starter Plan</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => showToast(`Auto-Pilot prediction updated: ${riskPct}% churn risk`)}
            className="cta-glow inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <Zap className="w-4 h-4" />
            <span>Run Auto-Pilot Prediction</span>
          </button>
        </div>

        {/* Executive Outcome Brief */}
        <div className="xl:col-span-5 glass-panel rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="dm-section-title text-3xl text-on-surface">
              Executive Outcome Brief
            </h2>
            <span className="font-mono text-xs text-success">94% Confidence</span>
          </div>

          <div className="flex items-center gap-5">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <div className="absolute inset-2 rounded-full bg-electric-cyan/15 blur-xl animate-glow-pulse pointer-events-none" />
              <svg className="absolute inset-0 w-36 h-36 pointer-events-none animate-orbit" viewBox="0 0 144 144">
                <circle cx="72" cy="72" r="68" fill="none" stroke="#00D9FF" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="6 9" />
              </svg>
              <svg className="w-32 h-32 -rotate-90 relative z-10" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#14243A" strokeWidth="9" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={toneColor}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="animate-ring-fill transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <span className="font-title font-bold text-3xl text-on-surface">
                  <AnimatedNumber value={riskPct} suffix="%" duration={520} />
                </span>
                <span className="font-mono text-[10px] text-on-surface-muted">Churn Risk</span>
              </div>
            </div>
            <div className="space-y-1">
              <div
                className={`font-mono text-xs font-semibold ${
                  riskPct >= 65 ? 'text-error' : riskPct >= 35 ? 'text-warning' : 'text-success'
                }`}
              >
                {riskPct >= 65
                  ? 'High Retention Attention'
                  : riskPct >= 35
                    ? 'Moderate Watchlist'
                    : 'Healthy Renewal Outlook'}
              </div>
              <p className="text-xs text-on-surface-muted leading-relaxed">
                This {plan} account shows a {riskPct}% likelihood of non-renewal within 90 days
                based on recent support load and weekly team engagement.
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-outline pt-4 text-xs">
            <div className="font-mono text-[11px] text-on-surface-subtle">
              Key Drivers (Plain Language)
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface">Support ticket volume ({tickets} in 30d)</span>
              <span className="font-mono text-error">+{Math.round(tickets * 4.8)}% risk</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface">Weekly team logins ({logins}/week)</span>
              <span className="font-mono text-electric-cyan">
                {logins >= 25 ? '-22% risk' : '+29% risk'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface">Contract structure ({plan})</span>
              <span className="font-mono text-ice-blue">
                {plan === 'Enterprise Annual' ? '-18% risk' : '+18% risk'}
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-surface-base border border-outline-luminous p-3.5 flex items-start gap-2.5 text-xs">
            <Lightbulb className="w-4 h-4 text-electric-cyan shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-on-surface">Recommended Executive Action</div>
              <p className="text-on-surface-muted mt-0.5">
                {riskPct >= 65
                  ? 'Schedule proactive CSM outreach within 48 hours and offer a complimentary workflow onboarding review.'
                  : 'Maintain standard QBR cadence and highlight annual-tier expansion benefits.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
