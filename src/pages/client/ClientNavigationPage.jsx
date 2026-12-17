import React, { useState } from 'react';
import { GripVertical, ArrowUp, ArrowDown, Plus, Trash2, Save } from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import { slugifyText } from '../../data/builderTemplates';
import { useToast } from '../../components/common/ToastProvider';

export function ClientNavigationPage() {
  const { config, setConfig, saveDraft } = useClientTenant();
  const toast = useToast();

  const [dragIdx, setDragIdx] = useState(null);
  const [newItem, setNewItem] = useState({ title: '', pageKey: 'contact' });

  const pages = [...(config?.pages || [])].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const updatePage = (id, patch) => {
    setConfig((prev) => ({
      ...prev,
      pages: (prev.pages || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const reorder = (from, to) => {
    if (from === null || to < 0 || to >= pages.length || from === to) return;
    const next = [...pages];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setConfig(
      (prev) => ({
        ...prev,
        pages: next.map((p, i) => ({ ...p, displayOrder: i + 1 })),
      }),
      { immediateAutosave: true }
    );
    setDragIdx(null);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;
    const item = {
      id: `pg-${Date.now()}`,
      pageKey: newItem.pageKey,
      pageType: 'Custom Link',
      title: newItem.title.trim(),
      navLabel: newItem.title.trim(),
      slug: slugifyText(newItem.title),
      isEnabled: true,
      isPublished: true,
      displayOrder: pages.length + 1,
    };
    setConfig((prev) => ({ ...prev, pages: [...(prev.pages || []), item] }), { immediateAutosave: true });
    setNewItem({ title: '', pageKey: 'contact' });
    toast.success('Menu link added & saved.');
  };

  const inputCls =
    'px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Navigation Menu</h1>
          <p className="text-xs text-slate-500 mt-1">
            Drag links to reorder your header & footer menu, rename navigation labels, or toggle visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={() => saveDraft()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save Menu
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-base text-slate-900">Menu Items — drag to reorder</h3>
          {pages.map((pg, idx) => (
            <div
              key={pg.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => reorder(dragIdx, idx)}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                  {pg.pageType || 'Page'}
                </span>
                <input
                  value={pg.title || ''}
                  onChange={(e) => updatePage(pg.id, { title: e.target.value, navLabel: e.target.value })}
                  className={`${inputCls} flex-1`}
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={pg.isEnabled !== false}
                    onChange={(e) => updatePage(pg.id, { isEnabled: e.target.checked })}
                    className="accent-indigo-600"
                  />
                  Visible
                </label>
                <button type="button" aria-label={`Move ${pg.title} up`} onClick={() => reorder(idx, idx - 1)} disabled={idx === 0} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-35">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" aria-label={`Move ${pg.title} down`} onClick={() => reorder(idx, idx + 1)} disabled={idx === pages.length - 1} className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-35">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                {pg.pageKey !== 'home' && (
                  <button
                    type="button"
                    aria-label={`Delete ${pg.title} menu link`}
                    onClick={() =>
                      setConfig(
                        (prev) => ({
                          ...prev,
                          pages: (prev.pages || []).filter((p) => p.id !== pg.id),
                        }),
                        { immediateAutosave: true }
                      )
                    }
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddCustom} className="lg:col-span-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 h-fit">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-600" /> Add Quick Link
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Menu Label *</label>
            <input
              required
              value={newItem.title}
              onChange={(e) => setNewItem((n) => ({ ...n, title: e.target.value }))}
              placeholder="e.g. Book Consultation"
              className={`${inputCls} w-full`}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Scroll / Link Target</label>
            <select
              value={newItem.pageKey}
              onChange={(e) => setNewItem((n) => ({ ...n, pageKey: e.target.value }))}
              className={`${inputCls} w-full`}
            >
              <option value="home">Top / Hero Banner</option>
              <option value="about">About Story</option>
              <option value="offerings">Services & Offerings</option>
              <option value="gallery">Projects & Gallery</option>
              <option value="contact">Contact & Enquiry Form</option>
            </select>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold">
            Add to Menu
          </button>
        </form>
      </div>
    </div>
  );
}
