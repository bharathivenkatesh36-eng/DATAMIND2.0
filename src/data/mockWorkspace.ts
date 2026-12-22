import type {
  ActivityItem,
  CleaningRule,
  DatasetInfo,
  GoalId,
  MlModelId,
  ProjectRecord,
  VersionSnapshot,
} from '../types';

export const NEURAL_CORE_IMAGE = '/src/assets/images/neural_core_accent_1797944855205.jpg';

export const INITIAL_PROJECTS: ProjectRecord[] = [
  {
    id: 'q4-churn',
    name: 'Q4 Revenue Churn',
    dataset: 'churn_telemetry_2026.csv',
    datasetStatus: 'Clean · 98.4%',
    datasetTone: 'success',
    status: 'completed',
    stage: '7 / 7 · Final Report',
    progress: 100,
    modified: '14m ago',
    order: 1,
    model: 'XGBoost 0.941 AUC',
    route: 'final-report',
    destLabel: 'Final Report',
    rows: 148606,
  },
  {
    id: 'enterprise-ltv',
    name: 'Enterprise Expansion LTV',
    dataset: 'b2b_seat_usage_q4.parquet',
    datasetStatus: 'Clean · 96.1%',
    datasetTone: 'success',
    status: 'active',
    stage: '5 / 7 · Insights',
    progress: 72,
    modified: '2h ago',
    order: 2,
    model: 'Gradient Boosting',
    route: 'insights',
    destLabel: 'Insights',
    rows: 92410,
  },
  {
    id: 'support-pulse',
    name: 'Support Escalation Pulse',
    dataset: 'zendesk_tickets_2026.csv',
    datasetStatus: 'Cleaning Required',
    datasetTone: 'warning',
    status: 'active',
    stage: '3 / 7 · AI Cleaning',
    progress: 48,
    modified: 'Yesterday',
    order: 3,
    model: 'Random Forest',
    route: 'ai-cleaning',
    destLabel: 'AI Cleaning',
    rows: 54120,
  },
  {
    id: 'onboarding-funnel',
    name: 'SaaS Onboarding Funnel',
    dataset: 'activation_events_dec.json',
    datasetStatus: 'Health Audited',
    datasetTone: 'ice-blue',
    status: 'active',
    stage: '4 / 7 · Analysis Goal',
    progress: 58,
    modified: '2d ago',
    order: 4,
    model: 'Auto-Pilot ML',
    route: 'analysis-goal',
    destLabel: 'Analysis Goal',
    rows: 31800,
  },
  {
    id: 'apac-renewal',
    name: 'APAC Renewal Cohort',
    dataset: 'apac_arr_ledger_2026.csv',
    datasetStatus: 'Clean · 99.1%',
    datasetTone: 'success',
    status: 'completed',
    stage: '7 / 7 · Final Report',
    progress: 100,
    modified: '4d ago',
    order: 5,
    model: 'K-Means (k=4)',
    route: 'final-report',
    destLabel: 'Final Report',
    rows: 17254,
  },
  {
    id: 'payment-recovery',
    name: 'Payment Failure Recovery',
    dataset: 'stripe_dunning_logs.csv',
    datasetStatus: 'Ingested · 84k rows',
    datasetTone: 'ice-blue',
    status: 'active',
    stage: '2 / 7 · Data Health',
    progress: 28,
    modified: '6d ago',
    order: 6,
    model: 'Pending Goal',
    route: 'data-health',
    destLabel: 'Data Health',
    rows: 84000,
  },
];

