import React, { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Images,
  Briefcase,
  MessageSquareQuote,
  Menu as MenuIcon,
  Sliders,
  LayoutTemplate,
  Settings,
  Inbox,
  ExternalLink,
  LogOut,
  X,
  ShieldCheck,
  Globe,
  Save,
  Rocket,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { ClientTenantProvider, useClientTenant } from '../../context/ClientTenantContext';

const CLIENT_TABS = [
  { to: '/client', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/client/guide', label: 'Guide', icon: BookOpen },
  { to: '/client/pages', label: 'Pages', icon: FileText },
  { to: '/client/slides', label: 'Hero Slides', icon: Images },
  { to: '/client/offerings', label: 'Offerings', icon: Briefcase },
  { to: '/client/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/client/navigation', label: 'Navigation', icon: MenuIcon },
  { to: '/client/config', label: 'Category Setup', icon: Sliders },
  { to: '/client/templates', label: 'Templates', icon: LayoutTemplate },
  { to: '/client/settings', label: 'Design & Settings', icon: Settings },
  { to: '/client/enquiries', label: 'Enquiries', icon: Inbox },
];

function ClientShell() {
  const { user, isSuperAdmin, logout } = useAuth();
  const { siteData } = useSiteData();
  const { studio, config, loading, saving, publishing, dirty, error, saveDraft, publishSite } = useClientTenant();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const branding = siteData.settings?.branding || {};
  const customer = studio?.customer;
  const tenantQuery = searchParams.get('tenantId')
    ? `?tenantId=${encodeURIComponent(searchParams.get('tenantId'))}`
    : '';
  const liveSlug = config?.businessInfo?.slug || customer?.slug;
  const isPublished = customer?.publishStatus === 'Published';

  const handleLogout = async () => {
    await logout();
    navigate('/client/login', { replace: true });
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <Link to={`/client${tenantQuery}`} onClick={() => setSidebarOpen(false)}>
          <BrandLogo
            companyName={branding.companyName}
            tagline="Website Builder"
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

      {customer && (
        <div className="mx-4 mt-4 p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-1">
          <div className="text-xs font-bold text-white truncate">{customer.businessName}</div>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-cyan-300 truncate">{customer.category}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                isPublished
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {isPublished ? 'Live' : 'Draft'}
            </span>
          </div>
        </div>
      )}

      <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
        {CLIENT_TABS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={`${item.to}${tenantQuery}`}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-md'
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
        {isSuperAdmin && (
          <Link
            to="/admin/builder"
            className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-violet-500/15 border border-violet-500/30 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Super Admin Console
          </Link>
        )}

        <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Signed in as</p>
          <p className="text-xs font-semibold text-white truncate mt-0.5">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-semibold text-rose-300 transition"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FF] text-slate-900 flex">
      {/* Left Dark Sidebar */}
      <aside className="hidden lg:block w-60 bg-[#0B1224] text-white border-r border-slate-800 shrink-0">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-[85vw] bg-[#0B1224] text-white h-full z-10">
            {navContent}
          </aside>
        </div>
      )}

      {/* Bright Guided SaaS Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Module Header & Horizontal Tab Strip */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-slate-100 text-slate-700"
                aria-label="Open menu"
              >
                <MenuIcon className="w-5 h-5" />
              </button>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  Website Builder
                </h2>
                <p className="text-[11px] text-slate-500 truncate">
                  Build your {customer?.category || 'business'} website — no coding required.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`hidden sm:inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                saving ? 'bg-amber-50 text-amber-700' : dirty ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
              }`}>
                {saving ? 'Saving...' : dirty ? 'Autosaving edits...' : 'All changes saved'}
              </span>
              {dirty && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveDraft()}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" /> Save
                </button>
              )}
              {isPublished && liveSlug && (
                <Link
                  to={`/client/${liveSlug}`}
                  target="_blank"
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> View Live Site
                </Link>
              )}
              <button
                type="button"
                disabled={publishing || loading}
                onClick={() => publishSite()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50"
              >
                <Rocket className="w-3.5 h-3.5" /> {publishing ? 'Publishing...' : isPublished ? 'Update Live Site' : 'Publish Site'}
              </button>
            </div>
          </div>

          {/* Horizontal Module Tab Bar (single-row on Tablet/Desktop; mobile uses drawer) */}
          <div className="hidden md:flex px-4 sm:px-6 lg:px-8 items-center gap-1 overflow-x-auto flex-nowrap border-t border-slate-100 bg-slate-50/70">
            {CLIENT_TABS.map((tabItem) => {
              const TIcon = tabItem.icon;
              return (
                <NavLink
                  key={tabItem.to}
                  to={`${tabItem.to}${tenantQuery}`}
                  end={tabItem.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-2.5 py-2.5 text-[11px] font-semibold whitespace-nowrap border-b-2 transition ${
                      isActive
                        ? 'border-indigo-600 text-indigo-600 bg-white'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`
                  }
                >
                  <TIcon className="w-3.5 h-3.5" />
                  <span>{tabItem.label}</span>
                </NavLink>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <div className="w-9 h-9 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
              <p className="text-xs text-slate-500">Loading your Website Builder workspace...</p>
            </div>
          ) : error ? (
            <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}

export function ClientLayout() {
  const [searchParams] = useSearchParams();
  const tenantOverride = searchParams.get('tenantId');

  return (
    <ClientTenantProvider tenantOverride={tenantOverride}>
      <ClientShell />
    </ClientTenantProvider>
  );
}
