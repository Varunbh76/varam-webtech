import React, { useState } from 'react';
import { Plus, Trash2, Save, Rocket, CheckCircle2 } from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import { CATEGORY_CONFIG_SCHEMAS } from '../../data/builderTemplates';
import { AVAILABLE_ICONS } from '../../components/common/IconResolver';
import { useToast } from '../../components/common/ToastProvider';

export function ClientCategoryConfigPage() {
  const { studio, config, setConfig, saving, publishing, saveDraft, publishSite } = useClientTenant();
  const toast = useToast();

  const category = config?.category || studio?.customer?.category || 'Corporate Business';
  const schema = CATEGORY_CONFIG_SCHEMAS[category] || CATEGORY_CONFIG_SCHEMAS['Corporate Business'];
  const panels = schema.panels || [];
  const [activePanelKey, setActivePanelKey] = useState(panels[0]?.key || 'services');

  const pkg = studio?.packageInfo || {};
  const maxItems = Math.max(pkg.maxProducts || 25, pkg.maxProjects || 25);

  const readPanelList = (key) => {
    if (key === 'products') return config?.products || [];
    if (key === 'services') return config?.services || [];
    if (key === 'gallery') return config?.gallery || [];
    if (key === 'pricing') return config?.pricing || [];
    if (key === 'testimonials') return config?.testimonials || [];
    return config?.categorySpecific?.[key] || [];
  };

  const writePanelList = (key, nextList, immediate = false) => {
    setConfig(
      (prev) => {
        if (['products', 'services', 'gallery', 'pricing', 'testimonials'].includes(key)) {
          return { ...prev, [key]: nextList };
        }
        return {
          ...prev,
          categorySpecific: { ...(prev.categorySpecific || {}), [key]: nextList },
        };
      },
      { immediateAutosave: immediate }
    );
  };

  const createBlankItem = (key) => {
    const id = `${key}-${Date.now()}`;
    if (key === 'products') {
      return { id, name: '', category, price: '', comparePrice: '', badge: '', description: '', imageUrl: '' };
    }
    if (key === 'services') {
      return { id, title: '', description: '', icon: 'Sparkles' };
    }
    if (key === 'gallery') {
      return { id, title: '', category, description: '', imageUrl: '', tag: '', link: '' };
    }
    if (key === 'pricing') {
      return { id, name: '', price: '', period: '/month', description: '', features: [], highlighted: false };
    }
    if (key === 'testimonials') {
      return { id, name: '', role: '', quote: '' };
    }
    if (key === 'trainers') {
      return { id, name: '', specialty: '', experience: '', bio: '' };
    }
    if (key === 'schedules') {
      return { id, day: '', time: '', className: '', trainer: '', level: 'All Levels' };
    }
    if (key === 'departments') {
      return { id, name: '', lead: '', description: '' };
    }
    if (key === 'experience') {
      return { id, period: '', role: '', organization: '', summary: '' };
    }
    return { id, title: '' };
  };

  const activePanel = panels.find((p) => p.key === activePanelKey) || panels[0];
  const currentList = activePanel?.type === 'tags' ? [] : readPanelList(activePanel?.key);

  const handleAddItem = () => {
    if (!activePanel) return;
    if (currentList.length >= maxItems) {
      toast.error(`Package limit (${maxItems} items) reached for ${activePanel.label}.`);
      return;
    }
    const next = [...currentList, createBlankItem(activePanel.key)];
    writePanelList(activePanel.key, next, true);
  };

  const handleUpdateItem = (id, patch) => {
    const next = currentList.map((item) => (item.id === id ? { ...item, ...patch } : item));
    writePanelList(activePanel.key, next, false);
  };

  const handleDeleteItem = (id) => {
    writePanelList(
      activePanel.key,
      currentList.filter((item) => item.id !== id),
      true
    );
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> {category} • {schema.badge}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
            Category-Specific Business Configuration
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Showing only the configuration modules tailored for <strong>{category}</strong>. Package limit: {maxItems} items per list.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveDraft()}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Save Draft
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={() => publishSite('Published category updates')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Rocket className="w-4 h-4" /> Publish Live
          </button>
        </div>
      </div>

      {/* Category Panel Tabs */}
      <div className="flex flex-wrap gap-2">
        {panels.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setActivePanelKey(p.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
              activePanel?.key === p.key
                ? 'bg-indigo-600 text-white border-transparent shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {activePanel?.type === 'tags' ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
          <label className="block text-sm font-bold text-slate-900">{activePanel.label}</label>
          <input
            value={(config?.categorySpecific?.categories || []).join(', ')}
            onChange={(e) => {
              const cats = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
              setConfig((prev) => ({
                ...prev,
                categorySpecific: { ...(prev.categorySpecific || {}), categories: cats },
              }));
            }}
            placeholder="Electronics, Accessories, Audio..."
            className={inputCls}
          />
          <p className="text-xs text-slate-500">Separate product categories with commas. Visitors can filter your catalogue using these tabs.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900">
              {activePanel?.label} ({currentList.length} / {maxItems})
            </h2>
            <button
              type="button"
              onClick={handleAddItem}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add {activePanel?.itemLabel}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {currentList.map((item) => (
              <div key={item.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-700">
                    {item.name || item.title || item.className || item.role || activePanel?.itemLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {activePanel.key === 'products' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input placeholder="Product Name" value={item.name || ''} onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })} className={`${inputCls} col-span-2`} />
                    <input placeholder="Category" value={item.category || ''} onChange={(e) => handleUpdateItem(item.id, { category: e.target.value })} className={inputCls} />
                    <input placeholder="Price (e.g. ₹1,499)" value={item.price || ''} onChange={(e) => handleUpdateItem(item.id, { price: e.target.value })} className={inputCls} />
                    <input placeholder="Compare Price (optional)" value={item.comparePrice || ''} onChange={(e) => handleUpdateItem(item.id, { comparePrice: e.target.value })} className={inputCls} />
                    <input placeholder="Badge (e.g. Bestseller)" value={item.badge || ''} onChange={(e) => handleUpdateItem(item.id, { badge: e.target.value })} className={inputCls} />
                    <input placeholder="Image URL" value={item.imageUrl || ''} onChange={(e) => handleUpdateItem(item.id, { imageUrl: e.target.value })} className={`${inputCls} col-span-2`} />
                    <textarea rows={2} placeholder="Description" value={item.description || ''} onChange={(e) => handleUpdateItem(item.id, { description: e.target.value })} className={`${inputCls} col-span-2`} />
                  </div>
                )}

                {activePanel.key === 'services' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-3 gap-2">
                      <input placeholder="Title" value={item.title || ''} onChange={(e) => handleUpdateItem(item.id, { title: e.target.value })} className={`${inputCls} col-span-2`} />
                      <select value={item.icon || 'Sparkles'} onChange={(e) => handleUpdateItem(item.id, { icon: e.target.value })} className={inputCls}>
                        {AVAILABLE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                      </select>
                    </div>
                    <textarea rows={2} placeholder="Description" value={item.description || ''} onChange={(e) => handleUpdateItem(item.id, { description: e.target.value })} className={inputCls} />
                  </div>
                )}

                {activePanel.key === 'gallery' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input placeholder="Title / Project Name" value={item.title || ''} onChange={(e) => handleUpdateItem(item.id, { title: e.target.value })} className={`${inputCls} col-span-2`} />
                    <input placeholder="Category / Tech Stack" value={item.category || ''} onChange={(e) => handleUpdateItem(item.id, { category: e.target.value })} className={inputCls} />
                    <input placeholder="Badge / Tag" value={item.tag || ''} onChange={(e) => handleUpdateItem(item.id, { tag: e.target.value })} className={inputCls} />
                    <input placeholder="Image URL" value={item.imageUrl || ''} onChange={(e) => handleUpdateItem(item.id, { imageUrl: e.target.value })} className={`${inputCls} col-span-2`} />
                    <input placeholder="Live / Project Link (optional)" value={item.link || ''} onChange={(e) => handleUpdateItem(item.id, { link: e.target.value })} className={`${inputCls} col-span-2`} />
                    <textarea rows={2} placeholder="Description" value={item.description || ''} onChange={(e) => handleUpdateItem(item.id, { description: e.target.value })} className={`${inputCls} col-span-2`} />
                  </div>
                )}

                {activePanel.key === 'pricing' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input placeholder="Plan Name" value={item.name || ''} onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })} className={`${inputCls} col-span-2`} />
                    <input placeholder="Price (e.g. ₹2,499)" value={item.price || ''} onChange={(e) => handleUpdateItem(item.id, { price: e.target.value })} className={inputCls} />
                    <input placeholder="Period (/month, /year)" value={item.period || ''} onChange={(e) => handleUpdateItem(item.id, { period: e.target.value })} className={inputCls} />
                    <textarea rows={2} placeholder="Features (one per line)" value={(item.features || []).join('\n')} onChange={(e) => handleUpdateItem(item.id, { features: e.target.value.split('\n') })} className={`${inputCls} col-span-2`} />
                    <label className="col-span-2 inline-flex items-center gap-2 text-xs text-slate-700 font-medium">
                      <input type="checkbox" checked={Boolean(item.highlighted)} onChange={(e) => handleUpdateItem(item.id, { highlighted: e.target.checked })} className="accent-indigo-600" />
                      Highlight as Recommended Plan
                    </label>
                  </div>
                )}

                {activePanel.key === 'testimonials' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <input placeholder="Client Name" value={item.name || ''} onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })} className={inputCls} />
                      <input placeholder="Role / Company" value={item.role || ''} onChange={(e) => handleUpdateItem(item.id, { role: e.target.value })} className={inputCls} />
                    </div>
                    <textarea rows={2} placeholder="Testimonial Quote" value={item.quote || ''} onChange={(e) => handleUpdateItem(item.id, { quote: e.target.value })} className={inputCls} />
                  </div>
                )}

                {activePanel.key === 'trainers' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input placeholder="Full Name" value={item.name || ''} onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })} className={inputCls} />
                    <input placeholder="Specialty / Role" value={item.specialty || ''} onChange={(e) => handleUpdateItem(item.id, { specialty: e.target.value })} className={inputCls} />
                    <input placeholder="Experience" value={item.experience || ''} onChange={(e) => handleUpdateItem(item.id, { experience: e.target.value })} className={`${inputCls} col-span-2`} />
                    <textarea rows={2} placeholder="Short Bio" value={item.bio || ''} onChange={(e) => handleUpdateItem(item.id, { bio: e.target.value })} className={`${inputCls} col-span-2`} />
                  </div>
                )}

                {activePanel.key === 'schedules' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input placeholder="Class / Slot Name" value={item.className || ''} onChange={(e) => handleUpdateItem(item.id, { className: e.target.value })} className={inputCls} />
                    <input placeholder="Day (e.g. Mon / Wed)" value={item.day || ''} onChange={(e) => handleUpdateItem(item.id, { day: e.target.value })} className={inputCls} />
                    <input placeholder="Time" value={item.time || ''} onChange={(e) => handleUpdateItem(item.id, { time: e.target.value })} className={inputCls} />
                    <input placeholder={category === 'Healthcare' ? 'Doctor / Specialist' : 'Trainer / Instructor'} value={item.trainer || ''} onChange={(e) => handleUpdateItem(item.id, { trainer: e.target.value })} className={inputCls} />
                  </div>
                )}

                {activePanel.key === 'departments' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input placeholder="Department Name" value={item.name || ''} onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })} className={inputCls} />
                    <input placeholder="Department Lead" value={item.lead || ''} onChange={(e) => handleUpdateItem(item.id, { lead: e.target.value })} className={inputCls} />
                    <textarea rows={2} placeholder="Description" value={item.description || ''} onChange={(e) => handleUpdateItem(item.id, { description: e.target.value })} className={`${inputCls} col-span-2`} />
                  </div>
                )}

                {activePanel.key === 'experience' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input placeholder="Period (2022 – Present)" value={item.period || ''} onChange={(e) => handleUpdateItem(item.id, { period: e.target.value })} className={inputCls} />
                    <input placeholder="Role / Degree" value={item.role || ''} onChange={(e) => handleUpdateItem(item.id, { role: e.target.value })} className={inputCls} />
                    <input placeholder="Organization" value={item.organization || ''} onChange={(e) => handleUpdateItem(item.id, { organization: e.target.value })} className={`${inputCls} col-span-2`} />
                    <textarea rows={2} placeholder="Summary" value={item.summary || ''} onChange={(e) => handleUpdateItem(item.id, { summary: e.target.value })} className={`${inputCls} col-span-2`} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
