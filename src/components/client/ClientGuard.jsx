import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ClientGuard({ children }) {
  const { loading, authenticated, role, roleError, customer, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080D1C] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400">Loading your Website Studio session...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/client/login" replace state={{ from: location.pathname }} />;
  }

  if (role === 'client_owner' && customer?.isActive === false) {
    return (
      <div className="min-h-screen bg-[#080D1C] flex items-center justify-center p-4 text-white">
        <div className="max-w-md w-full p-7 rounded-2xl bg-[#0E162C] border border-amber-500/30 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/15 flex items-center justify-center text-amber-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">Account Temporarily Inactive</h1>
          <p className="text-sm text-slate-300">
            Your business website account is currently deactivated. Please contact VarAm WebTech support to reactivate access.
          </p>
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold inline-flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    );
  }

  // Allow client_owner OR super_admin (when inspecting a tenant studio via ?tenantId=)
  if (role !== 'client_owner' && role !== 'super_admin') {
    return (
      <div className="min-h-screen bg-[#080D1C] flex items-center justify-center p-4 text-white">
        <div className="max-w-md w-full p-7 rounded-2xl bg-[#0E162C] border border-rose-500/30 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-rose-500/15 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">Client Account Not Found</h1>
          <p className="text-sm text-slate-300">
            {roleError || 'No active business website tenant is linked to this login yet.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold inline-flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
            <Link to="/contact" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold">
              Request Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
