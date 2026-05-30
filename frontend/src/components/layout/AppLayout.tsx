import React from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const AppLayout: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const userNavLinks = [
    { to: '/extrato', label: 'Extrato' },
    { to: '/carteira', label: 'Carteira' },
  ];

  const adminNavLinks = [
    { to: '/admin/upload', label: 'Upload de Planilha' },
    { to: '/admin/relatorio', label: 'Relatório' },
  ];

  const navLinks = isAdmin ? adminNavLinks : userNavLinks;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="flex w-64 flex-col bg-white shadow-sm">
        <div className="flex h-16 items-center border-b border-gray-200 px-6">
          <span className="text-lg font-bold text-blue-600">NexDigital</span>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <div className="mb-3">
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 capitalize">
              {user?.role}
            </span>
          </div>
          <button
            onClick={logout}
            className="w-full rounded-lg px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
