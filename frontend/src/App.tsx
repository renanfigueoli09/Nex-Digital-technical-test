import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import RelatorioPage from './pages/admin/RelatorioPage';
import UploadPage from './pages/admin/UploadPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import RootRedirect from './pages/RootRedirect';
import CarteiraPage from './pages/user/CarteiraPage';
import ExtratoPage from './pages/user/ExtratoPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin } = useAuth();
  return isAdmin ? <>{children}</> : <Navigate to="/extrato" replace />;
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<AppLayout />}>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/extrato" element={<ExtratoPage />} />
              <Route path="/carteira" element={<CarteiraPage />} />
              <Route
                path="/admin/upload"
                element={
                  <AdminRoute>
                    <UploadPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/relatorio"
                element={
                  <AdminRoute>
                    <RelatorioPage />
                  </AdminRoute>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
