import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  ArrowLeft,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Check,
  X,
  Upload,
  Save,
  Monitor,
  Tablet,
  Smartphone,
} from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import {
  PAGE_TYPES,
  SECTION_DESIGN_CATALOG,
  slugifyText,
} from '../../data/builderTemplates';
import { TenantSiteRenderer } from '../../components/builder/TenantSiteRenderer';
import { ResponsivePreviewFrame } from '../../components/builder/ResponsivePreviewFrame';
import { optimizeImageFile } from '../../utils/imageOptimizer';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';
import { ConfirmModal } from '../../components/common/ConfirmModal';

export function ClientPagesManagerPage() {
  const { tenantId, studio, config, setConfig, saveDraft, applyTemplate } = useClientTenant();
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const [editingPageId, setEditingPageId] = useState(null);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [createPageOpen, setCreatePageOpen] = useState(false);
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [selectedCatalogType, setSelectedCatalogType] = useState(null);
  const [draggedSecId, setDraggedSecId] = useState(null);
  const [deletePageTarget, setDeletePageTarget] = useState(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop');

  const [newPage, setNewPage] = useState({
    title: '',
    pageType: 'Custom',
    navLabel: '',
    isEnabled: true,
  });

  useEffect(() => {
    const editParam = searchParams.get('edit');
    if (editParam) setEditingPageId(editParam);
    if (searchParams.get('new') === '1') setCreatePageOpen(true);

    const applyTplId = searchParams.get('applyTemplateId');
    if (applyTplId && studio?.templates) {
      const tpl = studio.templates.find((t) => t.id === applyTplId);
      if (tpl) {
        applyTemplate(tpl);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, studio?.templates, applyTemplate, setSearchParams]);

  const pages = useMemo(
    () => [...(config?.pages || [])].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)),
    [config?.pages]
  );

  const allSections = useMemo(
    () => [...(config?.sections || [])].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)),
    [config?.sections]
  );

  const activePage = pages.find((p) => p.id === editingPageId) || null;
  const pageSections = useMemo(() => {
    if (!activePage) return [];
    // Home manages header/hero/cta/footer plus its sections; other pages show matching pageKey or all structural fallback
    return allSections.filter((s) => s.pageKey === activePage.pageKey);
  }, [activePage, allSections]);

  const editingSection = allSections.find((s) => s.id === editingSectionId) || null;

  const tenantQuery = searchParams.get('tenantId')
    ? `?tenantId=${encodeURIComponent(searchParams.get('tenantId'))}`
    : '';

  const handleCreatePage = (e) => {
    e.preventDefault();
    if (!newPage.title.trim()) return;
    const key = slugifyText(newPage.title) || `page-${Date.now()}`;
    const created = {
      id: `pg-${Date.now()}`,
      pageKey: key,
      pageType: newPage.pageType,
      title: newPage.title.trim(),
      navLabel: (newPage.navLabel || newPage.title).trim(),
      slug: key,
      isEnabled: newPage.isEnabled,
      isPublished: true,
      displayOrder: pages.length + 1,
      seoTitle: `${newPage.title.trim()} — ${config?.businessInfo?.businessName || ''}`,
      seoDescription: '',
    };
    setConfig((prev) => ({ ...prev, pages: [...(prev.pages || []), created] }));
    setCreatePageOpen(false);
    setNewPage({ title: '', pageType: 'Custom', navLabel: '', isEnabled: true });
    setEditingPageId(created.id);
    toast.success(`Page "${created.title}" created! Add sections below.`);
  };

  const handleDeletePage = () => {
    if (!deletePageTarget) return;
    setConfig((prev) => ({
      ...prev,
      pages: (prev.pages || []).filter((p) => p.id !== deletePageTarget.id),
      sections: (prev.sections || []).filter((s) => s.pageKey !== deletePageTarget.pageKey),
    }));
    if (editingPageId === deletePageTarget.id) setEditingPageId(null);
    setDeletePageTarget(null);
    toast.success('Page removed.');
  };

  const updateActivePage = (patch) => {
    if (!activePage) return;
    setConfig((prev) => ({
      ...prev,
      pages: (prev.pages || []).map((p) => (p.id === activePage.id ? { ...p, ...patch } : p)),
    }));
  };

  const handleAddSectionVariant = (catalogItem, design) => {
    if (!activePage) return;
    const footerSec = allSections.find((s) => s.type === 'footer');
    const bodySections = allSections.filter((s) => s.type !== 'footer');
    const newSec = {
      id: `sec-${catalogItem.type}-${Date.now()}`,
      type: catalogItem.type,
      title: catalogItem.label,
      eyebrow: catalogItem.type.toUpperCase(),
      subtitle: catalogItem.description,
      pageKey: activePage.pageKey,
      isVisible: true,
      displayOrder: bodySections.length + 1,
      layoutVariant: design.id,
      spacing: 'normal',
      animation: 'smooth',
      bgStyle: 'solid',
    };
    const nextList = [...bodySections, newSec];
    if (footerSec) nextList.push({ ...footerSec, displayOrder: nextList.length + 1 });
    setConfig((prev) => ({ ...prev, sections: nextList }), { immediateAutosave: true });
    setAddSectionOpen(false);
    setSelectedCatalogType(null);
    setEditingSectionId(newSec.id);
    toast.success(`Added "${catalogItem.label}" (${design.label}).`);
  };

  const reorderPageSection = (targetId) => {
    if (!draggedSecId || draggedSecId === targetId) return;
    const list = [...allSections];
    const from = list.findIndex((s) => s.id === draggedSecId);
    const to = list.findIndex((s) => s.id === targetId);
    if (from === -1 || to === -1) return;
    const [moved] = list.splice(from, 1);
    list.splice(to, 0, moved);
    setConfig((prev) => ({
      ...prev,
      sections: list.map((s, idx) => ({ ...s, displayOrder: idx + 1 })),
    }));
    setDraggedSecId(null);
  };

  const moveSectionOrder = (secId, dir) => {
    const idx = pageSections.findIndex((s) => s.id === secId);
    const swapIdx = idx + dir;
    if (idx === -1 || swapIdx < 0 || swapIdx >= pageSections.length) return;
    const secA = pageSections[idx];
    const secB = pageSections[swapIdx];
    const orderA = secA.displayOrder;
    const orderB = secB.displayOrder;
    setConfig((prev) => ({
      ...prev,
      sections: (prev.sections || []).map((s) =>
        s.id === secA.id ? { ...s, displayOrder: orderB } : s.id === secB.id ? { ...s, displayOrder: orderA } : s
      ),
    }));
  };

  const updateEditingSection = (patch) => {
    if (!editingSection) return;
    setConfig((prev) => ({
      ...prev,
      sections: (prev.sections || []).map((s) => (s.id === editingSection.id ? { ...s, ...patch } : s)),
    }));
  };

  const handleSectionImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingSection) return;
    try {
      const opt = await optimizeImageFile(file, { maxWidth: 960, maxHeight: 720 });
      await apiClient.addTenantMedia(tenantId, {
        name: file.name,
        mimeType: opt.mimeType,
        urlOrData: opt.dataUrl,
        sizeBytes: opt.sizeBytes,
      });
      if (editingSection.type === 'hero') {
        setConfig((prev) => ({ ...prev, hero: { ...(prev.hero || {}), heroImageUrl: opt.dataUrl } }));
      } else if (editingSection.type === 'about') {
        setConfig((prev) => ({ ...prev, about: { ...(prev.about || {}), imageUrl: opt.dataUrl } }));
      }
      toast.success('Image uploaded & optimized.');
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white';

  // ---------------- VIEW 3: SECTION CONTENT & DESIGN EDITOR ----------------
  if (activePage && editingSection) {
    const catalogSpec = SECTION_DESIGN_CATALOG.find((c) => c.type === editingSection.type);
    const sectionImage =
      editingSection.type === 'hero'
        ? config?.hero?.heroImageUrl
        : editingSection.type === 'about'
        ? config?.about?.imageUrl
        : '';

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setEditingSectionId(null)}
            className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to {activePage.title} Sections
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Live Preview
            </button>
            <button
              type="button"
              onClick={() => saveDraft()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> Save Section
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Content Card */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-lg text-slate-900">
              Edit Section Content: {editingSection.title}
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Eyebrow / Badge</label>
                <input
                  value={editingSection.eyebrow || ''}
                  onChange={(e) => updateEditingSection({ eyebrow: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Section Title</label>
                <input
                  value={editingSection.title || ''}
                  onChange={(e) => updateEditingSection({ title: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Summary</label>
                <textarea
                  rows={2}
                  value={editingSection.subtitle || ''}
                  onChange={(e) => updateEditingSection({ subtitle: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Button Text</label>
                <input
                  value={editingSection.buttonText || ''}
                  onChange={(e) => updateEditingSection({ buttonText: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Button Link</label>
                <input
                  value={editingSection.buttonLink || '#section-contact'}
                  onChange={(e) => updateEditingSection({ buttonLink: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            {editingSection.type === 'hero' && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Primary Hero Headline & Copy</span>
                  <Link to={`/client/slides${tenantQuery}`} className="text-xs font-semibold text-indigo-600 hover:underline">
                    Manage Hero Slides →
                  </Link>
                </div>
                <input
                  value={config?.hero?.headline || ''}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, hero: { ...(p.hero || {}), headline: e.target.value } }))
                  }
                  placeholder="Hero Headline"
                  className={inputCls}
                />
                <textarea
                  rows={3}
                  value={config?.hero?.subtext || ''}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, hero: { ...(p.hero || {}), subtext: e.target.value } }))
                  }
                  placeholder="Hero Supporting Description"
                  className={inputCls}
                />
              </div>
            )}

            {editingSection.type === 'about' && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <label className="block text-xs font-bold text-slate-800">About Story Body Text</label>
                <textarea
                  rows={4}
                  value={config?.about?.text || ''}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, about: { ...(p.about || {}), text: e.target.value } }))
                  }
                  className={inputCls}
                />
              </div>
            )}

            {['hero', 'about'].includes(editingSection.type) && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-slate-800">Section Image</div>
                  <div className="text-[11px] text-slate-500">Automatically resized & optimized</div>
                </div>
                <div className="flex items-center gap-3">
                  {sectionImage && <img src={sectionImage} alt="Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-200" />}
                  <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Upload Photo
                    <input type="file" accept="image/*" onChange={handleSectionImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
            )}

            {editingSection.type === 'faq' && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">FAQ Questions & Answers</span>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        faqs: [
                          ...(p.faqs || []),
                          { id: `fq-${Date.now()}`, question: '', answer: '' },
                        ],
                      }))
                    }
                    className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Question
                  </button>
                </div>
                <div className="space-y-2.5">
                  {(config?.faqs || []).map((fq, idx) => (
                    <div key={fq.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-indigo-600">Question {idx + 1}</span>
                        <button
                          type="button"
                          aria-label={`Delete question ${idx + 1}`}
                          onClick={() =>
                            setConfig((p) => ({
                              ...p,
                              faqs: (p.faqs || []).filter((item) => item.id !== fq.id),
                            }))
                          }
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        placeholder="Enter question..."
                        value={fq.question || ''}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            faqs: (p.faqs || []).map((item) =>
                              item.id === fq.id ? { ...item, question: e.target.value } : item
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                      <textarea
                        rows={2}
                        placeholder="Enter answer..."
                        value={fq.answer || ''}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            faqs: (p.faqs || []).map((item) =>
                              item.id === fq.id ? { ...item, answer: e.target.value } : item
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {editingSection.type === 'stats' && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <span className="text-xs font-bold text-slate-800 block">Highlight Statistics</span>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(config?.stats || []).map((st) => (
                    <div key={st.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2">
                      <input
                        placeholder="Value (e.g. 500+)"
                        value={st.value || ''}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            stats: (p.stats || []).map((item) =>
                              item.id === st.id ? { ...item, value: e.target.value } : item
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                      <input
                        placeholder="Label"
                        value={st.label || ''}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            stats: (p.stats || []).map((item) =>
                              item.id === st.id ? { ...item, label: e.target.value } : item
                            ),
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {['services', 'products', 'gallery', 'pricing'].includes(editingSection.type) && (
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-between gap-3 text-xs">
                <span className="text-indigo-900 font-medium">
                  Items in this section are managed in your dedicated Offerings / Category editor.
                </span>
                <Link
                  to={editingSection.type === 'services' ? `/client/offerings${tenantQuery}` : `/client/config${tenantQuery}`}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold shrink-0"
                >
                  Edit Items →
                </Link>
              </div>
            )}
          </div>

          {/* Design & Visibility Card */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
            <h3 className="font-bold text-base text-slate-900">Design & Visibility</h3>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-800">Visible on Website</div>
                <div className="text-[11px] text-slate-500">Show this section to public visitors</div>
              </div>
              <input
                type="checkbox"
                checked={editingSection.isVisible !== false}
                onChange={(e) => updateEditingSection({ isVisible: e.target.checked })}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>

            {catalogSpec?.designs && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">Design Variant</label>
                {catalogSpec.designs.map((des) => (
                  <label
                    key={des.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      editingSection.layoutVariant === des.id
                        ? 'border-indigo-600 bg-indigo-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="layoutVariant"
                      checked={editingSection.layoutVariant === des.id}
                      onChange={() => updateEditingSection({ layoutVariant: des.id })}
                      className="mt-1 accent-indigo-600"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900">{des.label}</div>
                      <div className="text-[11px] text-slate-500">{des.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Spacing</label>
                <select
                  value={editingSection.spacing || 'normal'}
                  onChange={(e) => updateEditingSection({ spacing: e.target.value })}
                  className={inputCls}
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="spacious">Spacious</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Background</label>
                <select
                  value={editingSection.bgStyle || 'solid'}
                  onChange={(e) => updateEditingSection({ bgStyle: e.target.value })}
                  className={inputCls}
                >
                  <option value="solid">Solid Surface</option>
                  <option value="gradient">Radial Gradient</option>
                  <option value="grid">Tech Grid</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- VIEW 2: PAGE BUILDER (SECTIONS DRAG-REORDER + PAGE SETTINGS) ----------------
  if (activePage) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingPageId(null);
                setSearchParams(tenantQuery ? { tenantId: searchParams.get('tenantId') } : {}, { replace: true });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> All Pages
            </button>
            <span className="text-slate-300">/</span>
            <h1 className="text-xl font-extrabold text-slate-900">{activePage.title}</h1>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Live Preview
            </button>
            <button
              type="button"
              onClick={() => saveDraft()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> Save Page
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Drag-to-Reorder Sections Card */}
          <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base text-slate-900">Sections — drag to reorder</h2>
                <p className="text-xs text-slate-500">
                  Drag rows or use arrows to reorder, edit content, or add new visual sections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCatalogType(null);
                  setAddSectionOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Section
              </button>
            </div>

            {pageSections.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-2">
                <p className="text-sm text-slate-600 font-medium">No sections assigned to this page yet.</p>
                <button
                  type="button"
                  onClick={() => setAddSectionOpen(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Choose Your First Section
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pageSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDraggedSecId(sec.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => reorderPageSection(sec.id)}
                    className="p-3.5 rounded-xl bg-slate-50 hover:bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                      <div>
                        <div className="text-sm font-bold text-slate-900">{sec.title}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2">
                          <span className="uppercase font-semibold text-indigo-600">{sec.type}</span>
                          <span>•</span>
                          <span>Design: {sec.layoutVariant}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSectionOrder(sec.id, -1)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-35"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pageSections.length - 1}
                        onClick={() => moveSectionOrder(sec.id, 1)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-35"
                        title="Move down"
                        aria-label={`Move ${sec.title} down`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            sections: (prev.sections || []).map((s) =>
                              s.id === sec.id ? { ...s, isVisible: s.isVisible === false } : s
                            ),
                          }))
                        }
                        className={`p-1.5 rounded-lg border ${
                          sec.isVisible !== false
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                        title="Toggle visibility"
                        aria-label={`Toggle visibility for ${sec.title}`}
                      >
                        {sec.isVisible !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSectionId(sec.id)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                      >
                        Edit Content
                      </button>
                      {!['header', 'hero', 'footer'].includes(sec.type) && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              sections: (prev.sections || []).filter((s) => s.id !== sec.id),
                            }))
                          }
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                          title="Remove section"
                          aria-label={`Remove ${sec.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Page Settings Card */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 h-fit">
            <h3 className="font-bold text-base text-slate-900">Page Settings</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Title</label>
              <input
                value={activePage.title || ''}
                onChange={(e) => updateActivePage({ title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Navigation Label</label>
              <input
                value={activePage.navLabel || activePage.title || ''}
                onChange={(e) => updateActivePage({ navLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Title</label>
              <input
                value={activePage.seoTitle || ''}
                onChange={(e) => updateActivePage({ seoTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Description</label>
              <textarea
                rows={2}
                value={activePage.seoDescription || ''}
                onChange={(e) => updateActivePage({ seoDescription: e.target.value })}
                className={inputCls}
              />
            </div>
            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 pt-1">
              <span>Show in navigation menu</span>
              <input
                type="checkbox"
                checked={activePage.isEnabled !== false}
                onChange={(e) => updateActivePage({ isEnabled: e.target.checked })}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>
            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Published</span>
              <input
                type="checkbox"
                checked={activePage.isPublished !== false}
                onChange={(e) => updateActivePage({ isPublished: e.target.checked })}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>
          </div>
        </div>

        {/* + ADD SECTION 2-STEP PICKER MODAL */}
        {addSectionOpen && (
          <div className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-2xl text-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-extrabold">
                    {selectedCatalogType ? `Choose Design Variant: ${selectedCatalogType.label}` : 'Add Section — Step 1: Select Section Type'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedCatalogType ? 'Pick a layout design to insert onto your page.' : 'Choose from 11 modular business & portfolio sections.'}
                  </p>
                </div>
                <button type="button" onClick={() => setAddSectionOpen(false)} className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!selectedCatalogType ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SECTION_DESIGN_CATALOG.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setSelectedCatalogType(item)}
                      className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-left space-y-1.5 transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900">{item.label}</span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                          {item.designs.length} {item.designs.length === 1 ? 'design' : 'designs'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{item.description}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setSelectedCatalogType(null)}
                    className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Section Types
                  </button>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {selectedCatalogType.designs.map((des) => (
                      <button
                        key={des.id}
                        type="button"
                        onClick={() => handleAddSectionVariant(selectedCatalogType, des)}
                        className="p-5 rounded-xl border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50/50 text-left space-y-2 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-slate-900">{des.label}</span>
                          <Check className="w-4 h-4 text-indigo-600" />
                        </div>
                        <p className="text-xs text-slate-500">{des.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* LIVE PREVIEW MODAL */}
        {previewOpen && config && (
          <div className="fixed inset-0 z-[90] bg-slate-950/90 backdrop-blur-md flex flex-col p-3 sm:p-5">
            <div className="bg-[#0B1224] border border-white/15 rounded-t-2xl px-4 py-3 flex items-center justify-between text-white">
              <span className="text-sm font-bold">Live Preview: {activePage.title}</span>
              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
                {[
                  { id: 'desktop', icon: Monitor },
                  { id: 'tablet', icon: Tablet },
                  { id: 'mobile', icon: Smartphone },
                ].map((d) => {
                  const Icon = d.icon;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-label={`${d.id} preview`}
                      onClick={() => setPreviewDevice(d.id)}
                      className={`p-1.5 rounded-lg ${previewDevice === d.id ? 'bg-indigo-600 text-white' : 'text-slate-300'}`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
              <button type="button" aria-label="Close live preview" onClick={() => setPreviewOpen(false)} className="p-2 rounded-xl bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 bg-slate-900 border-x border-b border-white/15 rounded-b-2xl overflow-hidden p-2 sm:p-4 flex justify-center items-center">
              <ResponsivePreviewFrame device={previewDevice} title={`Page Preview: ${activePage.title || 'Page'}`}>
                <TenantSiteRenderer config={config} tenantId={tenantId} isPreview={true} activePageKey={activePage.pageKey} />
              </ResponsivePreviewFrame>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------- VIEW 1: PAGES TABLE + NEW PAGE FORM ----------------
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Website Pages</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage pages, click Edit to drag-and-drop sections, or create new pages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreatePageOpen((v) => !v)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create New Page
        </button>
      </div>

      {createPageOpen && (
        <form onSubmit={handleCreatePage} className="p-6 rounded-2xl bg-white border border-indigo-200 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900">Add a New Page</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Title *</label>
              <input
                required
                value={newPage.title}
                onChange={(e) => setNewPage((p) => ({ ...p, title: e.target.value, navLabel: p.navLabel || e.target.value }))}
                placeholder="e.g. Admissions, Menu, Case Studies"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Type</label>
              <select
                value={newPage.pageType}
                onChange={(e) => setNewPage((p) => ({ ...p, pageType: e.target.value }))}
                className={inputCls}
              >
                {PAGE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Navigation Label</label>
              <input
                value={newPage.navLabel}
                onChange={(e) => setNewPage((p) => ({ ...p, navLabel: e.target.value }))}
                placeholder="Menu label"
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={newPage.isEnabled}
                onChange={(e) => setNewPage((p) => ({ ...p, isEnabled: e.target.checked }))}
                className="accent-indigo-600"
              />
              Show in navigation menu
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setCreatePageOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
                Create & Add Sections
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Mobile Card List (zero horizontal overflow) */}
      <div className="md:hidden space-y-3">
        {pages.map((pg) => {
          const secCount = allSections.filter((s) => s.pageKey === pg.pageKey).length;
          const isLive = studio?.customer?.publishStatus === 'Published' && pg.isPublished !== false;
          return (
            <div key={pg.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 truncate">{pg.title}</div>
                  <div className="text-[11px] font-mono text-slate-400">/{pg.slug || 'home'}</div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                    isLive ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {studio?.customer?.publishStatus !== 'Published'
                    ? 'Draft'
                    : pg.isPublished !== false
                    ? 'Live on Site'
                    : 'Hidden'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold">{pg.pageType || 'Standard'}</span>
                <span>{secCount} {secCount === 1 ? 'section' : 'sections'}</span>
                <span>• Nav: {pg.isEnabled !== false ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPageId(pg.id)}
                  className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Sections
                </button>
                {pg.pageKey !== 'home' && (
                  <button
                    type="button"
                    onClick={() => setDeletePageTarget(pg)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                    title="Delete Page"
                    aria-label={`Delete ${pg.title} page`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <th className="py-3.5 px-6">Page</th>
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Sections</th>
              <th className="py-3.5 px-4">In Nav</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((pg) => {
              const secCount = allSections.filter((s) => s.pageKey === pg.pageKey).length;
              return (
                <tr key={pg.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                  <td className="py-3.5 px-6">
                    <div className="font-bold text-slate-900">{pg.title}</div>
                    <div className="text-[11px] font-mono text-slate-400">/{pg.slug || 'home'}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                      {pg.pageType || 'Standard'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700">
                    {secCount} {secCount === 1 ? 'section' : 'sections'}
                  </td>
                  <td className="py-3.5 px-4">{pg.isEnabled !== false ? <span className="text-emerald-600 font-bold">✓ Yes</span> : <span className="text-slate-400">No</span>}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        studio?.customer?.publishStatus === 'Published' && pg.isPublished !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {studio?.customer?.publishStatus !== 'Published'
                        ? 'Draft (Site Not Live)'
                        : pg.isPublished !== false
                        ? 'Live on Site'
                        : 'Hidden'}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditingPageId(pg.id)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Sections
                    </button>
                    {pg.pageKey !== 'home' && (
                      <button
                        type="button"
                        onClick={() => setDeletePageTarget(pg)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                        title="Delete Page"
                        aria-label={`Delete ${pg.title} page`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deletePageTarget)}
        title="Delete Website Page?"
        message={`Delete "${deletePageTarget?.title}" and its custom sections?`}
        confirmLabel="Delete Page"
        onCancel={() => setDeletePageTarget(null)}
        onConfirm={handleDeletePage}
      />
    </div>
  );
}