export const SAMPLE_DATASETS: DatasetInfo[] = [
  {
    name: 'customer_churn_q4.csv',
    sizeLabel: '12.4 MB',
    rows: 48200,
    cols: 19,
    format: 'CSV',
    columns: [
      { name: 'customer_id', inferredType: 'String (ID)', nullRate: '0.0%', samples: 'CUS-88412, CUS-88413, CUS-88419', include: true },
      { name: 'tenure_months', inferredType: 'Int64', nullRate: '0.0%', samples: '14, 36, 4, 29', include: true },
      { name: 'monthly_spend_usd', inferredType: 'Float64', nullRate: '0.2%', samples: '249.50, 89.00, 540.25', include: true },
      { name: 'support_tickets_90d', inferredType: 'Int64', nullRate: '1.8%', samples: '0, 3, null, 1', include: true },
      { name: 'plan_tier', inferredType: 'Category', nullRate: '0.0%', samples: 'Enterprise, Pro, Starter', include: true },
      { name: 'churned_flag', inferredType: 'Boolean (Target)', nullRate: '0.0%', samples: 'false, true, false', include: true },
    ],
  },
  {
    name: 'retail_orders_2026.xlsx',
    sizeLabel: '28.1 MB',
    rows: 124800,
    cols: 14,
    format: 'XLSX',
    columns: [
      { name: 'order_id', inferredType: 'String (ID)', nullRate: '0.0%', samples: 'ORD-1091, ORD-1092, ORD-1095', include: true },
      { name: 'order_date', inferredType: 'DateTime', nullRate: '0.0%', samples: '2026-10-12, 2026-10-13', include: true },
      { name: 'gross_revenue', inferredType: 'Float64', nullRate: '0.1%', samples: '124.90, 48.00, 312.40', include: true },
      { name: 'region_code', inferredType: 'Category', nullRate: '0.4%', samples: 'NA-EAST, EU-WEST, APAC', include: true },
      { name: 'discount_pct', inferredType: 'Float64', nullRate: '2.1%', samples: '0.0, 0.15, 0.10', include: true },
      { name: 'returned_flag', inferredType: 'Boolean (Target)', nullRate: '0.0%', samples: 'false, false, true', include: true },
    ],
  },
  {
    name: 'saas_billing_events.csv',
    sizeLabel: '19.6 MB',
    rows: 82400,
    cols: 11,
    format: 'CSV',
    columns: [
      { name: 'account_id', inferredType: 'String (ID)', nullRate: '0.0%', samples: 'ACC-301, ACC-302, ACC-308', include: true },
      { name: 'billing_cycle', inferredType: 'Category', nullRate: '0.0%', samples: 'Annual, Monthly, Quarterly', include: true },
      { name: 'mrr_usd', inferredType: 'Float64', nullRate: '0.0%', samples: '4200.00, 890.00, 1450.00', include: true },
      { name: 'seat_utilization', inferredType: 'Float64', nullRate: '0.6%', samples: '0.84, 0.42, 0.91', include: true },
      { name: 'invoice_status', inferredType: 'Category', nullRate: '0.0%', samples: 'paid, overdue, paid', include: true },
      { name: 'expansion_flag', inferredType: 'Boolean (Target)', nullRate: '0.0%', samples: 'true, false, false', include: true },
    ],
  },
];

export const INITIAL_CLEANING_RULES: CleaningRule[] = [
  {
    id: 'rule-dupes',
    column: 'customer_id',
    issueType: 'duplicate rows',
    title: '314 exact composite-key duplicates detected',
    description:
      'Drops 314 composite-key duplicates on (customer_id, billing_cycle) ordered by updated_at DESC, preventing data leakage across train/test splits.',
    recommendedMethod: 'Deduplicate (Keep Latest Billing Cycle)',
    selectedMethod: 'Deduplicate (Keep Latest Billing Cycle)',
    beforeText: '148,920 rows',
    afterText: '148,606 unique rows',
    deltaPts: 5,
    status: 'applied',
    options: [
      { id: 'latest', label: 'Deduplicate (Keep Latest Billing Cycle)', afterSummary: '148,606 unique rows', deltaPts: 5 },
      { id: 'first', label: 'Keep First Occurrence Only', afterSummary: '148,606 unique rows', deltaPts: 4 },
      { id: 'flag', label: 'Flag Duplicates as Binary Feature', afterSummary: '148,920 rows (+1 col)', deltaPts: 2 },
    ],
  },
  {
    id: 'rule-nulls',
    column: 'tenure_months',
    issueType: 'missing values',
    title: '412 missing values detected (0.28%)',
    description:
      'Right-skewed distribution (γ = 1.42); median imputation preserves IQR without inflating variance or dropping 412 valid accounts.',
    recommendedMethod: 'Median Imputation (18.4 mo)',
    selectedMethod: 'Median Imputation (18.4 mo)',
    beforeText: '412 nulls',
    afterText: '0 nulls (100% complete)',
    deltaPts: 4,
    status: 'pending',
    options: [
      { id: 'median', label: 'Median Imputation (18.4 mo)', afterSummary: '0 nulls (100% complete)', deltaPts: 4 },
      { id: 'knn', label: 'KNN Imputation (k=5)', afterSummary: '0 nulls (cluster-aware)', deltaPts: 5 },
      { id: 'drop', label: 'Drop Missing Rows', afterSummary: '148,194 rows (-0.28%)', deltaPts: 3 },
    ],
  },
  {
    id: 'rule-outliers',
    column: 'monthly_spend',
    issueType: 'outliers',
    title: '42 extreme right-tail outliers (>3.0 IQR)',
    description:
      'Clips 42 values above Q3 + 3.0×IQR to the 99th percentile ($685.00), reducing skewness from 2.84 to 0.91 without losing enterprise rows.',
    recommendedMethod: 'Winsorize at 99th Percentile ($685.00)',
    selectedMethod: 'Winsorize at 99th Percentile ($685.00)',
    beforeText: 'Skew 2.84 (42 outliers)',
    afterText: 'Skew 0.91 (capped at $685.00)',
    deltaPts: 3,
    status: 'pending',
    options: [
      { id: 'winsor', label: 'Winsorize at 99th Percentile ($685.00)', afterSummary: 'Skew 0.91 (capped at $685.00)', deltaPts: 3 },
      { id: 'log1p', label: 'Log1p Transform', afterSummary: 'Skew 0.64 (normalized scale)', deltaPts: 4 },
      { id: 'keep', label: 'Keep Raw Values', afterSummary: 'Skew 2.84 (unchanged)', deltaPts: 0 },
    ],
  },
];

