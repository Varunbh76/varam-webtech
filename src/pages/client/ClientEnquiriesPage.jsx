import React, { useState, useMemo } from 'react';
import { Search, Download, Trash2, Eye, X, ShoppingBag } from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import { CLIENT_ENQUIRY_STATUSES } from '../../data/builderTemplates';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';
import { exportClientEnquiriesCsv } from '../../utils/tenantSeoHelpers';
import { ConfirmModal } from '../../components/common/ConfirmModal';

export function ClientEnquiriesPage() {
  const { tenantId, studio, reloadStudio } = useClientTenant();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [statusVal, setStatusVal] = useState('New');
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const enquiries = studio?.enquiries || [];
  const slug = studio?.customer?.slug || 'client';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      const sMatch = statusFilter === 'All' || e.status === statusFilter;
      const qMatch =
        !q ||
        (e.visitorName || '').toLowerCase().includes(q) ||
        (e.email || '').toLowerCase().includes(q) ||
        (e.mobile || '').toLowerCase().includes(q) ||
        (e.subject || '').toLowerCase().includes(q) ||
        (e.enquiryId || '').toLowerCase().includes(q);
      return sMatch && qMatch;
    });
  }, [enquiries, search, statusFilter]);

  const openDetail = (enq) => {
    setSelected(enq);
    setStatusVal(enq.status || 'New');
    setNotes(enq.notes || '');
  };

  const handleSaveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiClient.updateTenantEnquiry(tenantId, selected.id, { status: statusVal, notes });
      toast.success('Enquiry updated.');
      setSelected(null);
      await reloadStudio();
    } catch (err) {
      toast.error(err.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await apiClient.deleteTenantEnquiry(tenantId, deleteId);
      toast.success('Enquiry deleted.');
      setDeleteId(null);
      await reloadStudio();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Website Enquiries</h1>
          <p className="text-xs text-slate-500 mt-1">
            All enquiries submitted by visitors on your dedicated website ({enquiries.length} total).
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportClientEnquiriesCsv(filtered, slug)}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-2 self-start"
        >
          <Download className="w-4 h-4 text-indigo-600" /> Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by visitor name, email, mobile, subject or ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 outline-none"
        >
          <option value="All">All Statuses</option>
          {CLIENT_ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Mobile Card List (zero horizontal overflow) */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
            No enquiries found matching your filter.
          </div>
        ) : (
          filtered.map((enq) => (
            <div key={enq.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-indigo-600 font-semibold">{enq.enquiryId}</div>
                  <div className="font-bold text-sm text-slate-900 truncate">{enq.visitorName}</div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 shrink-0">
                  {enq.status}
                </span>
              </div>
              <div className="text-slate-700 font-medium flex items-center gap-1.5">
                {enq.sourceType === 'order' && <ShoppingBag className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                <span className="truncate">{enq.subject || 'Website Enquiry'}</span>
              </div>
              <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
                <span className="truncate">{enq.email}</span>
                <span>{enq.mobile}</span>
                <span>{enq.createdAt ? new Date(enq.createdAt).toLocaleDateString() : ''}</span>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openDetail(enq)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" /> Manage
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(enq.id)}
                  className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                  title="Delete"
                  aria-label={`Delete enquiry ${enq.enquiryId}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500 bg-slate-50">
              <th className="p-3.5">Enquiry ID</th>
              <th className="p-3.5">Visitor</th>
              <th className="p-3.5">Contact</th>
              <th className="p-3.5">Subject</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500">
                  No enquiries found matching your filter.
                </td>
              </tr>
            ) : (
              filtered.map((enq) => (
                <tr key={enq.id} className="border-b border-slate-100 hover:bg-slate-50/70">
                  <td className="p-3.5 font-mono text-indigo-600 font-semibold">{enq.enquiryId}</td>
                  <td className="p-3.5 font-semibold text-slate-900">{enq.visitorName}</td>
                  <td className="p-3.5 text-slate-700">
                    <div>{enq.email}</div>
                    <div className="text-[11px] text-slate-400">{enq.mobile}</div>
                  </td>
                  <td className="p-3.5 text-slate-700">
                    <div className="flex items-center gap-1.5">
                      {enq.sourceType === 'order' && <ShoppingBag className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                      <span className="truncate max-w-[200px]">{enq.subject}</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-slate-500">
                    {enq.createdAt ? new Date(enq.createdAt).toLocaleDateString() : ''}
                  </td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700">
                      {enq.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => openDetail(enq)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      title="View & Manage"
                      aria-label={`View and manage enquiry ${enq.enquiryId}`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(enq.id)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                      title="Delete"
                      aria-label={`Delete enquiry ${enq.enquiryId}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Enquiry Drawer / Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 space-y-4 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-mono text-indigo-600 font-semibold">{selected.enquiryId}</div>
                <h3 className="text-lg font-bold">{selected.visitorName}</h3>
              </div>
              <button type="button" aria-label="Close enquiry modal" onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${selected.email}`} className="text-indigo-600 hover:underline">
                  {selected.email}
                </a>
              </div>
              <div>
                <strong>Mobile:</strong>{' '}
                <a href={`tel:${String(selected.mobile || '').replace(/[^0-9+]/g, '')}`} className="text-indigo-600 hover:underline">
                  {selected.mobile}
                </a>
              </div>
              <div><strong>Subject:</strong> {selected.subject}</div>
              <div className="pt-1 whitespace-pre-wrap text-slate-600">{selected.description}</div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Status</label>
              <select
                value={statusVal}
                onChange={(e) => setStatusVal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
              >
                {CLIENT_ENQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveUpdate}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Enquiry?"
        message="This will permanently remove the enquiry from your account."
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
