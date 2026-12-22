import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { AppShell } from '../components/AppShell';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { useWorkspace } from '../context/WorkspaceContext';

export function PredictionsBusinessView() {
  const { navigate, setMode, showToast } = useWorkspace();

  const [supportWaitDrop, setSupportWaitDrop] = useState(35);
  const [adoptionLift, setAdoptionLift] = useState(20);
  const [annualConvert, setAnnualConvert] = useState(8);
  const [segment, setSegment] = useState<'all' | 'enterprise' | 'growth'>('all');

  const applyScenario = (s: 'concierge' | 'support' | 'baseline') => {
    if (s === 'concierge') {
      setSupportWaitDrop(35);
      setAdoptionLift(25);
      setAnnualConvert(10);
    } else if (s === 'support') {
      setSupportWaitDrop(50);
      setAdoptionLift(10);
      setAnnualConvert(4);
    } else {
      setSupportWaitDrop(0);
      setAdoptionLift(0);
      setAnnualConvert(0);
    }
  };

  const results = useMemo(() => {
    const segMult = segment === 'enterprise' ? 0.62 : segment === 'growth' ? 0.48 : 1;
    const savedSupport = Math.round(supportWaitDrop * 2354 * segMult);
    const savedAdoption = Math.round(adoptionLift * 3205 * segMult);
    const savedAnnual = Math.round(annualConvert * 4688 * segMult);
    const totalSaved = savedSupport + savedAdoption + savedAnnual;
    const retention = Math.min(97.8, Number((88.6 + (totalSaved / 412800) * 6.3).toFixed(1)));
    const accountsSaved = Math.min(18, Math.round((totalSaved / 412800) * 24));
    return { savedSupport, savedAdoption, savedAnnual, totalSaved, retention, accountsSaved };
  }, [supportWaitDrop, adoptionLift, annualConvert, segment]);

  const circumference = 2 * Math.PI * 52;
  const dashOffset = circumference - (results.retention / 100) * circumference;

  return (
    <AppShell
      breadcrumb="6. Predictions (Executive)"
      footer={
        <>
          <button
            type="button"
            onClick={() => navigate('autopilot-hub')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous text-on-surface text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back: Auto-Pilot Hub</span>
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
          variant="business-shield"
          className="absolute inset-0 h-full w-full pointer-events-none opacity-95"
        />
        <div className="relative z-10 flex flex-col gap-3 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-electric-cyan inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <span>Synced with Auto-Pilot ML Hub · Plain-English executive decisions</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setMode('data-scientist');
                navigate('predictions');
              }}
              className="text-xs font-mono text-ice-blue hover:text-electric-cyan"
            >
              Switch to Technical Simulator →
            </button>
          </div>
          <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
            EXECUTIVE PREDICTIONS
          </h1>
          <p className="text-sm text-on-surface-muted">
            Explore what-if business decisions in plain language and see projected revenue impact
            immediately — zero statistical jargon.
          </p>
        </div>
      </section>

      {/* 3 Executive KPIs */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
        <div className="glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2 animate-enter delay-1">
          <div className="flex items-center justify-between text-xs text-on-surface-muted">
            <span>90-Day Revenue at Risk</span>
            <CreditCard className="w-4 h-4 text-warning" />
          </div>
          <div className="font-title font-bold text-3xl text-on-surface">$412,800</div>
          <span className="text-xs text-on-surface-muted">Across 18 priority renewal accounts</span>
        </div>

        <div className="glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2 animate-enter delay-2">
          <div className="flex items-center justify-between text-xs text-on-surface-muted">
            <span>Projected Retention Rate</span>
            <ShieldCheck className="w-4 h-4 text-success" />
          </div>
          <div className="font-title font-bold text-3xl text-success">
            <AnimatedNumber value={results.retention} decimals={1} suffix="%" duration={480} />
          </div>
          <span className="text-xs text-on-surface-muted">
            Up +{(results.retention - 88.6).toFixed(1)}% with proactive outreach
          </span>
        </div>

        <div className="glass-panel glass-panel-hover rounded-xl p-5 flex flex-col gap-2 animate-enter delay-3">
          <div className="flex items-center justify-between text-xs text-on-surface-muted">
            <span>Top Revenue Saver</span>
            <Sparkles className="w-4 h-4 text-electric-cyan" />
          </div>
          <div className="font-title font-bold text-3xl text-electric-cyan">
            <AnimatedNumber value={results.totalSaved} prefix="+$" duration={520} />
          </div>
          <span className="text-xs text-on-surface-muted">
            Guided onboarding &amp; faster support
          </span>
        </div>
      </section>

      {/* Scenario Builder + Outcome Panel */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 tabular-nums">
        <div className="xl:col-span-7 glass-panel rounded-xl p-6 flex flex-col gap-5">
          <div>
            <h2 className="dm-section-title text-3xl text-on-surface">
              Explore Business Scenarios
            </h2>
            <p className="text-xs text-on-surface-muted mt-0.5">
              Adjust any lever below to preview projected Q4 renewal savings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyScenario('concierge')}
              className="px-3.5 py-1.5 rounded-lg bg-electric-cyan/10 border border-electric-cyan/40 text-ice-blue text-xs font-medium"
            >
              Launch Concierge Onboarding
            </button>
            <button
              type="button"
              onClick={() => applyScenario('support')}
              className="px-3.5 py-1.5 rounded-lg bg-surface-elevated border border-outline text-on-surface text-xs hover:border-outline-luminous"
            >
              Cut Support Wait in Half
            </button>
            <button
              type="button"
              onClick={() => applyScenario('baseline')}
              className="px-3.5 py-1.5 rounded-lg bg-surface-base border border-outline text-on-surface-muted text-xs hover:text-on-surface"
            >
              Current Baseline
            </button>
          </div>

          <div className="flex flex-col gap-4 pt-1">
            <label className="flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-on-surface">
                  What if we reduce support wait time by
                </span>
                <span className="font-mono font-semibold text-electric-cyan">
                  {supportWaitDrop}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={supportWaitDrop}
                onChange={(e) => setSupportWaitDrop(Number(e.target.value))}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-on-surface">
                  What if team weekly adoption grows by
                </span>
                <span className="font-mono font-semibold text-success">+{adoptionLift}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={adoptionLift}
                onChange={(e) => setAdoptionLift(Number(e.target.value))}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-on-surface">
                  What if we move monthly accounts to annual
                </span>
                <span className="font-mono font-semibold text-ice-blue">
                  {annualConvert} accts
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="16"
                value={annualConvert}
                onChange={(e) => setAnnualConvert(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="space-y-2 pt-2 border-t border-outline">
            <span className="text-xs font-medium text-on-surface-muted">Focus Customer Group</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([
                { id: 'all', label: 'All Priority (18)' },
                { id: 'enterprise', label: 'Enterprise Only (7)' },
                { id: 'growth', label: 'Growth Tier (11)' },
              ] as const).map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setSegment(seg.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                    segment === seg.id
                      ? 'bg-electric-cyan text-on-electric-cyan border-electric-cyan font-semibold'
                      : 'bg-surface-base border-outline text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              showToast(`Executive forecast updated: +$${results.totalSaved.toLocaleString()} saved`)
            }
            className="cta-glow inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan text-xs font-semibold hover:bg-ice-blue"
          >
            <Sparkles className="w-4 h-4" />
            <span>Update Executive Forecast</span>
          </button>
        </div>

        {/* Outcome Panel */}
        <div className="xl:col-span-5 glass-panel rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="dm-section-title text-3xl text-on-surface">
                Executive Outcome Panel
              </h2>
              <span className="font-mono text-[11px] text-success">Decision-ready</span>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <div className="absolute inset-2 rounded-full bg-success/15 blur-xl animate-glow-pulse pointer-events-none" />
                <svg className="absolute inset-0 w-36 h-36 pointer-events-none animate-orbit-reverse" viewBox="0 0 144 144">
                  <circle cx="72" cy="72" r="68" fill="none" stroke="#21C45D" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="6 10" />
                </svg>
                <svg className="w-32 h-32 -rotate-90 relative z-10" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#14243A" strokeWidth="10" />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#21C45D"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="animate-ring-fill transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                  <span className="font-title font-bold text-3xl text-on-surface">
                    <AnimatedNumber value={results.retention} decimals={1} suffix="%" duration={480} />
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-muted">Retention</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-sm text-success">
                  Protects ${results.totalSaved.toLocaleString()} in Q4 ARR
                </div>
                <p className="text-xs text-on-surface-muted leading-relaxed">
                  Turns approximately {results.accountsSaved} at-risk renewals into confident stays
                  across your selected cohort.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-outline text-xs">
              <div className="font-mono text-[11px] text-on-surface-subtle">
                What Moves the Needle Most
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface">Faster first-response support</span>
                <span className="font-mono text-success shrink-0">
                  +${results.savedSupport.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface">Guided team onboarding</span>
                <span className="font-mono text-success shrink-0">
                  +${results.savedAdoption.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-on-surface">Monthly-to-annual conversion</span>
                <span className="font-mono text-ice-blue shrink-0">
                  +${results.savedAnnual.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-surface-base border border-outline-luminous p-4 flex items-start gap-2.5 text-xs">
            <Lightbulb className="w-4 h-4 text-electric-cyan shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-on-surface">Recommended Executive Decision</div>
              <p className="text-on-surface-muted mt-0.5">
                Approve the Q4 Concierge Retention Playbook for the 18 flagged accounts and assign
                priority CSM follow-up this week.
              </p>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
