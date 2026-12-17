import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminGuard({ children }) {
  const { loading, authenticated, role, roleError, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080D1C] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400">Verifying Super Admin privileges...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (role === 'client_owner') {
    return <Navigate to="/client" replace />;
  }

  if (role !== 'super_admin') {
    return (
      <div className="min-h-screen bg-[#080D1C] flex items-center justify-center p-4 text-white">
        <div className="max-w-md w-full p-7 rounded-2xl bg-[#0E162C] border border-rose-500/30 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-rose-500/15 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">Super Admin Access Required</h1>
          <p className="text-sm text-slate-300">
            {roleError || 'Your signed-in account does not have Super Admin permissions on the backend.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold inline-flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
            <Link to="/" className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
