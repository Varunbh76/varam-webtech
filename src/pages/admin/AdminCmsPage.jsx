import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Edit3, X, DatabaseZap } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { DEFAULT_SITE_DATA } from '../../data/defaultSiteData';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { AVAILABLE_ICONS } from '../../components/common/IconResolver';

const TABS = [
  { id: 'hero', label: 'Hero & Stats' },
  { id: 'about', label: 'About Us' },
  { id: 'services', label: 'Services' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'packages', label: 'Packages' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'faqs', label: 'FAQs' },
  { id: 'navfooter', label: 'Nav & Footer' },
];

export function AdminCmsPage() {
  const { siteData, refreshSiteData } = useSiteData();
  const { addToast } = useToast();

  const [tab, setTab] = useState('hero');
  const [contentForm, setContentForm] = useState(() => structuredClone(siteData.content));
  const [saving, setSaving] = useState(false);

  // Entity modal states
  const [serviceModal, setServiceModal] = useState(null);
  const [portfolioModal, setPortfolioModal] = useState(null);
  const [testimonialModal, setTestimonialModal] = useState(null);
  const [faqModal, setFaqModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    setContentForm(structuredClone(siteData.content));
  }, [siteData.content]);

  const saveContentSections = async (successMsg = 'Content saved and published!') => {
    setSaving(true);
    try {
      await apiClient.updateWebsiteContent(contentForm);
      await refreshSiteData();
      addToast(successMsg, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to save content', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Service CRUD
  const handleSaveService = async (e) => {
    e.preventDefault();
    const title = (serviceModal.title || '').trim();
    const description = (serviceModal.description || '').trim();
    if (title.length < 2) {
      addToast('Service Title must be at least 2 characters.', 'error');
      return;
    }
    if (description.length < 10) {
      addToast('Service Description must be at least 10 characters.', 'error');
      return;
    }
    const autoSlug =
      (serviceModal.slug || '').trim() ||
      title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    setSaving(true);
    try {
      const payload = {
        ...serviceModal,
        title,
        slug: autoSlug,
        tagline: (serviceModal.tagline || '').trim(),
        description,
        startingPrice: (serviceModal.startingPrice || '').trim(),
        deliveryTimeline: (serviceModal.deliveryTimeline || '').trim(),
        features: Array.isArray(serviceModal.features)
          ? serviceModal.features
          : String(serviceModal.featuresText || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
      };
      delete payload.featuresText;
      await apiClient.upsertService(payload);
      await refreshSiteData();
      addToast('Service saved!', 'success');
      setServiceModal(null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Portfolio CRUD
  const handleSavePortfolio = async (e) => {
    e.preventDefault();
    const projectName = (portfolioModal.projectName || '').trim();
    const description = (portfolioModal.description || '').trim();
    const imageUrl = (portfolioModal.imageUrl || '').trim();
    if (projectName.length < 2) {
      addToast('Project Name must be at least 2 characters.', 'error');
      return;
    }
    if (description.length < 10) {
      addToast('Project Description must be at least 10 characters.', 'error');
      return;
    }
    if (imageUrl && !/^https?:\/\/.+/i.test(imageUrl)) {
      addToast('Image URL must start with http:// or https://', 'error');
      return;
    }
    const autoSlug =
      (portfolioModal.slug || '').trim() ||
      projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    setSaving(true);
    try {
      const payload = {
        ...portfolioModal,
        projectName,
        slug: autoSlug,
        description,
        imageUrl,
        technologies: Array.isArray(portfolioModal.technologies)
          ? portfolioModal.technologies
          : String(portfolioModal.techText || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
      };
      delete payload.techText;
      await apiClient.upsertPortfolio(payload);
      await refreshSiteData();
      addToast('Portfolio project saved!', 'success');
      setPortfolioModal(null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Testimonial CRUD
  const handleSaveTestimonial = async (e) => {
    e.preventDefault();
    if (!(testimonialModal.clientName || '').trim() || !(testimonialModal.quote || '').trim()) {
      addToast('Client Name and Quote are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await apiClient.upsertTestimonial({
        ...testimonialModal,
        clientName: testimonialModal.clientName.trim(),
        role: (testimonialModal.role || '').trim(),
        company: (testimonialModal.company || '').trim(),
        quote: testimonialModal.quote.trim(),
        rating: Math.min(5, Math.max(1, Number(testimonialModal.rating) || 5)),
      });
      await refreshSiteData();
      addToast('Testimonial saved!', 'success');
      setTestimonialModal(null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // FAQ CRUD
  const handleSaveFaq = async (e) => {
    e.preventDefault();
    if (!(faqModal.question || '').trim() || !(faqModal.answer || '').trim()) {
      addToast('Both FAQ Question and Answer are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await apiClient.upsertFaq({
        ...faqModal,
        question: faqModal.question.trim(),
        answer: faqModal.answer.trim(),
        category: (faqModal.category || 'General').trim(),
      });
      await refreshSiteData();
      addToast('FAQ saved!', 'success');
      setFaqModal(null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSyncStandardData = async () => {
    setSaving(true);
    try {
      await apiClient.syncDefaultBundle(DEFAULT_SITE_DATA);
      await refreshSiteData();
      addToast('Standard VarAm WebTech company data synced to database!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to sync standard data', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    setSaving(true);
    try {
      const { type, id } = deleteConfirm;
      if (type === 'service') await apiClient.deleteService(id);
      if (type === 'portfolio') await apiClient.deletePortfolio(id);
      if (type === 'testimonial') await apiClient.deleteTestimonial(id);
      if (type === 'faq') await apiClient.deleteFaq(id);
      await refreshSiteData();
      addToast('Item deleted!', 'info');
      setDeleteConfirm(null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Website Content Management (CMS)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Edit public website copy, services, portfolio demos, packages, testimonials, FAQs, and navigation without code.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSyncStandardData}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <DatabaseZap className="w-4 h-4" />
          {saving ? 'Syncing...' : 'Publish Standard Company Data'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: HERO & STATS */}
      {tab === 'hero' && (
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-slate-400 mb-1">Hero Badge</label>
              <input
                type="text"
                value={contentForm.hero?.badge || ''}
                onChange={(e) =>
                  setContentForm({ ...contentForm, hero: { ...contentForm.hero, badge: e.target.value } })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-400 mb-1">Hero Headline</label>
              <input
                type="text"
                value={contentForm.hero?.headline || ''}
                onChange={(e) =>
                  setContentForm({ ...contentForm, hero: { ...contentForm.hero, headline: e.target.value } })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-slate-400 mb-1">Hero Supporting Text</label>
              <textarea
                rows={3}
                value={contentForm.hero?.subheadline || ''}
                onChange={(e) =>
                  setContentForm({ ...contentForm, hero: { ...contentForm.hero, subheadline: e.target.value } })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Primary CTA Label</label>
              <input
                type="text"
                value={contentForm.hero?.primaryCtaLabel || ''}
                onChange={(e) =>
                  setContentForm({
                    ...contentForm,
                    hero: { ...contentForm.hero, primaryCtaLabel: e.target.value },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Secondary CTA Label</label>
              <input
                type="text"
                value={contentForm.hero?.secondaryCtaLabel || ''}
                onChange={(e) =>
                  setContentForm({
                    ...contentForm,
                    hero: { ...contentForm.hero, secondaryCtaLabel: e.target.value },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Animated Counters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(contentForm.stats || []).map((st, idx) => (
                <div key={st.id || idx} className="p-3 rounded-xl bg-[#080D1C] border border-white/10 space-y-2">
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => {
                      const next = [...contentForm.stats];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setContentForm({ ...contentForm, stats: next });
                    }}
                    placeholder="Label"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F172A] border border-white/10 text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={st.value}
                      onChange={(e) => {
                        const next = [...contentForm.stats];
                        next[idx] = { ...next[idx], value: Number(e.target.value) };
                        setContentForm({ ...contentForm, stats: next });
                      }}
                      className="w-2/3 px-2.5 py-1.5 rounded-lg bg-[#0F172A] border border-white/10 text-white"
                    />
                    <input
                      type="text"
                      value={st.suffix}
                      onChange={(e) => {
                        const next = [...contentForm.stats];
                        next[idx] = { ...next[idx], suffix: e.target.value };
                        setContentForm({ ...contentForm, stats: next });
                      }}
                      placeholder="+"
                      className="w-1/3 px-2.5 py-1.5 rounded-lg bg-[#0F172A] border border-white/10 text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveContentSections('Hero & statistics updated!')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Hero & Stats'}
          </button>
        </div>
      )}

      {/* TAB: ABOUT US */}
      {tab === 'about' && (
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Company Introduction</label>
            <textarea
              rows={3}
              value={contentForm.about?.intro || ''}
              onChange={(e) =>
                setContentForm({ ...contentForm, about: { ...contentForm.about, intro: e.target.value } })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Vision Statement</label>
              <textarea
                rows={3}
                value={contentForm.about?.vision || ''}
                onChange={(e) =>
                  setContentForm({ ...contentForm, about: { ...contentForm.about, vision: e.target.value } })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Mission Statement</label>
              <textarea
                rows={3}
                value={contentForm.about?.mission || ''}
                onChange={(e) =>
                  setContentForm({ ...contentForm, about: { ...contentForm.about, mission: e.target.value } })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Development Approach</label>
            <textarea
              rows={2}
              value={contentForm.about?.approach || ''}
              onChange={(e) =>
                setContentForm({ ...contentForm, about: { ...contentForm.about, approach: e.target.value } })
              }
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Expertise List (one per line)</label>
              <textarea
                rows={5}
                value={(contentForm.about?.expertise || []).join('\n')}
                onChange={(e) =>
                  setContentForm({
                    ...contentForm,
                    about: {
                      ...contentForm.about,
                      expertise: e.target.value.split('\n').filter((x) => x.trim() !== ''),
                    },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Why Businesses Trust Us (one per line)</label>
              <textarea
                rows={5}
                value={(contentForm.about?.trustReasons || []).join('\n')}
                onChange={(e) =>
                  setContentForm({
                    ...contentForm,
                    about: {
                      ...contentForm.about,
                      trustReasons: e.target.value.split('\n').filter((x) => x.trim() !== ''),
                    },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Core Values</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(contentForm.about?.values || []).map((val, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#080D1C] border border-white/10 space-y-2">
                  <input
                    type="text"
                    value={val.title}
                    onChange={(e) => {
                      const next = [...(contentForm.about?.values || [])];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setContentForm({ ...contentForm, about: { ...contentForm.about, values: next } });
                    }}
                    placeholder="Value Title"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F172A] border border-white/10 text-white font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={val.description}
                    onChange={(e) => {
                      const next = [...(contentForm.about?.values || [])];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setContentForm({ ...contentForm, about: { ...contentForm.about, values: next } });
                    }}
                    placeholder="Value Description"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F172A] border border-white/10 text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveContentSections('About Us content updated!')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save About Us'}
          </button>
        </div>
      )}

      {/* TAB: SERVICES CRUD */}
      {tab === 'services' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setServiceModal({
                  title: '',
                  slug: '',
                  tagline: '',
                  description: '',
                  icon: 'Code2',
                  startingPrice: '',
                  deliveryTimeline: '',
                  featuresText: '',
                  isActive: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              Add Service
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(siteData.services || []).map((srv) => (
              <div key={srv.id} className="p-5 rounded-2xl bg-[#0F172A] border border-white/10 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-white">{srv.title}</h3>
                    <p className="text-xs text-cyan-300 font-mono mt-0.5">{srv.startingPrice}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setServiceModal({
                          ...srv,
                          featuresText: (srv.features || []).join('\n'),
                        })
                      }
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-blue-300"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm({ type: 'service', id: srv.id, name: srv.title })}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-400">{srv.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PORTFOLIO CRUD */}
      {tab === 'portfolio' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setPortfolioModal({
                  projectName: '',
                  slug: '',
                  category: 'E-commerce',
                  description: '',
                  imageUrl: '',
                  techText: 'React, Tailwind CSS, Framer Motion',
                  demoType: 'generic',
                  isSampleConcept: true,
                  featured: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              Add Portfolio Project
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(siteData.portfolio || []).map((proj) => (
              <div key={proj.id} className="p-5 rounded-2xl bg-[#0F172A] border border-white/10 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-cyan-300">{proj.category}</span>
                    <h3 className="font-display font-bold text-white">{proj.projectName}</h3>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setPortfolioModal({
                          ...proj,
                          techText: (proj.technologies || []).join(', '),
                        })
                      }
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-blue-300"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({ type: 'portfolio', id: proj.id, name: proj.projectName })
                      }
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">{proj.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PACKAGES */}
      {tab === 'packages' && (
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(contentForm.packages || []).map((pkg, idx) => (
              <div key={pkg.id} className="p-4 rounded-xl bg-[#080D1C] border border-white/10 space-y-2.5">
                <input
                  type="text"
                  value={pkg.name}
                  onChange={(e) => {
                    const next = [...contentForm.packages];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setContentForm({ ...contentForm, packages: next });
                  }}
                  placeholder="Package Name"
                  className="w-full px-3 py-2 rounded-lg bg-[#0F172A] border border-white/10 text-white font-semibold"
                />
                <input
                  type="text"
                  value={pkg.price}
                  onChange={(e) => {
                    const next = [...contentForm.packages];
                    next[idx] = { ...next[idx], price: e.target.value };
                    setContentForm({ ...contentForm, packages: next });
                  }}
                  placeholder="Price"
                  className="w-full px-3 py-2 rounded-lg bg-[#0F172A] border border-white/10 text-cyan-300 font-mono"
                />
                <textarea
                  rows={2}
                  value={pkg.description}
                  onChange={(e) => {
                    const next = [...contentForm.packages];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setContentForm({ ...contentForm, packages: next });
                  }}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F172A] border border-white/10 text-white"
                />
                <textarea
                  rows={4}
                  value={(pkg.features || []).join('\n')}
                  onChange={(e) => {
                    const next = [...contentForm.packages];
                    next[idx] = {
                      ...next[idx],
                      features: e.target.value.split('\n').filter((x) => x.trim() !== ''),
                    };
                    setContentForm({ ...contentForm, packages: next });
                  }}
                  placeholder="One feature per line"
                  className="w-full px-3 py-2 rounded-lg bg-[#0F172A] border border-white/10 text-white"
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveContentSections('Pricing packages updated!')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            Save Packages
          </button>
        </div>
      )}

      {/* TAB: TESTIMONIALS CRUD */}
      {tab === 'testimonials' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setTestimonialModal({
                  clientName: '',
                  role: '',
                  company: '',
                  quote: '',
                  rating: 5,
                  projectType: '',
                  isActive: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              Add Testimonial
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(siteData.testimonials || []).map((t) => (
              <div key={t.id} className="p-5 rounded-2xl bg-[#0F172A] border border-white/10 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{t.clientName}</h3>
                    <p className="text-xs text-slate-400">{t.role} · {t.company}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTestimonialModal({ ...t })}
                      className="p-1.5 rounded-lg bg-white/5 text-blue-300"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirm({ type: 'testimonial', id: t.id, name: t.clientName })}
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-300">“{t.quote}”</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: FAQS CRUD */}
      {tab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setFaqModal({ question: '', answer: '', category: 'General', isActive: true })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
              Add FAQ
            </button>
          </div>
          <div className="space-y-3">
            {(siteData.faqs || []).map((f) => (
              <div key={f.id} className="p-5 rounded-2xl bg-[#0F172A] border border-white/10 flex justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-white text-sm">{f.question}</h3>
                  <p className="text-xs text-slate-400 mt-1">{f.answer}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setFaqModal({ ...f })}
                    className="p-1.5 rounded-lg bg-white/5 text-blue-300 h-fit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm({ type: 'faq', id: f.id, name: f.question })}
                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 h-fit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: NAV & FOOTER */}
      {tab === 'navfooter' && (
        <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-5 text-xs">
          <div>
            <h3 className="font-display text-sm font-bold text-white mb-3">Navigation Menu Labels</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(contentForm.navigation || []).map((navItem, idx) => (
                <div key={navItem.path} className="p-3 rounded-xl bg-[#080D1C] border border-white/10 space-y-1.5">
                  <span className="text-[11px] font-mono text-cyan-300">{navItem.path}</span>
                  <input
                    type="text"
                    value={navItem.label}
                    onChange={(e) => {
                      const next = [...contentForm.navigation];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setContentForm({ ...contentForm, navigation: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F172A] border border-white/10 text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            <h3 className="font-display text-sm font-bold text-white">Footer & Final CTA Content</h3>
            <input
              type="text"
              value={contentForm.footer?.ctaTitle || ''}
              onChange={(e) =>
                setContentForm({ ...contentForm, footer: { ...contentForm.footer, ctaTitle: e.target.value } })
              }
              placeholder="Final CTA Title"
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <textarea
              rows={2}
              value={contentForm.footer?.ctaSubtitle || ''}
              onChange={(e) =>
                setContentForm({ ...contentForm, footer: { ...contentForm.footer, ctaSubtitle: e.target.value } })
              }
              placeholder="Final CTA Subtitle"
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <textarea
              rows={2}
              value={contentForm.footer?.aboutSummary || ''}
              onChange={(e) =>
                setContentForm({ ...contentForm, footer: { ...contentForm.footer, aboutSummary: e.target.value } })
              }
              placeholder="Footer About Summary"
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <input
              type="text"
              value={contentForm.footer?.copyrightText || ''}
              onChange={(e) =>
                setContentForm({ ...contentForm, footer: { ...contentForm.footer, copyrightText: e.target.value } })
              }
              placeholder="Copyright Text"
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveContentSections('Navigation & Footer updated!')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
          >
            <Save className="w-4 h-4" />
            Save Navigation & Footer
          </button>
        </div>
      )}

      {/* MODAL: SERVICE */}
      {serviceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            noValidate
            onSubmit={handleSaveService}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F172A] border border-white/15 p-6 space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white">
                {serviceModal.id ? 'Edit Service' : 'Add New Service'}
              </h3>
              <button type="button" onClick={() => setServiceModal(null)}><X className="w-5 h-5" /></button>
            </div>
            <input
              required
              placeholder="Service Title"
              value={serviceModal.title}
              onChange={(e) => setServiceModal({ ...serviceModal, title: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <input
              placeholder="URL Slug (e.g. ecommerce)"
              value={serviceModal.slug}
              onChange={(e) => setServiceModal({ ...serviceModal, slug: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white font-mono"
            />
            <input
              placeholder="Tagline"
              value={serviceModal.tagline}
              onChange={(e) => setServiceModal({ ...serviceModal, tagline: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Description"
              value={serviceModal.description}
              onChange={(e) => setServiceModal({ ...serviceModal, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={serviceModal.icon}
                onChange={(e) => setServiceModal({ ...serviceModal, icon: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              >
                {AVAILABLE_ICONS.map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
              <input
                placeholder="Price (From $599)"
                value={serviceModal.startingPrice}
                onChange={(e) => setServiceModal({ ...serviceModal, startingPrice: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
              <input
                placeholder="Timeline (2 Weeks)"
                value={serviceModal.deliveryTimeline}
                onChange={(e) => setServiceModal({ ...serviceModal, deliveryTimeline: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
            <textarea
              rows={4}
              placeholder="Features (one per line)"
              value={serviceModal.featuresText ?? (serviceModal.features || []).join('\n')}
              onChange={(e) => setServiceModal({ ...serviceModal, featuresText: e.target.value, features: null })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setServiceModal(null)} className="px-4 py-2 rounded-xl border border-white/15">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold">Save Service</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: PORTFOLIO */}
      {portfolioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            noValidate
            onSubmit={handleSavePortfolio}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0F172A] border border-white/15 p-6 space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white">
                {portfolioModal.id ? 'Edit Portfolio Project' : 'Add Portfolio Project'}
              </h3>
              <button type="button" onClick={() => setPortfolioModal(null)}><X className="w-5 h-5" /></button>
            </div>
            <input
              required
              placeholder="Project Name"
              value={portfolioModal.projectName}
              onChange={(e) => setPortfolioModal({ ...portfolioModal, projectName: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={portfolioModal.category}
                onChange={(e) => setPortfolioModal({ ...portfolioModal, category: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              >
                {['E-commerce', 'Gym & Fitness', 'Corporate Business', 'Restaurant', 'Education', 'Personal Portfolio'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={portfolioModal.demoType || 'generic'}
                onChange={(e) => setPortfolioModal({ ...portfolioModal, demoType: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              >
                <option value="ecommerce">Interactive E-Commerce Demo</option>
                <option value="gym">Interactive Gym Demo</option>
                <option value="corporate">Interactive Corporate Demo</option>
                <option value="restaurant">Interactive Restaurant Demo</option>
                <option value="education">Interactive Education Demo</option>
                <option value="portfolio">Interactive Portfolio Demo</option>
                <option value="generic">Custom Description / Image</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              placeholder="Project Description"
              value={portfolioModal.description}
              onChange={(e) => setPortfolioModal({ ...portfolioModal, description: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <input
              type="text"
              placeholder="Preview Screenshot Image URL (optional, https://...)"
              value={portfolioModal.imageUrl || ''}
              onChange={(e) => setPortfolioModal({ ...portfolioModal, imageUrl: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <input
              placeholder="Technologies Used (comma-separated)"
              value={portfolioModal.techText ?? (portfolioModal.technologies || []).join(', ')}
              onChange={(e) => setPortfolioModal({ ...portfolioModal, techText: e.target.value, technologies: null })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-slate-200">
                <input
                  type="checkbox"
                  checked={portfolioModal.isSampleConcept !== false}
                  onChange={(e) => setPortfolioModal({ ...portfolioModal, isSampleConcept: e.target.checked })}
                />
                Mark as Sample Concept
              </label>
              <label className="flex items-center gap-2 text-slate-200">
                <input
                  type="checkbox"
                  checked={Boolean(portfolioModal.featured)}
                  onChange={(e) => setPortfolioModal({ ...portfolioModal, featured: e.target.checked })}
                />
                Feature on Home Page
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPortfolioModal(null)} className="px-4 py-2 rounded-xl border border-white/15">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold">Save Project</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: TESTIMONIAL */}
      {testimonialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            noValidate
            onSubmit={handleSaveTestimonial}
            className="w-full max-w-md rounded-2xl bg-[#0F172A] border border-white/15 p-6 space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white">Testimonial</h3>
              <button type="button" onClick={() => setTestimonialModal(null)}><X className="w-5 h-5" /></button>
            </div>
            <input
              required
              placeholder="Client Name"
              value={testimonialModal.clientName}
              onChange={(e) => setTestimonialModal({ ...testimonialModal, clientName: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <input
              required
              placeholder="Role (e.g. Founder)"
              value={testimonialModal.role}
              onChange={(e) => setTestimonialModal({ ...testimonialModal, role: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <input
              required
              placeholder="Company / Label"
              value={testimonialModal.company}
              onChange={(e) => setTestimonialModal({ ...testimonialModal, company: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Quote"
              value={testimonialModal.quote}
              onChange={(e) => setTestimonialModal({ ...testimonialModal, quote: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <div className="flex items-center gap-3">
              <label className="text-slate-400">Rating:</label>
              <select
                value={testimonialModal.rating || 5}
                onChange={(e) => setTestimonialModal({ ...testimonialModal, rating: Number(e.target.value) })}
                className="px-3 py-2 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTestimonialModal(null)} className="px-4 py-2 rounded-xl border border-white/15">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: FAQ */}
      {faqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            noValidate
            onSubmit={handleSaveFaq}
            className="w-full max-w-md rounded-2xl bg-[#0F172A] border border-white/15 p-6 space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white">FAQ Entry</h3>
              <button type="button" onClick={() => setFaqModal(null)}><X className="w-5 h-5" /></button>
            </div>
            <input
              required
              placeholder="Question"
              value={faqModal.question}
              onChange={(e) => setFaqModal({ ...faqModal, question: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <textarea
              required
              rows={4}
              placeholder="Answer"
              value={faqModal.answer}
              onChange={(e) => setFaqModal({ ...faqModal, answer: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <input
              placeholder="Category"
              value={faqModal.category}
              onChange={(e) => setFaqModal({ ...faqModal, category: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setFaqModal(null)} className="px-4 py-2 rounded-xl border border-white/15">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold">Save FAQ</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteConfirm)}
        title="Confirm Deletion"
        message={`Delete "${deleteConfirm?.name}"? This change will reflect on the public website immediately.`}
        loading={saving}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
