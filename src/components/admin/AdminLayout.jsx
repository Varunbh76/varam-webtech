import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  FileEdit,
  Settings,
  UserCog,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Blocks,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/builder', label: 'Builder & Clients', icon: Blocks },
  { to: '/admin/enquiries', label: 'Enquiries CRM', icon: Inbox },
  { to: '/admin/cms', label: 'Website CMS', icon: FileEdit },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCog },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { siteData } = useSiteData();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const branding = siteData.settings?.branding || {};

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo
            companyName={branding.companyName}
            tagline="Admin Portal"
            logoUrl={branding.logoUrl}
            variant="dark"
            size="sm"
          />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-600/20'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">Signed in as</p>
          <p className="text-xs font-semibold text-white truncate mt-0.5">{user?.email}</p>
        </div>

        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-cyan-300 transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Live Website
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-semibold text-rose-300 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080D1C] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 xl:w-72 bg-[#0B1224] border-r border-white/10 shrink-0">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B1224] border-r border-white/10 h-full z-10">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0B1224] border-b border-white/10">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg bg-white/5 text-white"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-sm">VarAm Admin Portal</span>
          <Link to="/" className="text-xs text-cyan-300">
            Public Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
