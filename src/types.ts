export type RouteId =
  | 'landing'
  | 'login'
  | 'overview'
  | 'projects'
  | 'ingestion'
  | 'data-health'
  | 'ai-cleaning'
  | 'analysis-goal'
  | 'goal-dashboard'
  | 'insights'
  | 'ml-lab'
  | 'autopilot-hub'
  | 'ml-training'
  | 'predictions'
  | 'predictions-business'
  | 'final-report';

export type DepthMode = 'data-scientist' | 'business';

export interface ProjectRecord {
  id: string;
  name: string;
  dataset: string;
  datasetStatus: string;
  datasetTone: 'success' | 'warning' | 'ice-blue';
  status: 'completed' | 'active';
  stage: string;
  progress: number;
  modified: string;
  order: number;
  model: string;
  route: RouteId;
  destLabel: string;
  rows: number;
}

export interface CleaningOption {
  id: string;
  label: string;
  afterSummary: string;
  deltaPts: number;
}

export interface CleaningRule {
  id: string;
  column: string;
  issueType: string;
  title: string;
  description: string;
  recommendedMethod: string;
  selectedMethod: string;
  beforeText: string;
  afterText: string;
  deltaPts: number;
  status: 'applied' | 'pending' | 'skipped';
  options: CleaningOption[];
}

export interface VersionSnapshot {
  id: string;
  version: string;
  label: string;
  score: number;
  delta: number;
  rows: number;
  timestamp: string;
  ruleStatuses: Record<string, 'applied' | 'pending' | 'skipped'>;
}

export interface InferredColumn {
  name: string;
  inferredType: string;
  nullRate: string;
  samples: string;
  include: boolean;
}

export interface DatasetInfo {
  name: string;
  sizeLabel: string;
  rows: number;
  cols: number;
  format: 'CSV' | 'XLSX' | 'XLS' | 'JSON';
  columns: InferredColumn[];
}

export type GoalId =
  | 'trends'
  | 'problems'
  | 'products'
  | 'customers'
  | 'performance'
  | 'predict'
  | 'complete'
  | 'custom';

export type MlModelId =
  | 'xgboost'
  | 'random-forest'
  | 'logistic'
  | 'gb-regressor'
  | 'ridge'
  | 'kmeans'
  | 'dbscan'
  | 'gmm';

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  tone: 'cyan' | 'success' | 'warning' | 'violet';
}

export interface AnalystMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  initials: string;
}
