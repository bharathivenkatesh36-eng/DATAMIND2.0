import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bell,
  Brain,
  ChevronsUpDown,
  CloudUpload,
  Cpu,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  PanelLeft,
  Plus,
  ShieldCheck,
  Sparkles,
  Table2,
  Target,
  TrendingUp,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { RouteId } from '../types';
import { NeuralCanvas, type NeuralCanvasVariant } from './NeuralCanvas';
import { CreateProjectModal } from './CreateProjectModal';
import { AnalystDrawer } from './AnalystDrawer';

interface AppShellProps {
  breadcrumb: string;
  children: ReactNode;
  footer?: ReactNode;
  ambientVariant?: NeuralCanvasVariant | 'none';
}

const PIPELINE_ITEMS: { route: RouteId; label: string; icon: LucideIcon; aliases?: RouteId[] }[] = [
  { route: 'ingestion', label: '1. Upload Data', icon: CloudUpload },
  { route: 'data-health', label: '2. Data Health', icon: ShieldCheck },
  { route: 'ai-cleaning', label: '3. AI Cleaning', icon: Sparkles },
  { route: 'analysis-goal', label: '4. Analysis Goal', icon: Target, aliases: ['goal-dashboard'] },
  { route: 'insights', label: '5. Insights', icon: Lightbulb },
  { route: 'ml-lab', label: 'ML Laboratory', icon: Cpu, aliases: ['autopilot-hub', 'ml-training'] },
  { route: 'predictions', label: '6. Predictions', icon: TrendingUp, aliases: ['predictions-business'] },
  { route: 'final-report', label: '7. Final Report', icon: FileText },
];