export const INITIAL_SNAPSHOTS: VersionSnapshot[] = [
  {
    id: 'snap-1-1',
    version: 'v1.1',
    label: 'Deduplicated customer_id',
    score: 91,
    delta: 5,
    rows: 148606,
    timestamp: '12m ago',
    ruleStatuses: { 'rule-dupes': 'applied', 'rule-nulls': 'pending', 'rule-outliers': 'pending' },
  },
  {
    id: 'snap-1-0',
    version: 'v1.0',
    label: 'Raw Upload Snapshot',
    score: 86,
    delta: 0,
    rows: 148920,
    timestamp: '38m ago',
    ruleStatuses: { 'rule-dupes': 'pending', 'rule-nulls': 'pending', 'rule-outliers': 'pending' },
  },
];

export const COLUMN_HEALTH_ROWS = [
  { column: 'customer_id', type: 'string (ID)', completeness: '100.0%', distribution: '148,606 unique · 314 dupes', status: 'Duplicates', category: 'attention' },
  { column: 'monthly_spend', type: 'float64', completeness: '99.9%', distribution: 'μ = $142.80 · Skew 2.84', status: '42 Outliers', category: 'attention' },
  { column: 'tenure_months', type: 'int64', completeness: '99.7% (412 null)', distribution: 'μ = 18.4 · σ = 11.2', status: 'Impute Ready', category: 'attention' },
  { column: 'support_tickets', type: 'int64', completeness: '100.0%', distribution: 'Median 1 · Max 19', status: 'Healthy', category: 'healthy' },
  { column: 'churn_flag', type: 'binary (target)', completeness: '100.0%', distribution: '18.4% positive class', status: 'Target Ready', category: 'healthy' },
];

export interface GoalMeta {
  id: GoalId;
  group: 'explore' | 'action';
  title: string;
  question: string;
  detail: string;
  recommended?: boolean;
  dashboardTitle: string;
  subtitle: string;
  kpis: { label: string; value: string; note: string }[];
}

