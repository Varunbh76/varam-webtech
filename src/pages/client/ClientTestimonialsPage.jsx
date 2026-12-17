import React, { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import { useToast } from '../../components/common/ToastProvider';

export function ClientTestimonialsPage() {
  const { config, setConfig, saveDraft } = useClientTenant();
  const toast = useToast();

  const [form, setForm] = useState({ name: '', role: '', quote: '' });
  const list = config?.testimonials || [];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.quote.trim()) return;
    setConfig(
      (prev) => ({
        ...prev,
        testimonials: [...(prev.testimonials || []), { ...form, id: `ts-${Date.now()}` }],
      }),
      { immediateAutosave: true }
    );
    setForm({ name: '', role: '', quote: '' });
    toast.success('Testimonial added & saved.');
  };

  const updateRow = (id, patch) => {
    setConfig((prev) => ({
      ...prev,
      testimonials: (prev.testimonials || []).map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const deleteRow = (id) => {
    setConfig(
      (prev) => ({
        ...prev,
        testimonials: (prev.testimonials || []).filter((t) => t.id !== id),
      }),
      { immediateAutosave: true }
    );
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Client Testimonials</h1>
          <p className="text-xs text-slate-500 mt-1">Build social proof with reviews from clients, members, or mentors.</p>
        </div>
        <button
          type="button"
          onClick={() => saveDraft()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save Testimonials
        </button>
      </div>

      <form onSubmit={handleAdd} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" /> Add Testimonial
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <input required placeholder="Client / Reviewer Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={inputCls} />
          <input placeholder="Role / Company (e.g. Verified Customer)" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} className={inputCls} />
          <textarea required rows={2} placeholder="Testimonial Quote *" value={form.quote} onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))} className={`${inputCls} sm:col-span-2`} />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
            Add Testimonial
          </button>
        </div>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {list.map((t) => (
          <div key={t.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center">
                  {(t.name || 'C').slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900">{t.name}</div>
                  <div className="text-[11px] text-slate-500">{t.role}</div>
                </div>
              </div>
              <button type="button" aria-label={`Delete testimonial from ${t.name}`} onClick={() => deleteRow(t.id)} className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <textarea rows={2} value={t.quote || ''} onChange={(e) => updateRow(t.id, { quote: e.target.value })} className={inputCls} />
            <div className="grid grid-cols-2 gap-2">
              <input value={t.name || ''} onChange={(e) => updateRow(t.id, { name: e.target.value })} className={inputCls} />
              <input value={t.role || ''} onChange={(e) => updateRow(t.id, { role: e.target.value })} className={inputCls} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
