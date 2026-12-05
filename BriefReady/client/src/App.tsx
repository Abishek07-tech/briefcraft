import { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AnalysisWorkspacePage } from './pages/AnalysisWorkspacePage';
import { ApplicationSettingsPage } from './pages/ApplicationSettingsPage';
import { ApprovedStartGatePage } from './pages/ApprovedStartGatePage';
import { ChangeImpactPage } from './pages/ChangeImpactPage';
import { ClientQuestionsPage } from './pages/ClientQuestionsPage';
import { ClientReviewPage } from './pages/ClientReviewPage';
import { ClientReviewsListPage } from './pages/ClientReviewsListPage';
import { CreateBriefPage } from './pages/CreateBriefPage';
import { DashboardPage } from './pages/DashboardPage';
import { DeliverablesChecklistPage } from './pages/DeliverablesChecklistPage';
import { DependenciesPage } from './pages/DependenciesPage';
import { EditableBriefPage } from './pages/EditableBriefPage';
import { LandingPage } from './pages/LandingPage';
import { LanguageBridgePage } from './pages/LanguageBridgePage';
import { LoginPage } from './pages/LoginPage';
import { ProjectUpdatesPage } from './pages/ProjectUpdatesPage';
import { RegisterPage } from './pages/RegisterPage';
import { RequirementsReviewPage } from './pages/RequirementsReviewPage';
import { SavedBriefsPage } from './pages/SavedBriefsPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { WrongGuessCostPage } from './pages/WrongGuessCostPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          {/* Public & Auth */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/review/:token" element={<ClientReviewPage />} />

          {/* Protected Workspace */}
          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/briefs/new" element={<CreateBriefPage />} />
            <Route path="/briefs/:id/analysis" element={<AnalysisWorkspacePage />} />
            <Route path="/briefs/:id/requirements" element={<RequirementsReviewPage />} />
            <Route path="/briefs/:id/edit" element={<EditableBriefPage />} />
            <Route path="/briefs/:id/checklist" element={<DeliverablesChecklistPage />} />
            <Route path="/briefs/:id/questions" element={<ClientQuestionsPage />} />
            <Route path="/briefs/:id/risks" element={<WrongGuessCostPage />} />
            <Route path="/briefs/:id/approval" element={<ApprovedStartGatePage />} />
            <Route path="/briefs/:id/dependencies" element={<DependenciesPage />} />
            <Route path="/briefs/:id/changes" element={<ChangeImpactPage />} />
            <Route path="/projects/:id/updates" element={<ProjectUpdatesPage />} />
            <Route path="/briefs/:id/language-bridge" element={<LanguageBridgePage />} />
            <Route path="/briefs" element={<SavedBriefsPage />} />
            <Route path="/reviews" element={<ClientReviewsListPage />} />
            <Route path="/settings/profile" element={<UserProfilePage />} />
            <Route path="/settings" element={<ApplicationSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
