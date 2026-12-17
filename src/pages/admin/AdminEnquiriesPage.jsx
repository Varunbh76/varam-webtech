import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Download,
  Eye,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  FileSpreadsheet,
  UserPlus,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { exportEnquiriesToCsv, exportEnquiriesToExcel } from '../../utils/exportHelpers';

const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Discussion',
  'Quotation Sent',
  'Negotiation',
  'Converted',
  'Rejected',
  'Closed',
];

const STATUS_BADGE = {
  New: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  Contacted: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Discussion: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  'Quotation Sent': 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  Negotiation: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  Converted: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  Rejected: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  Closed: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
};

export function AdminEnquiriesPage() {
  const { addToast } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [businessFilter, setBusinessFilter] = useState('');
  const [websiteFilter, setWebsiteFilter] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Modals
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadEnquiries = async () => {
    setLoading(true);
    try {
      const res = await apiClient.getEnquiries();
      setEnquiries(res.data || []);
    } catch (err) {
      addToast(err.message || 'Failed to load enquiries', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const uniqueBusinesses = useMemo(
    () => Array.from(new Set(enquiries.map((e) => e.businessType).filter(Boolean))),
    [enquiries]
  );
  const uniqueWebsites = useMemo(
    () => Array.from(new Set(enquiries.map((e) => e.websiteType).filter(Boolean))),
    [enquiries]
  );
  const uniqueBudgets = useMemo(
    () => Array.from(new Set(enquiries.map((e) => e.budget).filter(Boolean))),
    [enquiries]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter && item.leadStatus !== statusFilter) return false;
      if (businessFilter && item.businessType !== businessFilter) return false;
      if (websiteFilter && item.websiteType !== websiteFilter) return false;
      if (budgetFilter && item.budget !== budgetFilter) return false;
      if (dateFrom && item.createdAt && new Date(item.createdAt) < new Date(dateFrom)) return false;
      if (dateTo && item.createdAt) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        if (new Date(item.createdAt) > end) return false;
      }
      if (q) {
        const hay = [
          item.enquiryId,
          item.fullName,
          item.businessName,
          item.email,
          item.mobile,
          item.assignedPerson,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, search, statusFilter, businessFilter, websiteFilter, budgetFilter, dateFrom, dateTo]);

  const openEditModal = (enq) => {
    setEditing(enq);
    setEditForm({
      fullName: enq.fullName || '',
      businessName: enq.businessName || '',
      email: enq.email || '',
      mobile: enq.mobile || '',
      businessType: enq.businessType || '',
      websiteType: enq.websiteType || '',
      budget: enq.budget || '',
      leadStatus: enq.leadStatus || 'New',
      assignedPerson: enq.assignedPerson || '',
      internalNotes: enq.internalNotes || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.fullName?.trim() || editForm.fullName.trim().length < 2) {
      addToast('Customer Name must be at least 2 characters.', 'error');
      return;
    }
    if (!editForm.businessName?.trim()) {
      addToast('Business Name is required.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((editForm.email || '').trim())) {
      addToast('Enter a valid Email Address.', 'error');
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test((editForm.mobile || '').trim())) {
      addToast('Enter a valid Mobile Number.', 'error');
      return;
    }
    setSaving(true);
    try {
      const cleaned = {
        ...editForm,
        fullName: editForm.fullName.trim(),
        businessName: editForm.businessName.trim(),
        email: editForm.email.trim().toLowerCase(),
        mobile: editForm.mobile.trim(),
        assignedPerson: (editForm.assignedPerson || '').trim(),
        internalNotes: (editForm.internalNotes || '').trim(),
      };
      const res = await apiClient.updateEnquiry(editing.id, cleaned);
      setEnquiries((prev) =>
        prev.map((item) => (item.id === editing.id ? res.data : item))
      );
      addToast(`Updated ${editing.enquiryId}`, 'success');
      setEditing(null);
    } catch (err) {
      addToast(err.message || 'Failed to update enquiry', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (enq, newStatus) => {
    try {
      const res = await apiClient.updateEnquiry(enq.id, { leadStatus: newStatus });
      setEnquiries((prev) => prev.map((item) => (item.id === enq.id ? res.data : item)));
      addToast(`${enq.enquiryId} → ${newStatus}`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiClient.deleteEnquiry(deleteTarget.id);
      setEnquiries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      addToast(`Deleted enquiry ${deleteTarget.enquiryId}`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message || 'Failed to delete enquiry', 'error');
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setBusinessFilter('');
    setWebsiteFilter('');
    setBudgetFilter('');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Enquiry & Lead Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Showing {filtered.length} of {enquiries.length} customer enquiries
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadEnquiries}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => exportEnquiriesToCsv(filtered)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-xs font-semibold text-blue-200"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => exportEnquiriesToExcel(filtered)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-semibold text-emerald-200"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#0F172A] border border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        <div className="relative xl:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, name, business, email..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white"
        >
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={businessFilter}
          onChange={(e) => setBusinessFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white"
        >
          <option value="">All Business Types</option>
          {uniqueBusinesses.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          value={websiteFilter}
          onChange={(e) => setWebsiteFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white"
        >
          <option value="">All Website Types</option>
          {uniqueWebsites.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>

        <select
          value={budgetFilter}
          onChange={(e) => setBudgetFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white"
        >
          <option value="">All Budgets</option>
          {uniqueBudgets.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
            className="w-full px-2 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-[11px] text-white"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
            className="w-full px-2 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-[11px] text-white"
          />
          {(search || statusFilter || businessFilter || websiteFilter || budgetFilter || dateFrom || dateTo) && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 shrink-0"
              title="Reset Filters"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#0F172A] border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#080D1C] border-b border-white/10 text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-3 py-3.5">Sl.</th>
                <th className="px-3 py-3.5">Enquiry ID</th>
                <th className="px-3 py-3.5">Customer Name</th>
                <th className="px-3 py-3.5">Business Name</th>
                <th className="px-3 py-3.5">Email</th>
                <th className="px-3 py-3.5">Mobile</th>
                <th className="px-3 py-3.5">Business Type</th>
                <th className="px-3 py-3.5">Website Type</th>
                <th className="px-3 py-3.5">Budget</th>
                <th className="px-3 py-3.5">Enquiry Date</th>
                <th className="px-3 py-3.5">Lead Status</th>
                <th className="px-3 py-3.5">Assigned Person</th>
                <th className="px-3 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={13} className="px-4 py-12 text-center text-slate-400">
                    Loading enquiries...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={13} className="px-4 py-12 text-center text-slate-400">
                    No matching enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((enq, index) => (
                  <tr key={enq.id} className="hover:bg-white/[0.03] transition">
                    <td className="px-3 py-3 text-slate-400">{index + 1}</td>
                    <td className="px-3 py-3 font-mono font-semibold text-cyan-300 whitespace-nowrap">
                      {enq.enquiryId}
                    </td>
                    <td className="px-3 py-3 font-semibold text-white whitespace-nowrap">
                      {enq.fullName}
                    </td>
                    <td className="px-3 py-3 text-slate-300 whitespace-nowrap">
                      {enq.businessName}
                    </td>
                    <td className="px-3 py-3 text-slate-300">{enq.email}</td>
                    <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{enq.mobile}</td>
                    <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{enq.businessType}</td>
                    <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{enq.websiteType}</td>
                    <td className="px-3 py-3 font-mono text-slate-200 whitespace-nowrap">{enq.budget}</td>
                    <td className="px-3 py-3 text-slate-400 whitespace-nowrap">
                      {enq.createdAt ? new Date(enq.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={enq.leadStatus || 'New'}
                        onChange={(e) => handleQuickStatus(enq, e.target.value)}
                        aria-label={`Status for ${enq.enquiryId}`}
                        className={`px-2 py-1 rounded-lg border text-[11px] font-semibold bg-[#080D1C] ${
                          STATUS_BADGE[enq.leadStatus] || 'border-white/20 text-white'
                        }`}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3 text-slate-300 whitespace-nowrap">
                      {enq.assignedPerson || 'Unassigned'}
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(enq)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-300"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(enq)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-blue-300"
                          title="Edit / Notes"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(enq)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          title="Delete Enquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Details Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F172A] border border-white/15 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="font-mono text-xs text-cyan-300">{viewing.enquiryId}</span>
                <h3 className="font-display text-xl font-bold text-white">{viewing.fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div><span className="text-slate-400">Business:</span> <strong className="text-white">{viewing.businessName}</strong></div>
              <div><span className="text-slate-400">Email:</span> <strong className="text-white">{viewing.email}</strong></div>
              <div><span className="text-slate-400">Mobile:</span> <strong className="text-white">{viewing.mobile}</strong></div>
              <div><span className="text-slate-400">Preferred Contact:</span> <strong className="text-white">{viewing.preferredContact}</strong></div>
              <div><span className="text-slate-400">Business Type:</span> <strong className="text-white">{viewing.businessType}</strong></div>
              <div><span className="text-slate-400">Website Type:</span> <strong className="text-white">{viewing.websiteType}</strong></div>
              <div><span className="text-slate-400">Budget:</span> <strong className="text-white">{viewing.budget}</strong></div>
              <div><span className="text-slate-400">Status:</span> <strong className="text-cyan-300">{viewing.leadStatus}</strong></div>
            </div>

            {Array.isArray(viewing.servicesInterested) && viewing.servicesInterested.length > 0 && (
              <div>
                <p className="text-xs text-slate-400 mb-1.5">Services Interested In:</p>
                <div className="flex flex-wrap gap-1.5">
                  {viewing.servicesInterested.map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-md bg-blue-500/15 text-blue-200 text-xs">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 text-xs">
              <p className="text-slate-400">Project Description:</p>
              <p className="p-3 rounded-xl bg-[#080D1C] border border-white/10 text-slate-200 whitespace-pre-wrap">
                {viewing.projectDescription}
              </p>
            </div>

            {viewing.referenceUrl && (
              <div className="text-xs">
                <span className="text-slate-400">Reference URL: </span>
                <a href={viewing.referenceUrl} target="_blank" rel="noreferrer" className="text-cyan-300 underline">
                  {viewing.referenceUrl}
                </a>
              </div>
            )}

            {viewing.additionalRequirements && (
              <div className="text-xs">
                <span className="text-slate-400">Additional Requirements: </span>
                <span className="text-slate-200">{viewing.additionalRequirements}</span>
              </div>
            )}

            <div className="text-xs">
              <span className="text-slate-400">Internal Notes: </span>
              <span className="text-amber-200">{viewing.internalNotes || 'None'}</span>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <Link
                to={`/admin/builder?provision=1&ownerName=${encodeURIComponent(viewing.fullName || '')}&businessName=${encodeURIComponent(viewing.businessName || '')}&email=${encodeURIComponent(viewing.email || '')}&mobile=${encodeURIComponent(viewing.mobile || '')}&category=${encodeURIComponent(viewing.businessType || 'Corporate Business')}&sourceEnquiryId=${encodeURIComponent(viewing.enquiryId || viewing.id || '')}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-xs font-semibold text-white hover:opacity-95"
              >
                <UserPlus className="w-4 h-4" /> Create Client Website Account
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Notes Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            noValidate
            onSubmit={handleSaveEdit}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F172A] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white">
                Edit Enquiry · <span className="font-mono text-cyan-300">{editing.enquiryId}</span>
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Lead Status</label>
                <select
                  value={editForm.leadStatus}
                  onChange={(e) => setEditForm({ ...editForm, leadStatus: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                >
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Assigned Person</label>
                <input
                  type="text"
                  value={editForm.assignedPerson}
                  onChange={(e) => setEditForm({ ...editForm, assignedPerson: e.target.value })}
                  placeholder="e.g. Varun / Sales Team"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Business Name</label>
                <input
                  type="text"
                  value={editForm.businessName}
                  onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Email *</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Mobile *</label>
                <input
                  type="text"
                  value={editForm.mobile}
                  onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Business Type</label>
                <input
                  type="text"
                  value={editForm.businessType}
                  onChange={(e) => setEditForm({ ...editForm, businessType: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Website Type</label>
                <input
                  type="text"
                  value={editForm.websiteType}
                  onChange={(e) => setEditForm({ ...editForm, websiteType: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-400 mb-1">Budget</label>
                <input
                  type="text"
                  value={editForm.budget}
                  onChange={(e) => setEditForm({ ...editForm, budget: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-400 mb-1">Internal Notes</label>
              <textarea
                rows={4}
                value={editForm.internalNotes}
                onChange={(e) => setEditForm({ ...editForm, internalNotes: e.target.value })}
                placeholder="Call summary, quotation link, follow-up reminder..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        message={`Permanently delete enquiry ${deleteTarget?.enquiryId} from ${deleteTarget?.fullName}?`}
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