export const ANALYSIS_GOALS: GoalMeta[] = [
  {
    id: 'trends',
    group: 'explore',
    title: 'Understand Trends',
    question: 'How is my data changing over time?',
    detail: 'Time-series decomposition & seasonality on billing_cycle.',
    dashboardTitle: 'TRENDS & SEASONALITY ANALYTICS',
    subtitle: 'Time-series decomposition, velocity inflection points, and 90-day trajectory across billing_cycle and updated_at.',
    kpis: [
      { label: 'Q4 Trend Velocity', value: '+4.2%', note: 'MoM churn acceleration' },
      { label: 'Seasonal Peak', value: 'Nov 18', note: '14.8% peak rate (+34%)' },
      { label: 'Model Fit (R²)', value: '0.91', note: 'STL seasonal + trend fit' },
      { label: '90-Day Forecast', value: '8.6%', note: '95% CI [7.9%, 9.3%]' },
    ],
  },
  {
    id: 'problems',
    group: 'explore',
    title: 'Find Problems',
    question: 'What is causing poor performance?',
    detail: 'Root-cause variance & anomaly attribution across underperforming cohorts.',
    dashboardTitle: 'ROOT-CAUSE & ANOMALY DIAGNOSTICS',
    subtitle: 'Variance decomposition isolating ticket escalations, billing downgrades, and lagging activation cohorts.',
    kpis: [
      { label: 'Primary Anomaly', value: 'HR 3.42', note: 'Annual-to-monthly switches' },
      { label: 'Flagged Accounts', value: '18,420', note: 'High-risk exposure window' },
      { label: 'Ticket Threshold', value: '>3 / mo', note: '21-day spend contraction lag' },
      { label: 'Variance Explained', value: '84.6%', note: 'Top 3 structural drivers' },
    ],
  },
  {
    id: 'products',
    group: 'explore',
    title: 'Explore Products',
    question: 'Which plan tiers or categories perform best?',
    detail: 'Cross-tabulates plan_tier vs monthly_spend and chi-square significance.',
    dashboardTitle: 'PLAN TIER & PRODUCT PERFORMANCE',
    subtitle: 'Cross-tabulated revenue efficiency, seat utilization, and retention curves by plan_tier.',
    kpis: [
      { label: 'Enterprise Retention', value: '96.4%', note: '12m+ tenure cohort' },
      { label: 'Growth Expansion', value: '+24.1%', note: 'Net dollar retention' },
      { label: 'Starter Hazard Peak', value: 'Day 62', note: 'Log-rank p < 0.0001' },
      { label: 'Chi-Square Fit', value: 'χ² 48.2', note: 'df = 3 · p = 1.9e-10' },
    ],
  },
  {
    id: 'customers',
    group: 'explore',
    title: 'Understand Customers',
    question: 'Who are my most valuable or at-risk customers?',
    detail: 'RFM clustering + churned cohort separation across tenure_months and support_tickets.',
    recommended: true,
    dashboardTitle: 'CUSTOMER COHORT INTELLIGENCE',
    subtitle: 'Behavioral segmentation, survival rates, and revenue exposure across 148,606 cleaned accounts.',
    kpis: [
      { label: 'Top Churn Driver', value: 'Switchers', note: 'OR = 3.42 · p < 0.001' },
      { label: 'At-Risk Cohort', value: '24,180', note: 'Cluster #2 · Silhouette 0.71' },
      { label: 'Monthly Exposure', value: '$142.8k', note: '95% CI [$131.4k, $154.2k]' },
      { label: 'Healthy Retention', value: '94.2%', note: 'Enterprise 0-3m baseline' },
    ],
  },
  {
    id: 'performance',
    group: 'action',
    title: 'Improve Performance',
    question: 'Which factors can improve results?',
    detail: 'Feature-importance sensitivity & partial dependence on monthly_spend.',
    dashboardTitle: 'PERFORMANCE LEVER OPTIMIZATION',
    subtitle: 'Sensitivity analysis and uplift simulations quantifying highest-ROI retention interventions.',
    kpis: [
      { label: 'Projected Lift', value: '-2.8pp', note: 'Churn reduction potential' },
      { label: 'Expected ROI', value: '6.2x', note: 'Concierge CSM guardrail' },
      { label: 'NNT Ratio', value: '11.4', note: 'Accounts reached per save' },
      { label: 'Recovery Run-Rate', value: '$120.6k', note: 'Monthly ARR protected' },
    ],
  },
  {
    id: 'predict',
    group: 'action',
    title: 'Predict the Future',
    question: 'What may happen next?',
    detail: 'Supervised binary classification targeting churned with SHAP attribution.',
    recommended: true,
    dashboardTitle: 'PREDICTIVE TRAJECTORY OVERVIEW',
    subtitle: 'Forward-looking churn risk calibration and ensemble validation baselines prior to ML Lab tuning.',
    kpis: [
      { label: 'Best ROC-AUC', value: '0.941', note: 'XGBoost 5-fold CV' },
      { label: 'F1 Macro Score', value: '0.892', note: 'Precision 0.91 · Recall 0.87' },
      { label: 'Brier Score', value: '0.064', note: 'Well-calibrated probabilities' },
      { label: 'Protected ARR', value: '$4.28M', note: '90-day proactive window' },
    ],
  },
  {
    id: 'complete',
    group: 'action',
    title: 'Complete Analysis',
    question: 'Perform a full, end-to-end analysis.',
    detail: 'Full EDA + correlation matrix + segmentation + predictive baseline.',
    dashboardTitle: 'COMPLETE ANALYTICAL SYNTHESIS',
    subtitle: 'Full multi-stage EDA combining trend decomposition, cohort diagnostics, and predictive feature baselines.',
    kpis: [
      { label: 'Signals Audited', value: '24', note: 'Zero target leakage' },
      { label: 'Model Fit (R²)', value: '0.91', note: 'STL + OLS cross-check' },
      { label: 'Top Correlation', value: 'r -0.68', note: 'Tickets vs monthly spend' },
      { label: 'Data Health', value: '98.4%', note: 'Ready for production ML' },
    ],
  },
];

