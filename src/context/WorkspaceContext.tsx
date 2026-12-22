import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  INITIAL_ACTIVITY,
  INITIAL_CLEANING_RULES,
  INITIAL_FEATURES,
  INITIAL_PROJECTS,
  INITIAL_SNAPSHOTS,
  SAMPLE_DATASETS,
} from '../data/mockWorkspace';
import type {
  ActivityItem,
  AnalystMessage,
  CleaningRule,
  DatasetInfo,
  DepthMode,
  GoalId,
  MlModelId,
  ProjectRecord,
  RouteId,
  UserProfile,
  VersionSnapshot,
} from '../types';

export interface HyperparamsState {
  nEstimators: number;
  maxDepth: number;
  learningRate: number;
  l2Reg: number;
  cvFolds: '3-Fold Rapid Sweep' | '5-Fold Stratified CV' | '10-Fold Stratified CV';
}

export interface FeatureFlag {
  id: string;
  label: string;
  active: boolean;
}

interface PersistedState {
  projects: ProjectRecord[];
  activeProjectId: string;
  mode: DepthMode;
  cleaningRules: CleaningRule[];
  snapshots: VersionSnapshot[];
  selectedGoal: GoalId;
  executionBehavior: 'exact' | 'ai-analyst';
  customQuestion: string;
  selectedModel: MlModelId;
  hyperparams: HyperparamsState;
  features: FeatureFlag[];
  approvedPlaybooks: string[];
  activity: ActivityItem[];
  activeDataset: DatasetInfo;
  user: UserProfile;
  autoPilotObjective: 'churn' | 'ltv' | 'segments';
}

const STORAGE_KEY = 'datamind_workspace_v1';

const DEFAULT_USER: UserProfile = {
  name: 'Elena Vance',
  email: 'elena.vance@datamind.ai',
  role: 'Lead Data Scientist',
  initials: 'EV',
};

