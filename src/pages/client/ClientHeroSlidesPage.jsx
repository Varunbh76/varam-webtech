import React, { useState } from 'react';
import { Plus, Trash2, Upload, GripVertical, Save, ArrowUp, ArrowDown } from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import { optimizeImageFile } from '../../utils/imageOptimizer';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';

export function ClientHeroSlidesPage() {
  const { tenantId, config, setConfig, saveDraft } = useClientTenant();
  const toast = useToast();

  const [newSlide, setNewSlide] = useState({
    title: '',
    subtitle: '',
    buttonText: 'Get Started',
    buttonLink: '#section-contact',
    imageUrl: '',
    isActive: true,
  });
  const [dragIdx, setDragIdx] = useState(null);

  const slides = config?.heroSlides || [];

  const handleUploadPhoto = async (e, targetSlideId = null) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const opt = await optimizeImageFile(file, { maxWidth: 1000, maxHeight: 720 });
      await apiClient.addTenantMedia(tenantId, {
        name: file.name,
        mimeType: opt.mimeType,
        urlOrData: opt.dataUrl,
        sizeBytes: opt.sizeBytes,
      });
      if (targetSlideId) {
        setConfig((prev) => ({
          ...prev,
          heroSlides: (prev.heroSlides || []).map((s) =>
            s.id === targetSlideId ? { ...s, imageUrl: opt.dataUrl } : s
          ),
        }));
      } else {
        setNewSlide((s) => ({ ...s, imageUrl: opt.dataUrl }));
      }
      toast.success('Slide photo uploaded & optimized.');
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    }
  };

  const handleAddSlide = (e) => {
    e.preventDefault();
    if (!newSlide.title.trim()) return;
    const item = { ...newSlide, id: `sl-${Date.now()}` };
    setConfig(
      (prev) => ({
        ...prev,
        heroSlides: [...(prev.heroSlides || []), item],
      }),
      { immediateAutosave: true }
    );
    setNewSlide({
      title: '',
      subtitle: '',
      buttonText: 'Get Started',
      buttonLink: '#section-contact',
      imageUrl: '',
      isActive: true,
    });
    toast.success('Hero slide added & saved.');
  };

  const updateSlide = (id, patch) => {
    setConfig((prev) => ({
      ...prev,
      heroSlides: (prev.heroSlides || []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteSlide = (id) => {
    setConfig(
      (prev) => ({
        ...prev,
        heroSlides: (prev.heroSlides || []).filter((s) => s.id !== id),
      }),
      { immediateAutosave: true }
    );
  };

  const reorder = (fromIdx, toIdx) => {
    if (fromIdx === null || toIdx < 0 || toIdx >= slides.length || fromIdx === toIdx) return;
    const next = [...slides];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setConfig((prev) => ({ ...prev, heroSlides: next }), { immediateAutosave: true });
    setDragIdx(null);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Hero Banner Slides</h1>
          <p className="text-xs text-slate-500 mt-1">
            Add multiple slides for your homepage hero banner. Drag slides to reorder how visitors cycle through them.
          </p>
        </div>
        <button
          type="button"
          onClick={() => saveDraft()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save All Slides
        </button>
      </div>

      {/* + Add Slide Card */}
      <form onSubmit={handleAddSlide} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600" /> Add Hero Slide
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Slide Title *</label>
            <input
              required
              value={newSlide.title}
              onChange={(e) => setNewSlide((s) => ({ ...s, title: e.target.value }))}
              placeholder="e.g. Launch Your Digital Flagship"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Button Text & Link</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={newSlide.buttonText}
                onChange={(e) => setNewSlide((s) => ({ ...s, buttonText: e.target.value }))}
                placeholder="Button Text"
                className={inputCls}
              />
              <input
                value={newSlide.buttonLink}
                onChange={(e) => setNewSlide((s) => ({ ...s, buttonLink: e.target.value }))}
                placeholder="#section-contact"
                className={inputCls}
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Description</label>
            <textarea
              rows={2}
              value={newSlide.subtitle}
              onChange={(e) => setNewSlide((s) => ({ ...s, subtitle: e.target.value }))}
              placeholder="Supporting text shown under the slide title..."
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Upload Slide Photo (Optional)
                <input type="file" accept="image/*" onChange={(e) => handleUploadPhoto(e)} className="hidden" />
              </label>
              {newSlide.imageUrl && (
                <img src={newSlide.imageUrl} alt="Slide preview" className="w-14 h-10 rounded-lg object-cover border border-slate-200" />
              )}
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={newSlide.isActive}
                  onChange={(e) => setNewSlide((s) => ({ ...s, isActive: e.target.checked }))}
                  className="accent-indigo-600"
                />
                Active
              </label>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              Add Slide
            </button>
          </div>
        </div>
      </form>

      {/* Drag-to-Reorder Slide Cards */}
      <div className="space-y-3">
        {slides.map((sl, idx) => (
          <div
            key={sl.id}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => reorder(dragIdx, idx)}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm grid md:grid-cols-12 gap-4 items-center"
          >
            <div className="md:col-span-3 flex items-center gap-3">
              <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
              {sl.imageUrl ? (
                <img src={sl.imageUrl} alt={sl.title} className="w-24 h-16 rounded-xl object-cover border border-slate-200" />
              ) : (
                <div className="w-24 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white text-[10px] font-bold text-center p-1">
                  Themed Visual
                </div>
              )}
            </div>

            <div className="md:col-span-6 space-y-2">
              <input
                value={sl.title || ''}
                onChange={(e) => updateSlide(sl.id, { title: e.target.value })}
                className={inputCls}
                placeholder="Slide Title"
              />
              <input
                value={sl.subtitle || ''}
                onChange={(e) => updateSlide(sl.id, { subtitle: e.target.value })}
                className={inputCls}
                placeholder="Subtitle"
              />
            </div>

            <div className="md:col-span-3 flex flex-wrap items-center justify-end gap-2">
              <label className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer">
                Replace Photo
                <input type="file" accept="image/*" onChange={(e) => handleUploadPhoto(e, sl.id)} className="hidden" />
              </label>
              <label className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={sl.isActive !== false}
                  onChange={(e) => updateSlide(sl.id, { isActive: e.target.checked })}
                  className="accent-indigo-600"
                />
                Active
              </label>
              <button type="button" aria-label={`Move slide ${idx + 1} up`} onClick={() => reorder(idx, idx - 1)} disabled={idx === 0} className="p-1.5 rounded-lg bg-slate-100 disabled:opacity-35">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" aria-label={`Move slide ${idx + 1} down`} onClick={() => reorder(idx, idx + 1)} disabled={idx === slides.length - 1} className="p-1.5 rounded-lg bg-slate-100 disabled:opacity-35">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => deleteSlide(sl.id)}
                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                aria-label="Delete slide"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