export interface MlAlgorithmCard {
  id: MlModelId;
  branch: 'supervised' | 'unsupervised';
  kind: string;
  metric: string;
  name: string;
  description: string;
  tag: string;
  cta: string;
  baseAuc: number;
  baseF1: number;
  baseLoss: number;
  baseLatency: number;
}

export const ML_ALGORITHMS: MlAlgorithmCard[] = [
  {
    id: 'xgboost',
    branch: 'supervised',
    kind: 'Classification',
    metric: '0.941 AUC',
    name: 'XGBoost Classifier',
    description: 'Gradient boosted decision trees with L1/L2 regularization for high-precision churn probability.',
    tag: 'Recommended',
    cta: 'Train Model',
    baseAuc: 0.941,
    baseF1: 0.892,
    baseLoss: 0.214,
    baseLatency: 1.84,
  },
  {
    id: 'random-forest',
    branch: 'supervised',
    kind: 'Classification',
    metric: '0.918 AUC',
    name: 'Random Forest Classifier',
    description: 'Bagged ensemble of decorrelated trees resilient to noisy telemetry and outliers.',
    tag: '200 Estimators',
    cta: 'Train Model',
    baseAuc: 0.918,
    baseF1: 0.864,
    baseLoss: 0.248,
    baseLatency: 2.12,
  },
  {
    id: 'logistic',
    branch: 'supervised',
    kind: 'Classification',
    metric: '0.864 AUC',
    name: 'Logistic Regression',
    description: 'Interpretable linear log-odds baseline with elastic-net penalty and calibrated coefficients.',
    tag: 'Fast Baseline',
    cta: 'Train Model',
    baseAuc: 0.864,
    baseF1: 0.811,
    baseLoss: 0.312,
    baseLatency: 0.42,
  },
  {
    id: 'gb-regressor',
    branch: 'supervised',
    kind: 'Regression',
    metric: '0.89 R²',
    name: 'Gradient Boosting Regressor',
    description: 'Continuous LTV & net-dollar-retention forecasting with Huber loss robustness.',
    tag: 'Target: LTV ($)',
    cta: 'Train Model',
    baseAuc: 0.89,
    baseF1: 0.848,
    baseLoss: 0.268,
    baseLatency: 1.56,
  },
  {
    id: 'ridge',
    branch: 'supervised',
    kind: 'Regression',
    metric: '0.83 R²',
    name: 'Ridge & ElasticNet Regressor',
    description: 'L2-regularized linear model for collinear revenue & seat expansion telemetry.',
    tag: 'Collinear Safe',
    cta: 'Train Model',
    baseAuc: 0.83,
    baseF1: 0.79,
    baseLoss: 0.334,
    baseLatency: 0.29,
  },
  {
    id: 'kmeans',
    branch: 'unsupervised',
    kind: 'Centroid Clustering',
    metric: '0.68 Silhouette',
    name: 'K-Means Clustering',
    description: 'Partitions accounts into k behavioral personas using K-Means++ initialization and elbow inertia optimization.',
    tag: 'Optimal k = 4',
    cta: 'Launch Clustering Lab',
    baseAuc: 0.68,
    baseF1: 0.72,
    baseLoss: 0.382,
    baseLatency: 0.91,
  },
  {
    id: 'dbscan',
    branch: 'unsupervised',
    kind: 'Density-Based',
    metric: 'Outlier Isolation',
    name: 'DBSCAN Density Clustering',
    description: 'Discovers arbitrary-shaped usage cohorts while isolating anomalous billing spikes as noise.',
    tag: 'eps = 0.42 · minPts = 8',
    cta: 'Launch Clustering Lab',
    baseAuc: 0.74,
    baseF1: 0.71,
    baseLoss: 0.295,
    baseLatency: 1.28,
  },
  {
    id: 'gmm',
    branch: 'unsupervised',
    kind: 'Probabilistic',
    metric: 'Soft Assignment',
    name: 'Gaussian Mixture Model (GMM)',
    description: 'Expectation-Maximization clustering assigning soft membership probabilities across overlapping tiers.',
    tag: 'BIC-selected',
    cta: 'Launch Clustering Lab',
    baseAuc: 0.79,
    baseF1: 0.75,
    baseLoss: 0.276,
    baseLatency: 1.64,
  },
];