const DEFAULT_STATE: PersistedState = {
  projects: INITIAL_PROJECTS,
  activeProjectId: INITIAL_PROJECTS[0].id,
  mode: 'data-scientist',
  cleaningRules: INITIAL_CLEANING_RULES,
  snapshots: INITIAL_SNAPSHOTS,
  selectedGoal: 'customers',
  executionBehavior: 'ai-analyst',
  customQuestion: '',
  selectedModel: 'xgboost',
  hyperparams: {
    nEstimators: 240,
    maxDepth: 6,
    learningRate: 0.05,
    l2Reg: 1.5,
    cvFolds: '5-Fold Stratified CV',
  },
  features: INITIAL_FEATURES,
  approvedPlaybooks: [],
  activity: INITIAL_ACTIVITY,
  activeDataset: SAMPLE_DATASETS[0],
  user: DEFAULT_USER,
  autoPilotObjective: 'churn',
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      hyperparams: { ...DEFAULT_STATE.hyperparams, ...(parsed.hyperparams ?? {}) },
      user: { ...DEFAULT_STATE.user, ...(parsed.user ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface WorkspaceContextValue extends PersistedState {
  route: RouteId;
  navigate: (next: RouteId, opts?: { skipTransition?: boolean }) => void;
  loginTab: 'signin' | 'signup';
  loginNotice: string | null;
  openAuth: (tab: 'signin' | 'signup', notice?: string | null) => void;
  clearLoginNotice: () => void;
  activeProject: ProjectRecord;
  setActiveProjectId: (id: string) => void;
  setMode: (mode: DepthMode) => void;
  createProject: (name: string, goal: string) => ProjectRecord;
  setActiveDataset: (dataset: DatasetInfo) => void;
  toggleDatasetColumn: (colName: string) => void;
  updateColumnType: (colName: string, inferredType: string) => void;
  healthScore: number;
  baseHealthScore: number;
  acceptCleaningRule: (ruleId: string) => void;
  skipCleaningRule: (ruleId: string) => void;
  customizeCleaningRule: (ruleId: string, optionId: string) => void;
  acceptAllCleaningRules: () => void;
  restoreSnapshot: (snapshotId: string) => void;
  setSelectedGoal: (goal: GoalId) => void;
  setExecutionBehavior: (b: 'exact' | 'ai-analyst') => void;
  setCustomQuestion: (q: string) => void;
  setSelectedModel: (m: MlModelId) => void;
  updateHyperparams: (patch: Partial<HyperparamsState>) => void;
  toggleFeature: (id: string) => void;
  setAutoPilotObjective: (obj: 'churn' | 'ltv' | 'segments') => void;
  toggleApprovePlaybook: (id: string) => void;
  addActivity: (title: string, detail: string, tone?: ActivityItem['tone']) => void;
  signInUser: (profile: Partial<UserProfile>) => void;
  createModalOpen: boolean;
  setCreateModalOpen: (open: boolean) => void;
  analystOpen: boolean;
  setAnalystOpen: (open: boolean) => void;
  analystMessages: AnalystMessage[];
  analystLoading: boolean;
  analystError: string | null;
  askAnalyst: (question: string) => Promise<void>;
  toast: string | null;
  showToast: (message: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [route, setRoute] = useState<RouteId>('landing');
  const [loginTab, setLoginTab] = useState<'signin' | 'signup'>('signin');
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [analystOpen, setAnalystOpen] = useState(false);
  const [analystLoading, setAnalystLoading] = useState(false);
  const [analystError, setAnalystError] = useState<string | null>(null);
  const [analystMessages, setAnalystMessages] = useState<AnalystMessage[]>([
    {
      id: 'init-msg',
      role: 'assistant',
      content:
        'Connected to Q4 Revenue Churn (churn_telemetry_2026.csv · 148,606 cleaned rows). Ask about churn drivers, anomalies, cohort retention, or model calibration.',
      timestamp: 'Just now',
    },
  ]);
  const [toast, setToast] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const navigate = useCallback((next: RouteId) => {
    setRoute(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuth = useCallback((tab: 'signin' | 'signup', notice: string | null = null) => {
    setLoginTab(tab);
    setLoginNotice(notice);
    setRoute('login');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearLoginNotice = useCallback(() => {
    setLoginNotice(null);
  }, []);

  const addActivity = useCallback(
    (title: string, detail: string, tone: ActivityItem['tone'] = 'cyan') => {
      setState((prev) => ({
        ...prev,
        activity: [
          { id: `act-${Date.now()}`, title, detail, time: 'Just now', tone },
          ...prev.activity.slice(0, 9),
        ],
      }));
    },
    [],
  );

  const setActiveProjectId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeProjectId: id }));
  }, []);

  const setMode = useCallback((mode: DepthMode) => {
    setState((prev) => ({ ...prev, mode }));
    setRoute((curr) => {
      if (curr === 'predictions' && mode === 'business') return 'predictions-business';
      if (curr === 'predictions-business' && mode === 'data-scientist') return 'predictions';
      return curr;
    });
  }, []);

  const createProject = useCallback(
    (name: string, goal: string) => {
      const cleanName = name.trim() || 'Untitled Analysis Pipeline';
      const newProj: ProjectRecord = {
        id: `proj-${Date.now()}`,
        name: cleanName,
        dataset: 'awaiting_upload.csv',
        datasetStatus: 'Ingestion Pending',
        datasetTone: 'ice-blue',
        status: 'active',
        stage: '1 / 7 · Upload Data',
        progress: 14,
        modified: 'Just now',
        order: 0,
        model: goal.includes('LTV')
          ? 'Gradient Boosting'
          : goal.includes('Cohort')
            ? 'K-Means (k=4)'
            : 'Pending Goal',
        route: 'ingestion',
        destLabel: 'Upload Data',
        rows: 0,
      };
      setState((prev) => ({
        ...prev,
        projects: [newProj, ...prev.projects.map((p) => ({ ...p, order: p.order + 1 }))],
        activeProjectId: newProj.id,
        activity: [
          { id: `act-${Date.now()}`, title: 'Project created', detail: cleanName, time: 'Just now', tone: 'cyan' },
          ...prev.activity.slice(0, 9),
        ],
      }));
      showToast(`Created workspace "${cleanName}"`);
      return newProj;
    },
    [showToast],
  );

  const setActiveDataset = useCallback((dataset: DatasetInfo) => {
    setState((prev) => ({
      ...prev,
      activeDataset: dataset,
      projects: prev.projects.map((p) =>
        p.id === prev.activeProjectId
          ? {
              ...p,
              dataset: dataset.name,
              rows: dataset.rows,
              datasetStatus: `Ingested · ${(dataset.rows / 1000).toFixed(1)}k rows`,
              datasetTone: 'ice-blue',
              modified: 'Just now',
            }
          : p,
      ),
    }));
  }, []);

  const toggleDatasetColumn = useCallback((colName: string) => {
    setState((prev) => ({
      ...prev,
      activeDataset: {
        ...prev.activeDataset,
        columns: prev.activeDataset.columns.map((c) =>
          c.name === colName ? { ...c, include: !c.include } : c,
        ),
      },
    }));
  }, []);

  const updateColumnType = useCallback((colName: string, inferredType: string) => {
    setState((prev) => ({
      ...prev,
      activeDataset: {
        ...prev.activeDataset,
        columns: prev.activeDataset.columns.map((c) =>
          c.name === colName ? { ...c, inferredType } : c,
        ),
      },
    }));
  }, []);

  const baseHealthScore = 86;
  const healthScore = useMemo(() => {
    const gain = state.cleaningRules
      .filter((r) => r.status === 'applied')
      .reduce((sum, r) => sum + r.deltaPts, 0);
    return Math.min(100, baseHealthScore + gain);
  }, [state.cleaningRules]);

  const applyRuleUpdate = useCallback(
    (updater: (rules: CleaningRule[]) => CleaningRule[], snapshotLabel?: string) => {
      setState((prev) => {
        const nextRules = updater(prev.cleaningRules);
        const gain = nextRules
          .filter((r) => r.status === 'applied')
          .reduce((sum, r) => sum + r.deltaPts, 0);
        const nextScore = Math.min(100, baseHealthScore + gain);
        const ruleStatuses: Record<string, 'applied' | 'pending' | 'skipped'> = {};
        nextRules.forEach((r) => {
          ruleStatuses[r.id] = r.status;
        });

        let nextSnapshots = prev.snapshots;
        if (snapshotLabel) {
          const major = 1;
          const minor = prev.snapshots.length;
          const prevGain = prev.cleaningRules
            .filter((r) => r.status === 'applied')
            .reduce((sum, r) => sum + r.deltaPts, 0);
          const snap: VersionSnapshot = {
            id: `snap-${Date.now()}`,
            version: `v${major}.${minor}`,
            label: snapshotLabel,
            score: nextScore,
            delta: gain - prevGain,
            rows: nextRules.find((r) => r.id === 'rule-dupes')?.status === 'applied' ? 148606 : 148920,
            timestamp: 'Just now',
            ruleStatuses,
          };
          nextSnapshots = [snap, ...prev.snapshots].slice(0, 6);
        }

        return { ...prev, cleaningRules: nextRules, snapshots: nextSnapshots };
      });
    },
    [],
  );

  const acceptCleaningRule = useCallback(
    (ruleId: string) => {
      const rule = state.cleaningRules.find((r) => r.id === ruleId);
      if (!rule) return;
      applyRuleUpdate(
        (rules) => rules.map((r) => (r.id === ruleId ? { ...r, status: 'applied' } : r)),
        `Applied ${rule.issueType} on ${rule.column}`,
      );
      addActivity('Cleaning rule applied', `${rule.column} (${rule.selectedMethod})`, 'success');
      showToast(`Applied rule on ${rule.column} (+${rule.deltaPts} pts)`);
    },
    [state.cleaningRules, applyRuleUpdate, addActivity, showToast],
  );

  const skipCleaningRule = useCallback(
    (ruleId: string) => {
      const rule = state.cleaningRules.find((r) => r.id === ruleId);
      if (!rule) return;
      applyRuleUpdate((rules) => rules.map((r) => (r.id === ruleId ? { ...r, status: 'skipped' } : r)));
      showToast(`Skipped ${rule.column} rule`);
    },
    [state.cleaningRules, applyRuleUpdate, showToast],
  );

  const customizeCleaningRule = useCallback(
    (ruleId: string, optionId: string) => {
      const rule = state.cleaningRules.find((r) => r.id === ruleId);
      const opt = rule?.options.find((o) => o.id === optionId);
      if (!rule || !opt) return;
      applyRuleUpdate(
        (rules) =>
          rules.map((r) =>
            r.id === ruleId
              ? {
                  ...r,
                  selectedMethod: opt.label,
                  afterText: opt.afterSummary,
                  deltaPts: opt.deltaPts,
                  status: 'applied',
                }
              : r,
          ),
        `Custom ${opt.label.split(' ')[0]} on ${rule.column}`,
      );
      showToast(`Updated ${rule.column}: ${opt.label}`);
    },
    [state.cleaningRules, applyRuleUpdate, showToast],
  );

  const acceptAllCleaningRules = useCallback(() => {
    applyRuleUpdate(
      (rules) => rules.map((r) => ({ ...r, status: 'applied' })),
      'Accepted all recommended rules',
    );
    addActivity('AI Cleaning completed', 'All 3 recommended rules applied', 'success');
    showToast('All recommended cleaning rules applied');
  }, [applyRuleUpdate, addActivity, showToast]);

  const restoreSnapshot = useCallback(
    (snapshotId: string) => {
      const snap = state.snapshots.find((s) => s.id === snapshotId);
      if (!snap) return;
      setState((prev) => ({
        ...prev,
        cleaningRules: prev.cleaningRules.map((r) => ({
          ...r,
          status: snap.ruleStatuses[r.id] ?? 'pending',
        })),
      }));
      showToast(`Restored snapshot ${snap.version} (${snap.score}/100)`);
    },
    [state.snapshots, showToast],
  );

  const setSelectedGoal = useCallback((selectedGoal: GoalId) => {
    setState((prev) => ({ ...prev, selectedGoal }));
  }, []);

  const setExecutionBehavior = useCallback((executionBehavior: 'exact' | 'ai-analyst') => {
    setState((prev) => ({ ...prev, executionBehavior }));
  }, []);

  const setCustomQuestion = useCallback((customQuestion: string) => {
    setState((prev) => ({ ...prev, customQuestion }));
  }, []);

  const setSelectedModel = useCallback((selectedModel: MlModelId) => {
    setState((prev) => ({ ...prev, selectedModel }));
  }, []);

  const updateHyperparams = useCallback((patch: Partial<HyperparamsState>) => {
    setState((prev) => ({ ...prev, hyperparams: { ...prev.hyperparams, ...patch } }));
  }, []);

  const toggleFeature = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      features: prev.features.map((f) => (f.id === id ? { ...f, active: !f.active } : f)),
    }));
  }, []);

  const setAutoPilotObjective = useCallback((autoPilotObjective: 'churn' | 'ltv' | 'segments') => {
    setState((prev) => ({ ...prev, autoPilotObjective }));
  }, []);

  const toggleApprovePlaybook = useCallback(
    (id: string) => {
      setState((prev) => {
        const exists = prev.approvedPlaybooks.includes(id);
        const next = exists
          ? prev.approvedPlaybooks.filter((x) => x !== id)
          : [...prev.approvedPlaybooks, id];
        return { ...prev, approvedPlaybooks: next };
      });
      showToast('Playbook approval status updated');
    },
    [showToast],
  );

  const signInUser = useCallback((profile: Partial<UserProfile>) => {
    setState((prev) => {
      const name = profile.name?.trim() || prev.user.name;
      const initials = name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('') || 'EV';
      return {
        ...prev,
        user: {
          ...prev.user,
          ...profile,
          name,
          initials,
        },
      };
    });
  }, []);

  const activeProject = useMemo(
    () => state.projects.find((p) => p.id === state.activeProjectId) ?? state.projects[0],
    [state.projects, state.activeProjectId],
  );

  const askAnalyst = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed) return;
      setAnalystOpen(true);
      setAnalystError(null);
      setAnalystLoading(true);

      const userMsg: AnalystMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: 'Just now',
      };
      setAnalystMessages((prev) => [...prev, userMsg]);

      try {
        const res = await fetch('/api/analyst', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: trimmed,
            context: {
              projectName: activeProject.name,
              datasetName: activeProject.dataset,
              rows: activeProject.rows || state.activeDataset.rows,
              healthScore,
              mode: state.mode,
              activeGoal: state.selectedGoal,
              activeModel: state.selectedModel,
              columns: state.activeDataset.columns.map((c) => c.name),
            },
          }),
        });

        const data = (await res.json()) as { answer?: string; error?: string };
        if (!res.ok || !data.answer) {
          throw new Error(data.error || `Request failed (${res.status})`);
        }

        setAnalystMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: data.answer!,
            timestamp: 'Just now',
          },
        ]);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unable to reach AI Analyst.';
        setAnalystError(message);
      } finally {
        setAnalystLoading(false);
      }
    },
    [activeProject, healthScore, state.activeDataset, state.mode, state.selectedGoal, state.selectedModel],
  );

  const value: WorkspaceContextValue = {
    ...state,
    route,
    navigate,
    loginTab,
    loginNotice,
    openAuth,
    clearLoginNotice,
    activeProject,
    setActiveProjectId,
    setMode,
    createProject,
    setActiveDataset,
    toggleDatasetColumn,
    updateColumnType,
    healthScore,
    baseHealthScore,
    acceptCleaningRule,
    skipCleaningRule,
    customizeCleaningRule,
    acceptAllCleaningRules,
    restoreSnapshot,
    setSelectedGoal,
    setExecutionBehavior,
    setCustomQuestion,
    setSelectedModel,
    updateHyperparams,
    toggleFeature,
    setAutoPilotObjective,
    toggleApprovePlaybook,
    addActivity,
    signInUser,
    createModalOpen,
    setCreateModalOpen,
    analystOpen,
    setAnalystOpen,
    analystMessages,
    analystLoading,
    analystError,
    askAnalyst,
    toast,
    showToast,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
