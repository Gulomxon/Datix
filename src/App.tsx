import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { LanguageProvider } from './contexts/LanguageContext.tsx';
import Login from './pages/auth/Login.tsx';
import Layout from './components/layout/Layout.tsx';
import Overview from './pages/admin/Overview.tsx';
import { ROUTES } from './utils/constants.ts';
import Users from './pages/admin/Users.tsx';
import Databases from './pages/admin/Databases.tsx';
import Metadata from './pages/admin/Metadata.tsx';
import SemanticLayer from './pages/admin/SemanticLayer';
import DashboardBuilder from './components/builder/DashboardBuilder';
import Dashboards from './pages/Dashboards.tsx'; // Yangi sahifa

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  
  return <>{children}</>;
};

// Layout wrapper
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  return (
    <Layout 
        activePath={location.pathname}
        onNavigate={navigate}
      >
      {children}
    </Layout>
  );
};

// Coming Soon sahifasi
const ComingSoon: React.FC<{ title: string }> = ({ title }) => (
  <div className="p-6">
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-gray-500">This page is under development</p>
    </div>
    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
      <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-3xl">🚧</span>
      </div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Coming Soon</h2>
      <p className="text-gray-500">We're working hard to bring you this feature.</p>
    </div>
  </div>
);

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Auth Routes */}
            <Route path={ROUTES.LOGIN} element={<Login />} />
            
            {/* --- DASHBOARD BUILDER (ALOHIDA ROUTE) --- */}
            {/* Bu AppLayout ichida bo'lmaydi, chunki u to'liq ekran */}
            <Route path="/builder" element={
              <ProtectedRoute>
                <DashboardBuilder />
              </ProtectedRoute>
            } />

            <Route path="/builder/:id" element={<DashboardBuilder />} />

            {/* Protected Admin Routes (with Sidebar) */}
            <Route path="/admin/overview" element={
              <ProtectedRoute>
                <AppLayout><Overview /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute>
                <AppLayout><Users /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/access/users" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Access - Users" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/access/groups" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Access - Groups" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/access/reports" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Access - Reports" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/access/dashboards" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Access - Dashboards" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/access/vitrinas" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Access - Vitrinas" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/settings" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Settings" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/notifications" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Notifications" /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/databases" element={
              <ProtectedRoute>
                <AppLayout><Databases /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/metadata" element={
              <ProtectedRoute>
                <AppLayout><Metadata /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/semantic" element={
              <ProtectedRoute>
                <AppLayout><SemanticLayer /></AppLayout>
              </ProtectedRoute>
            } />
                        
            {/* Protected User Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Dashboard" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/reports" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Reports" /></AppLayout>
              </ProtectedRoute>
            } />
            
            {/* DASHBOARDS SAHIFASI (Builderga o'tish uchun) */}
            <Route path="/dashboards" element={
              <ProtectedRoute>
                <AppLayout><Dashboards /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="/vitrinas" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="Vitrinas" /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/kpis" element={
              <ProtectedRoute>
                <AppLayout><ComingSoon title="KPIs" /></AppLayout>
              </ProtectedRoute>
            } />
            
            {/* Default Route */}
            <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />
            
            {/* Catch all */}
            <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;