export const INITIAL_FEATURES = [
  { id: 'login_velocity_90d', label: 'login_velocity_90d', active: true },
  { id: 'ticket_spike_ratio', label: 'ticket_spike_ratio', active: true },
  { id: 'tenure_log_transform', label: 'tenure_log_transform', active: true },
  { id: 'seat_utilization_pct', label: 'seat_utilization_pct', active: true },
  { id: 'mrr_expansion_delta', label: 'mrr_expansion_delta', active: true },
  { id: 'nps_sentiment_lag', label: 'nps_sentiment_lag', active: false },
];

export const INITIAL_ACTIVITY: ActivityItem[] = [
  { id: 'act-1', title: 'Model trained', detail: 'XGBoost Churn v2 (0.941 AUC)', time: '18m', tone: 'cyan' },
  { id: 'act-2', title: 'Cleaning completed', detail: 'Deduplicated 314 customer_id keys', time: '42m', tone: 'success' },
  { id: 'act-3', title: 'Anomaly flagged', detail: 'monthly_spend +3.4σ spike detected', time: '3h', tone: 'warning' },
  { id: 'act-4', title: 'Dataset uploaded', detail: 'logistics_eu_q3.csv (18.4 MB)', time: '1d', tone: 'violet' },
];

export const FINAL_PLAYBOOKS = [
  {
    id: 'pb-enterprise',
    badge: '78.4% Risk',
    tone: 'error' as const,
    title: 'Enterprise Renewal Watch · 14 Accounts',
    description: '$1.94M ARR · Trigger executive QBR and resolve open P1 integration tickets before day-30 window.',
  },
  {
    id: 'pb-midmarket',
    badge: '84.2% Upsell',
    tone: 'success' as const,
    title: 'Mid-Market Seat Expansion · 28 Accounts',
    description: '+$640K Expansion · Utilization exceeds 88%; offer automated tier upgrade with annual lock-in.',
  },
  {
    id: 'pb-onboarding',
    badge: '61.0% Risk',
    tone: 'warning' as const,
    title: 'Onboarding Velocity Drop · 16 Accounts',
    description: 'Deploy guided team onboarding and automated check-ins for accounts under 12 weekly active sessions.',
  },
];

export const ANOMALY_STREAM = [
  { level: 'Warn', source: 'churn_telemetry_2026.csv', message: 'Outlier spike in monthly_charges (+3.4σ)', age: '18s ago', color: 'text-warning' },
  { level: 'Alert', source: 'logistics_eu_q3.csv', message: '142 null timestamps queued for AI Cleaning', age: '2m ago', color: 'text-error' },
  { level: 'Pass', source: 'tx_stream_nov.xlsx', message: 'Schema drift check passed (0 violations)', age: '5m ago', color: 'text-success' },
  { level: 'Sync', source: 'XGBoost Churn v2', message: 'Feature PSI 0.012 (nominal stability)', age: '9m ago', color: 'text-electric-cyan' },
];
