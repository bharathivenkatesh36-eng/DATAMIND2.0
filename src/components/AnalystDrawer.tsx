import { useState, type FormEvent } from 'react';
import { Brain, Send, X } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';

const QUICK_PROMPTS = [
  'Summarize top Q4 churn drivers',
  'Which customer segment needs outreach first?',
  'Explain the XGBoost calibration reliability',
];

export function AnalystDrawer() {
  const {
    analystOpen,
    setAnalystOpen,
    analystMessages,
    analystLoading,
    analystError,
    askAnalyst,
    activeProject,
    healthScore,
    mode,
  } = useWorkspace();
  const [input, setInput] = useState('');

  if (!analystOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || analystLoading) return;
    const q = input;
    setInput('');
    void askAnalyst(q);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-void-bg/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAnalystOpen(false);
      }}
    >
      <aside className="w-full max-w-md h-full bg-midnight-bg border-l border-outline-luminous flex flex-col shadow-2xl animate-enter">
        <div className="px-5 py-4 border-b border-outline flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-electric-cyan/10 border border-outline-luminous flex items-center justify-center shrink-0">
              <Brain className="w-5 h-5 text-electric-cyan" />
            </div>
            <div className="min-w-0">
              <h2 className="dm-section-title text-2xl text-on-surface leading-none">
                AI Analyst
              </h2>
              <p className="font-mono text-[11px] text-on-surface-muted truncate mt-1">
                {activeProject.dataset} · Health {healthScore}/100 ·{' '}
                {mode === 'business' ? 'Executive' : 'Technical'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close AI Analyst"
            onClick={() => setAnalystOpen(false)}
            className="w-8 h-8 rounded-lg bg-surface-base border border-outline text-on-surface-muted hover:text-on-surface flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3.5">
          {analystMessages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl px-4 py-3 text-sm leading-relaxed border ${
                msg.role === 'user'
                  ? 'ml-8 bg-electric-cyan/10 border-electric-cyan/35 text-on-surface'
                  : 'mr-4 bg-surface-base border-outline text-on-surface-muted'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[11px] text-electric-cyan">
                  {msg.role === 'user' ? 'You' : 'DataMind Analyst'}
                </span>
                <span className="font-mono text-[11px] text-on-surface-subtle">
                  {msg.timestamp}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-on-surface">{msg.content}</p>
            </div>
          ))}

          {analystLoading && (
            <div className="mr-4 rounded-xl px-4 py-3 bg-surface-base border border-outline text-xs font-mono text-ice-blue">
              Analyzing {activeProject.dataset} signals...
            </div>
          )}

          {analystError && (
            <div className="rounded-xl px-4 py-3 bg-error/10 border border-error/40 text-xs text-error leading-relaxed">
              {analystError}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-outline bg-space-bg flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void askAnalyst(q)}
                className="px-2.5 py-1 rounded-md bg-surface-elevated border border-outline hover:border-outline-luminous text-[11px] text-on-surface-muted hover:text-ice-blue transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about trends, anomalies, or forecasts..."
              className="flex-1 px-3 py-2 rounded-lg bg-surface-base border border-outline text-sm text-on-surface placeholder-on-surface-subtle focus:outline-none focus:border-electric-cyan"
            />
            <button
              type="submit"
              disabled={analystLoading || !input.trim()}
              aria-label="Send question"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-electric-cyan text-on-electric-cyan hover:bg-ice-blue disabled:opacity-50 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