export function AppShell({ breadcrumb, children, footer, ambientVariant = 'ambient-neural' }: AppShellProps) {
  const {
    route,
    navigate,
    mode,
    setMode,
    projects,
    activeProject,
    setActiveProjectId,
    setCreateModalOpen,
    setAnalystOpen,
    activity,
    user,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    toast,
  } = useWorkspace();

  const [wsOpen, setWsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const wsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!wsOpen) return;
    const onOutsideClick = (e: MouseEvent) => {
      if (wsRef.current && !wsRef.current.contains(e.target as Node)) {
        setWsOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, [wsOpen]);

  const isNavActive = (itemRoute: RouteId, aliases?: RouteId[]) =>
    route === itemRoute || (aliases ? aliases.includes(route) : false);

  const renderSidebarContent = (isCollapsed: boolean) => (
    <div className="flex flex-col h-full min-h-0 font-mono tabular-nums">
      {/* Brand Header (pinned) */}
      <div
        className={`h-14 shrink-0 border-b border-outline flex items-center gap-2 ${
          isCollapsed ? 'justify-center px-0' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('overview')}
          title="DataMind AI Copilot"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan rounded text-left"
        >
            <div className="w-8 h-8 rounded-md bg-surface-highest border border-outline-luminous flex items-center justify-center shrink-0">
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
                  strokeOpacity="0.75"
                />
              </svg>
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="text-[15px] font-semibold tracking-[0.12em] text-on-surface leading-none whitespace-nowrap">
                  DATAMIND
                </span>
                <span className="text-[10px] text-electric-cyan tracking-[0.1em] leading-none mt-1 whitespace-nowrap">
                  AI COPILOT
                </span>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-on-surface-muted hover:text-on-surface"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace selector & New Project */}
        {!isCollapsed && (
          <div className="p-3 shrink-0 border-b border-outline flex flex-col gap-2.5">
            <div ref={wsRef} className="relative">
              <button
                type="button"
                aria-expanded={wsOpen}
                onClick={() => setWsOpen((o) => !o)}
                className="w-full px-3 py-2 rounded-md bg-surface-base border border-outline hover:border-outline-luminous flex items-center justify-between gap-2 text-left transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-electric-cyan shrink-0" />
                  <span className="text-[12px] text-on-surface truncate">{activeProject.name}</span>
                </span>
                <ChevronsUpDown className="w-3.5 h-3.5 text-on-surface-muted shrink-0" />
              </button>
              {wsOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-lg bg-surface-elevated border border-outline-luminous shadow-2xl py-1 max-h-56 overflow-y-auto">
                  {projects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActiveProjectId(p.id);
                        setWsOpen(false);
                        navigate(p.route);
                      }}
                      className={`w-full px-3 py-2 text-left text-[12px] flex items-center justify-between hover:bg-surface-highest transition-colors ${
                        p.id === activeProject.id ? 'text-electric-cyan font-semibold' : 'text-on-surface-muted'
                      }`}
                    >
                      <span className="truncate">{p.name}</span>
                      <span className="text-[10px] opacity-75 shrink-0 ml-2">{p.progress}%</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCreateModalOpen(true);
              }}
              className="cta-glow w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-electric-cyan text-on-electric-cyan text-[12px] font-semibold tracking-wider hover:bg-ice-blue whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          </div>
        )}

        {/* Scrollable Navigation Links */}
        <nav aria-label="Workspace Journey" className="flex-1 min-h-0 overflow-y-auto p-3 flex flex-col gap-1">
          <button
            type="button"
            title="Overview"
            onClick={() => navigate('overview')}
            className={`flex items-center gap-3 rounded-md text-[12px] transition-colors border whitespace-nowrap ${
              isCollapsed ? 'w-10 h-10 mx-auto justify-center px-0' : 'px-3 py-2'
            } ${
              route === 'overview'
                ? 'bg-surface-highest border-outline-luminous text-electric-cyan font-semibold'
                : 'border-transparent text-on-surface-muted hover:text-on-surface hover:bg-surface-base'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Overview</span>}
          </button>

          <button
            type="button"
            title="Projects"
            onClick={() => navigate('projects')}
            className={`flex items-center gap-3 rounded-md text-[12px] transition-colors border whitespace-nowrap ${
              isCollapsed ? 'w-10 h-10 mx-auto justify-center px-0' : 'px-3 py-2'
            } ${
              route === 'projects'
                ? 'bg-surface-highest border-outline-luminous text-electric-cyan font-semibold'
                : 'border-transparent text-on-surface-muted hover:text-on-surface hover:bg-surface-base'
            }`}
          >
            <FolderOpen className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Projects</span>}
          </button>

          {!isCollapsed ? (
            <div className="my-2 px-3 flex items-center justify-between text-[11px]">
              <span className="text-on-surface-subtle tracking-wider uppercase">Pipeline Steps</span>
              <span className="text-electric-cyan">7 / 7</span>
            </div>
          ) : (
            <div className="my-2 mx-2 border-t border-outline" />
          )}

          {PIPELINE_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.route, item.aliases);
            const targetRoute: RouteId =
              item.route === 'predictions' && mode === 'business'
                ? 'predictions-business'
                : item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(targetRoute)}
                title={item.label}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-md text-[12px] transition-colors border whitespace-nowrap ${
                  isCollapsed ? 'w-10 h-10 mx-auto justify-center px-0' : 'px-3 py-2'
                } ${
                  active
                    ? 'bg-surface-highest border-outline-luminous text-electric-cyan font-semibold'
                    : 'border-transparent text-on-surface-muted hover:text-on-surface hover:bg-surface-base'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-electric-cyan' : 'text-on-surface-muted'}`}
                />
                {!isCollapsed && (
                  <>
                    <span className="truncate flex-1 text-left">{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        active ? 'bg-electric-cyan animate-neural-pulse' : 'bg-success/80'
                      }`}
                    />
                  </>
                )}
              </button>
            );
          })}
        </nav>

      {/* Bottom utility & profile (pinned) */}
      <div className="p-3 shrink-0 border-t border-outline flex flex-col gap-1">
        <button
          type="button"
          title="AI Analyst"
          onClick={() => {
            setMobileMenuOpen(false);
            setAnalystOpen(true);
          }}
          className={`flex items-center gap-3 rounded-md text-[12px] text-on-surface-muted hover:text-electric-cyan hover:bg-surface-base transition-colors whitespace-nowrap ${
            isCollapsed ? 'w-10 h-10 mx-auto justify-center px-0' : 'px-3 py-2'
          }`}
        >
          <Brain className="w-4 h-4 shrink-0 text-electric-cyan" />
          {!isCollapsed && <span>AI Analyst</span>}
        </button>

        <div
          className={`mt-2 pt-2 border-t border-outline flex items-center gap-2.5 py-1.5 ${
            isCollapsed ? 'justify-center px-0' : 'px-2'
          }`}
        >
          <div
            title={`${user.name} · ${user.role}`}
            className="w-8 h-8 rounded-full bg-surface-highest border border-outline-luminous flex items-center justify-center shrink-0"
          >
            <span className="text-[11px] text-electric-cyan">{user.initials}</span>
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] text-on-surface truncate">{user.name}</span>
              <span className="text-[10px] text-on-surface-muted truncate">{user.role}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-void-bg text-on-surface relative overflow-x-clip">
      {ambientVariant !== 'none' && (
        <NeuralCanvas
          variant={ambientVariant}
          className={`fixed inset-0 w-full h-full pointer-events-none z-0 ${
            ambientVariant === 'ingestion-grid' ? 'opacity-90' : 'opacity-80'
          }`}
        />
      )}

      {/* Desktop Sidebar (sticky full-viewport height) */}
      <aside
        className={`sticky top-0 h-screen z-20 shrink-0 bg-midnight-bg/95 backdrop-blur-xs border-r border-outline hidden lg:flex flex-col transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-void-bg/80 backdrop-blur-sm flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="w-64 max-w-[85vw] h-full bg-midnight-bg border-r border-outline flex flex-col">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-14 sticky top-0 z-30 bg-midnight-bg/92 backdrop-blur-xs border-b border-outline px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-md bg-surface-base border border-outline text-on-surface-muted hover:text-electric-cyan"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label="Toggle navigation sidebar"
              className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-md bg-surface-base border border-outline text-on-surface-muted hover:text-electric-cyan hover:border-outline-luminous transition-colors shrink-0"
            >
              <PanelLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 min-w-0 text-sm">
              <button
                type="button"
                onClick={() => navigate('overview')}
                className="font-mono text-xs text-electric-cyan hover:text-ice-blue shrink-0 whitespace-nowrap"
              >
                Workspace
              </button>
              <span className="text-on-surface-subtle shrink-0">/</span>
              <span className="text-xs sm:text-sm font-medium text-on-surface truncate">
                {breadcrumb}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('data-health')}
              className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-base border border-outline hover:border-outline-luminous text-on-surface-muted hover:text-on-surface transition-colors max-w-[230px] ml-1 shrink-0"
            >
              <Table2 className="w-3.5 h-3.5 text-ice-blue shrink-0" />
              <span className="font-mono text-[11px] truncate">{activeProject.dataset}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Analysis depth mode"
              className="hidden sm:inline-flex items-center p-0.5 rounded-full bg-surface-elevated border border-outline shrink-0"
            >
              <button
                type="button"
                onClick={() => setMode('business')}
                aria-pressed={mode === 'business'}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'business'
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Business Mode
              </button>
              <button
                type="button"
                onClick={() => setMode('data-scientist')}
                aria-pressed={mode === 'data-scientist'}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'data-scientist'
                    ? 'bg-electric-cyan text-on-electric-cyan font-semibold'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Data Scientist Mode
              </button>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-surface-elevated text-on-surface-muted border border-outline hover:text-electric-cyan hover:border-outline-luminous transition-colors"
              >
                <Bell className="w-4 h-4" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-surface-elevated border border-outline-luminous shadow-2xl p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-outline">
                    <span className="font-mono text-xs text-electric-cyan">Recent Events</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-on-surface-muted hover:text-on-surface"
                    >
                      Close
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {activity.slice(0, 4).map((a) => (
                      <div key={a.id} className="text-xs pb-2 border-b border-outline/60 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-on-surface">{a.title}</span>
                          <span className="font-mono text-[10px] text-on-surface-subtle">{a.time}</span>
                        </div>
                        <p className="text-on-surface-muted mt-0.5">{a.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                type="button"
                aria-label="User profile menu"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="w-9 h-9 rounded-full bg-surface-elevated border border-outline-luminous flex items-center justify-center text-electric-cyan hover:border-electric-cyan transition-colors font-mono text-xs"
              >
                {user.initials}
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-surface-elevated border border-outline-luminous shadow-2xl p-2 z-40">
                  <div className="px-3 py-2 border-b border-outline mb-1">
                    <p className="text-xs font-semibold text-on-surface">{user.name}</p>
                    <p className="font-mono text-[11px] text-on-surface-muted truncate">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('projects');
                    }}
                    className="w-full px-3 py-2 rounded-md text-left text-xs text-on-surface-muted hover:text-on-surface hover:bg-surface-highest transition-colors"
                  >
                    Switch Project
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('landing');
                    }}
                    className="w-full px-3 py-2 rounded-md text-left text-xs text-on-surface-muted hover:text-electric-cyan hover:bg-surface-highest transition-colors"
                  >
                    View Landing Page
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('login');
                    }}
                    className="w-full px-3 py-2 rounded-md text-left text-xs text-error hover:bg-error/10 transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Open Login Screen</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-5 lg:p-8 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {footer && (
          <footer className="mt-auto border-t border-outline bg-midnight-bg/95 px-5 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
            {footer}
          </footer>
        )}
      </div>

      {/* Global Overlays */}
      <CreateProjectModal />
      <AnalystDrawer />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-lg bg-surface-highest border border-electric-cyan/60 text-xs font-mono text-ice-blue shadow-2xl animate-enter"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
