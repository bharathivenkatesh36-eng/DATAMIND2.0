/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { NeuralTransitionOverlay } from './components/NeuralTransitionOverlay';
import { LandingView } from './views/LandingView';
import { LoginView } from './views/LoginView';
import { IntelligenceOverviewView } from './views/IntelligenceOverviewView';
import { ProjectsView } from './views/ProjectsView';
import { DataIngestionView } from './views/DataIngestionView';
import { DataHealthView } from './views/DataHealthView';
import { AiCleaningView } from './views/AiCleaningView';
import { AnalysisGoalView } from './views/AnalysisGoalView';
import { GoalAnalyticsView } from './views/GoalAnalyticsView';
import { InsightsView } from './views/InsightsView';
import { MlLaboratoryView } from './views/MlLaboratoryView';
import { AutoPilotHubView } from './views/AutoPilotHubView';
import { MlTrainingView } from './views/MlTrainingView';
import { PredictionsTechnicalView } from './views/PredictionsTechnicalView';
import { PredictionsBusinessView } from './views/PredictionsBusinessView';
import { FinalReportView } from './views/FinalReportView';

function DataMindRouter() {
  const { route } = useWorkspace();

  switch (route) {
    case 'landing':
      return <LandingView />;
    case 'login':
      return <LoginView />;
    case 'projects':
      return <ProjectsView />;
    case 'ingestion':
      return <DataIngestionView />;
    case 'data-health':
      return <DataHealthView />;
    case 'ai-cleaning':
      return <AiCleaningView />;
    case 'analysis-goal':
      return <AnalysisGoalView />;
    case 'goal-dashboard':
      return <GoalAnalyticsView />;
    case 'insights':
      return <InsightsView />;
    case 'ml-lab':
      return <MlLaboratoryView />;
    case 'autopilot-hub':
      return <AutoPilotHubView />;
    case 'ml-training':
      return <MlTrainingView />;
    case 'predictions':
      return <PredictionsTechnicalView />;
    case 'predictions-business':
      return <PredictionsBusinessView />;
    case 'final-report':
      return <FinalReportView />;
    case 'overview':
    default:
      return <IntelligenceOverviewView />;
  }
}

export default function App() {
  return (
    <WorkspaceProvider>
      <NeuralTransitionOverlay />
      <DataMindRouter />
    </WorkspaceProvider>
  );
}
