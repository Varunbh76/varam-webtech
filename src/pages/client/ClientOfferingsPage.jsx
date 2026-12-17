import React, { useState } from 'react';
import { Plus, Trash2, Save, ChevronDown } from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import { AVAILABLE_ICONS, IconResolver } from '../../components/common/IconResolver';
import { useToast } from '../../components/common/ToastProvider';

export function ClientOfferingsPage() {
  const { config, setConfig, saveDraft } = useClientTenant();
  const toast = useToast();

  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    icon: 'Sparkles',
  });
  const [openIconGridId, setOpenIconGridId] = useState(null);

  const services = config?.services || [];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    const record = { ...newItem, id: `srv-${Date.now()}` };
    setConfig(
      (prev) => ({
        ...prev,
        services: [...(prev.services || []), record],
      }),
      { immediateAutosave: true }
    );
    setNewItem({ title: '', description: '', icon: 'Sparkles' });
    toast.success('Offering added & saved automatically.');
  };

  const updateItem = (id, patch) => {
    setConfig((prev) => ({
      ...prev,
      services: (prev.services || []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteItem = (id) => {
    setConfig(
      (prev) => ({
        ...prev,
        services: (prev.services || []).filter((s) => s.id !== id),
      }),
      { immediateAutosave: true }
    );
    toast.info('Offering removed.');
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Services & Core Offerings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Highlight what your business or portfolio offers. Changes autosave automatically to Draft.
          </p>
        </div>
        <button
          type="button"
          onClick={() => saveDraft()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save Offerings
        </button>
      </div>

      {/* Add Card With Visual Icon Picker Grid */}
      <form onSubmit={handleAdd} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" /> Add Service / Highlight
        </h3>
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
              <input
                required
                value={newItem.title}
                onChange={(e) => setNewItem((s) => ({ ...s, title: e.target.value }))}
                placeholder="e.g. Custom Web Engineering / Personal Training"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={newItem.description}
                onChange={(e) => setNewItem((s) => ({ ...s, description: e.target.value }))}
                placeholder="Clear 1–2 sentence benefit description..."
                className={inputCls}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Choose Icon ({newItem.icon})
            </label>
            <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 max-h-36 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200">
              {AVAILABLE_ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setNewItem((s) => ({ ...s, icon: iconName }))}
                  title={iconName}
                  aria-label={`Select ${iconName} icon`}
                  className={`p-2 rounded-lg flex items-center justify-center transition ${
                    newItem.icon === iconName
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-white text-slate-600 hover:bg-indigo-50 border border-slate-200'
                  }`}
                >
                  <IconResolver name={iconName} className="w-4 h-4" />
                </button>
              ))}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Add Offering
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Inline Editable Cards With Visual Icon Picker */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((srv) => {
          const gridOpen = openIconGridId === srv.id;
          return (
            <div key={srv.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setOpenIconGridId(gridOpen ? null : srv.id)}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                  aria-label={`Change icon for ${srv.title}`}
                >
                  <IconResolver name={srv.icon || 'Sparkles'} className="w-4 h-4" />
                  <span>{srv.icon || 'Sparkles'}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${gridOpen ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(srv.id)}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                  aria-label={`Delete ${srv.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {gridOpen && (
                <div className="grid grid-cols-7 gap-1 max-h-28 overflow-y-auto p-1.5 rounded-xl bg-slate-50 border border-slate-200">
                  {AVAILABLE_ICONS.map((iconName) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => {
                        updateItem(srv.id, { icon: iconName });
                        setOpenIconGridId(null);
                      }}
                      title={iconName}
                      aria-label={`Choose ${iconName}`}
                      className={`p-1.5 rounded flex items-center justify-center ${
                        srv.icon === iconName ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-indigo-50'
                      }`}
                    >
                      <IconResolver name={iconName} className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              )}

              <input
                value={srv.title || ''}
                onChange={(e) => updateItem(srv.id, { title: e.target.value })}
                aria-label="Offering title"
                className={inputCls}
              />
              <textarea
                rows={2}
                value={srv.description || ''}
                onChange={(e) => updateItem(srv.id, { description: e.target.value })}
                aria-label="Offering description"
                className={inputCls}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
