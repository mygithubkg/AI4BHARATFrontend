import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuthStore } from './store';
import { AppShell } from './components';
import {
  AppealTrackerPage,
  AuditLogPage,
  CaseDetailPage,
  CasesPage,
  DashboardSection,
  LoginPage,
  SettingsPage,
  UploadPage,
  VerifyPage,
} from './pages';

function ProtectedLayout() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (location.pathname.startsWith('/verify/')) {
    return <VerifyPage />;
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardSection role={user.role} />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/cases/:caseId" element={<CaseDetailPage />} />
        <Route path="/appeal-tracker" element={<AppealTrackerPage />} />
        <Route path="/audit-log" element={<AuditLogPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppShell>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<ProtectedLayout />} />
    </Routes>
  );
}