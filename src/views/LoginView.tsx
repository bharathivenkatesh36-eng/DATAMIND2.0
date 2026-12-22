import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { NeuralCanvas } from '../components/NeuralCanvas';

export function LoginView() {
  const { navigate, signInUser, user, loginTab, loginNotice, clearLoginNotice } = useWorkspace();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(loginTab);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [banner, setBanner] = useState<string | null>(loginNotice);
  const [transitioning, setTransitioning] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    setAuthMode(loginTab);
  }, [loginTab]);

  useEffect(() => {
    setBanner(loginNotice);
  }, [loginNotice]);

  const launchWorkspace = () => {
    setTransitioning(true);
    setVerified(false);
    signInUser({
      name: authMode === 'signup' && fullName.trim() ? fullName.trim() : user.name,
      email: email.trim() || user.email,
    });
    window.setTimeout(() => setVerified(true), 600);
    window.setTimeout(() => navigate('overview'), 1200);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    launchWorkspace();
  };

  const handleSso = (provider: string) => {
    setBanner(`Connecting via ${provider} OAuth2 enclave...`);
    window.setTimeout(launchWorkspace, 400);
  };

  return (
    <div className="auth-atmosphere text-on-surface font-body min-h-screen relative overflow-x-hidden flex flex-col justify-between">
      <NeuralCanvas
        variant="auth-gateway"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Minimal Auth Header */}
      <header className="relative z-10 w-full max-w-[1280px] mx-auto px-6 lg:px-12 pt-6 pb-2 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-3 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
        >
          <div className="w-9 h-9 rounded-lg bg-electric-cyan/10 border border-electric-cyan/40 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(0,217,255,0.45)] animate-pulse-ring">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="3" stroke="#00D9FF" strokeWidth="1.75" />
              <circle cx="5" cy="6" r="2" stroke="#73E7FF" strokeWidth="1.5" />
              <circle cx="19" cy="6" r="2" stroke="#73E7FF" strokeWidth="1.5" />
              <circle cx="5" cy="18" r="2" stroke="#367BFF" strokeWidth="1.5" />
              <circle cx="19" cy="18" r="2" stroke="#876BFF" strokeWidth="1.5" />
              <path
                d="M6.7 7.4L9.8 10.2M17.3 7.4L14.2 10.2M6.7 16.6L9.8 13.8M17.3 16.6L14.2 13.8"
                stroke="#00D9FF"
                strokeWidth="1.25"
              />
            </svg>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-title font-bold text-[15px] tracking-widest text-on-surface leading-none">
              DATAMIND
            </span>
            <span className="font-mono text-[10px] tracking-widest text-electric-cyan mt-1 leading-none">
              AI COPILOT
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-base/85 border border-outline hover:border-outline-luminous text-on-surface-muted hover:text-electric-cyan text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Landing</span>
          </button>
          <span className="hidden md:inline font-mono text-[11px] text-on-surface-muted">
            Neural Gateway · SOC2 Enclave
          </span>
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-surface-elevated/85 border border-outline hover:border-outline-luminous text-on-surface-muted hover:text-on-surface text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore Demo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Split Stage */}
      <main className="relative z-10 w-full max-w-[1280px] mx-auto px-6 lg:px-12 py-8 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Narrative */}
          <section className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
            <div className="inline-flex items-center gap-2 text-ice-blue font-mono text-[11px] tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-electric-cyan animate-neural-pulse" />
              <ShieldCheck className="w-4 h-4 text-electric-cyan" />
              <span>Zero-Trust Enclave · AES-256 Encrypted</span>
            </div>

            <div className="space-y-3 max-w-xl">
              <h1 className="dm-display-title text-5xl sm:text-6xl text-on-surface hero-title-glow">
                Enter your Neural Workspace
              </h1>
              <p className="text-on-surface-muted text-[15px] leading-relaxed">
                Orchestrate automated data health, real-time anomaly telemetry, and dual-mode
                machine learning pipelines from a single intelligent command center.
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg glass-chip border border-outline/80">
              <Sparkles className="w-4 h-4 text-electric-cyan shrink-0" />
              <span className="font-handwriting text-2xl leading-none text-ice-blue">
                “Your Q4 Revenue Churn pipeline is synced and ready for inference.”
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3.5 w-full max-w-lg pt-2 tabular-nums">
              <div className="glass-chip rounded-xl border border-outline p-3.5 animate-enter delay-1">
                <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                  Active Nodes
                </div>
                <div className="font-title font-bold text-lg text-on-surface mt-1">3.2M</div>
                <div className="font-mono text-[11px] text-electric-cyan mt-0.5">
                  99.4% coherence
                </div>
              </div>
              <div className="glass-chip rounded-xl border border-outline p-3.5 animate-enter delay-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                  Model Accuracy
                </div>
                <div className="font-title font-bold text-lg text-on-surface mt-1">0.941</div>
                <div className="font-mono text-[11px] text-success mt-0.5">XGBoost AUC</div>
              </div>
              <div className="glass-chip rounded-xl border border-outline p-3.5 animate-enter delay-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
                  Enclave Uptime
                </div>
                <div className="font-title font-bold text-lg text-on-surface mt-1">99.98%</div>
                <div className="font-mono text-[11px] text-ice-blue mt-0.5">SOC2 Type II</div>
              </div>
            </div>
          </section>

          {/* Right Auth Card */}
          <section className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto lg:mr-0">
            <div className="glass-panel rounded-2xl relative overflow-hidden p-7 sm:p-8 animate-card-in">
              <div className="absolute top-0 left-0 right-0 h-0.5 overflow-hidden pointer-events-none">
                <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-electric-cyan to-transparent scan-beam" />
              </div>

              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="dm-section-title text-3xl text-on-surface">
                    {authMode === 'signup' ? 'Create Account' : 'Welcome Back'}
                  </h2>
                  <p className="text-xs text-on-surface-muted mt-1">
                    {authMode === 'signup'
                      ? 'Provision a DataMind AI Copilot workspace seat.'
                      : 'Authenticate to resume your active ML workspace.'}
                  </p>
                </div>
                <div
                  className="inline-flex p-0.5 rounded-lg bg-midnight-bg border border-outline shrink-0"
                  role="tablist"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'signin'}
                    onClick={() => {
                      setAuthMode('signin');
                      setBanner(null);
                      clearLoginNotice();
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      authMode === 'signin'
                        ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'signup'}
                    onClick={() => {
                      setAuthMode('signup');
                      setBanner(null);
                      clearLoginNotice();
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      authMode === 'signup'
                        ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'signup' && (
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-on-surface-muted">Full name</span>
                    <div className="relative flex items-center">
                      <User className="w-4 h-4 text-on-surface-muted absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Elena Vance"
                        className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-outline text-on-surface placeholder-on-surface-subtle text-sm focus:outline-none focus:border-electric-cyan focus:ring-1 focus:ring-electric-cyan"
                      />
                    </div>
                  </label>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-on-surface-muted">Work email</span>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-on-surface-muted absolute left-3 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="name@company.com"
                      className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-elevated border border-outline text-on-surface placeholder-on-surface-subtle text-sm focus:outline-none focus:border-electric-cyan focus:ring-1 focus:ring-electric-cyan"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-on-surface-muted">Password</span>
                    <button
                      type="button"
                      onClick={() =>
                        setBanner(`Encrypted recovery link dispatched to ${email || 'your email'}.`)
                      }
                      className="text-xs text-electric-cyan hover:text-ice-blue transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-on-surface-muted absolute left-3 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-surface-elevated border border-outline text-on-surface placeholder-on-surface-subtle text-sm focus:outline-none focus:border-electric-cyan focus:ring-1 focus:ring-electric-cyan"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 p-1 text-on-surface-muted hover:text-electric-cyan"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-4 h-4 rounded bg-surface-elevated border-outline text-electric-cyan focus:ring-electric-cyan"
                  />
                  <span className="text-xs text-on-surface-muted">
                    Keep session active for 14 days
                  </span>
                </label>

                {banner && (
                  <div className="px-3 py-2 rounded-lg bg-electric-cyan/10 border border-electric-cyan/30 text-ice-blue text-xs">
                    {banner}
                  </div>
                )}

                <button
                  type="submit"
                  className="cta-glow w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-electric-cyan text-on-electric-cyan font-semibold text-sm hover:bg-ice-blue"
                >
                  <Zap className="w-4 h-4" />
                  <span>
                    {authMode === 'signup' ? 'Create Workspace Account' : 'Sign In to Workspace'}
                  </span>
                </button>
              </form>

              <div className="relative my-5 flex items-center">
                <div className="flex-grow border-t border-outline" />
                <span className="px-3 font-mono text-[10px] uppercase tracking-widest text-on-surface-subtle">
                  Or continue with
                </span>
                <div className="flex-grow border-t border-outline" />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {['Google', 'GitHub', 'SSO'].map((provider) => (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => handleSso(provider)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-elevated border border-outline hover:border-outline-luminous hover:bg-surface-highest text-on-surface text-xs font-medium transition-colors"
                  >
                    <span>{provider}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-outline/70 flex items-center justify-between text-[11px] font-mono text-on-surface-subtle">
                <span>AES-256 Enclave</span>
                <span>Zero-Trust Auth</span>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-[1280px] mx-auto px-6 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-4 text-[11px] text-on-surface-subtle font-mono">
        <span>© 2026 DataMind AI Copilot.</span>
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => navigate('landing')} className="hover:text-electric-cyan">
            Landing Page
          </button>
          <button type="button" onClick={() => navigate('overview')} className="hover:text-electric-cyan">
            Overview
          </button>
          <button type="button" onClick={() => navigate('data-health')} className="hover:text-electric-cyan">
            Security Enclave
          </button>
          <button type="button" onClick={() => navigate('final-report')} className="hover:text-electric-cyan">
            Compliance
          </button>
        </div>
      </footer>

      {transitioning && (
        <div className="fixed inset-0 z-50 bg-void-bg/95 backdrop-blur-md flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-electric-cyan/10 border border-electric-cyan/50 flex items-center justify-center shadow-[0_0_40px_rgba(0,217,255,0.45)]">
            <ShieldCheck className="w-8 h-8 text-electric-cyan" />
          </div>
          <p className="font-handwriting text-3xl text-ice-blue">
            {verified ? 'Workspace Authenticated' : 'Synchronizing Neural Workspace...'}
          </p>
          <p className="font-mono text-xs text-on-surface-muted tracking-wider">
            {verified ? 'Launching Intelligence Overview' : 'Verifying enclave session'}
          </p>
        </div>
      )}
    </div>
  );
}
