import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { ProtectedRoute, PublicOnlyRoute } from './components/routing/RouteGuards.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { EquipmentDetailPage } from './pages/EquipmentDetailPage.jsx';
import { EquipmentRegisterPage } from './pages/EquipmentRegisterPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { MaintenancePage } from './pages/MaintenancePage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/equipment" element={<EquipmentRegisterPage />} />
          <Route path="/equipment/:id" element={<EquipmentDetailPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
