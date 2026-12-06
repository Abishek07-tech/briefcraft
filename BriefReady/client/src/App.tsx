import { lazy, ReactNode, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const CreateBriefPage = lazy(() =>
  import('./pages/CreateBriefPage').then((m) => ({ default: m.CreateBriefPage }))
);
const AnalysisWorkspacePage = lazy(() =>
  import('./pages/AnalysisWorkspacePage').then((m) => ({
    default: m.AnalysisWorkspacePage,
  }))
);
const RequirementsReviewPage = lazy(() =>
  import('./pages/RequirementsReviewPage').then((m) => ({
    default: m.RequirementsReviewPage,
  }))
);
const EditableBriefPage = lazy(() =>
  import('./pages/EditableBriefPage').then((m) => ({
    default: m.EditableBriefPage,
  }))
);
const DeliverablesChecklistPage = lazy(() =>
  import('./pages/DeliverablesChecklistPage').then((m) => ({
    default: m.DeliverablesChecklistPage,
  }))
);
const ClientQuestionsPage = lazy(() =>
  import('./pages/ClientQuestionsPage').then((m) => ({
    default: m.ClientQuestionsPage,
  }))
);
const WrongGuessCostPage = lazy(() =>
  import('./pages/WrongGuessCostPage').then((m) => ({
    default: m.WrongGuessCostPage,
  }))
);
const ApprovedStartGatePage = lazy(() =>
  import('./pages/ApprovedStartGatePage').then((m) => ({
    default: m.ApprovedStartGatePage,
  }))
);
const LanguageBridgePage = lazy(() =>
  import('./pages/LanguageBridgePage').then((m) => ({
    default: m.LanguageBridgePage,
  }))
);
const ClientReviewPage = lazy(() =>
  import('./pages/ClientReviewPage').then((m) => ({
    default: m.ClientReviewPage,
  }))
);
const UserProfilePage = lazy(() =>
  import('./pages/UserProfilePage').then((m) => ({ default: m.UserProfilePage }))
);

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
        <Suspense fallback={<div className="min-h-screen bg-surface" />}>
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
              <Route path="/briefs/:id/language-bridge" element={<LanguageBridgePage />} />
              <Route path="/settings/profile" element={<UserProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
