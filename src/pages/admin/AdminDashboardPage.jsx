import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Inbox,
  Sparkles,
  PhoneCall,
  Clock,
  CheckCircle2,
  XCircle,
  Layers,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { useSiteData } from '../../context/SiteDataContext';

const CHART_COLORS = ['#2563EB', '#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#F43F5E'];

export function AdminDashboardPage() {
  const { siteData } = useSiteData();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.getDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const gaConfigured = Boolean(siteData.settings?.seo?.gaMeasurementId);

  const kpis = [
    { label: 'Total Enquiries', value: stats?.totalEnquiries ?? 0, icon: Inbox, color: 'text-blue-400' },
    { label: 'New Enquiries', value: stats?.newEnquiries ?? 0, icon: Sparkles, color: 'text-cyan-400' },
    { label: 'Contacted', value: stats?.contactedEnquiries ?? 0, icon: PhoneCall, color: 'text-violet-400' },
    { label: 'In-Progress', value: stats?.inProgressEnquiries ?? 0, icon: Clock, color: 'text-amber-400' },
    { label: 'Converted Leads', value: stats?.convertedLeads ?? 0, icon: CheckCircle2, color: 'text-emerald-400' },
    { label: 'Rejected / Closed', value: stats?.closedEnquiries ?? 0, icon: XCircle, color: 'text-rose-400' },
    { label: 'Portfolio Projects', value: stats?.portfolioProjects ?? siteData.portfolio?.length ?? 0, icon: Layers, color: 'text-indigo-400' },
    {
      label: 'Website Visitors',
      value: gaConfigured ? 'GA4 Active' : 'Not Configured',
      icon: Activity,
      color: 'text-teal-400',
      sub: gaConfigured ? siteData.settings.seo.gaMeasurementId : 'Set GA4 ID in Settings',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Agency Command Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time enquiry pipeline, portfolio metrics, and system activity.
          </p>
        </div>
        <button
          type="button"
          onClick={loadStats}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Stats
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/40 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-5 rounded-2xl bg-[#0F172A] border border-white/10 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white">
                {loading ? '—' : card.value}
              </p>
              {card.sub && <p className="text-[11px] font-mono text-slate-400 truncate">{card.sub}</p>}
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10">
          <h2 className="font-display text-lg font-bold text-white mb-4">
            Enquiries by Lead Status
          </h2>
          <div className="h-64">
            {stats?.byStatus?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byStatus}>
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080D1C',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '10px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No enquiry records yet.
              </div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10">
          <h2 className="font-display text-lg font-bold text-white mb-4">
            Enquiries by Business Type
          </h2>
          <div className="h-64">
            {stats?.byBusinessType?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.byBusinessType}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label={({ name, count }) => `${name} (${count})`}
                  >
                    {stats.byBusinessType.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080D1C',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '10px',
                      color: '#fff',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                Submit a test enquiry to populate business type breakdown.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Enquiries & Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs font-semibold text-cyan-300 hover:text-white">
              Manage All →
            </Link>
          </div>
          {stats?.recentEnquiries?.length ? (
            <div className="space-y-3">
              {stats.recentEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {enq.fullName} — <span className="text-slate-400">{enq.businessName}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      <span className="font-mono text-cyan-300">{enq.enquiryId}</span> · {enq.websiteType} · {enq.budget}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/20 text-blue-300 shrink-0">
                    {enq.leadStatus}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No recent enquiries found.</p>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">Recent Activity Logs</h2>
          {stats?.recentLogs?.length ? (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {stats.recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs"
                >
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="font-mono text-cyan-300">{log.action}</span>
                    <span>{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-200 mt-1">{log.summary}</p>
                  <p className="text-slate-500 mt-0.5">By: {log.actorEmail}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No activity logs recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
