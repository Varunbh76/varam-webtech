import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Eye,
  Wand2,
  Sparkles,
  Lock,
  CheckCircle2,
  ArrowRight,
  Type,
} from 'lucide-react';
import {
  DEFAULT_TEMPLATES,
  DEFAULT_PACKAGES,
  TEMPLATE_CATEGORIES,
  FONT_PAIRS,
} from '../../data/builderTemplates';
import { apiClient } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { TemplatePreviewModal } from '../../components/builder/TemplatePreviewModal';
import { SeoHead } from '../../components/common/SeoHead';

export function TemplateGalleryPage({ mode = 'public', onSelectForClient = null }) {
  const navigate = useNavigate();
  const { authenticated, role, packageInfo } = useAuth();
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [previewTpl, setPreviewTpl] = useState(null);

  const isClientMode = mode === 'client';

  useEffect(() => {
    let mounted = true;
    apiClient
      .getTemplateGallery()
      .then((res) => {
        if (!mounted || !res?.data) return;
        if (Array.isArray(res.data.templates) && res.data.templates.length) {
          setTemplates(res.data.templates);
        }
        if (Array.isArray(res.data.packages) && res.data.packages.length) {
          setPackages(res.data.packages);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (tpl.isActive === false) return false;
      const catMatch = activeCategory === 'All' || tpl.category === activeCategory;
      const textMatch =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        tpl.designStyle.toLowerCase().includes(q) ||
        tpl.shortDescription.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [templates, search, activeCategory]);

  const isTemplateLocked = (tpl) => {
    if (!isClientMode || role === 'super_admin' || !packageInfo) return false;
    const allowed = packageInfo.allowedCategories || [];
    return allowed.length > 0 && !allowed.includes(tpl.category);
  };

  const handleUseTemplate = (tpl) => {
    setPreviewTpl(null);
    if (onSelectForClient) {
      onSelectForClient(tpl);
      return;
    }
    if (authenticated && (role === 'client_owner' || role === 'super_admin')) {
      navigate(`/client/pages?applyTemplateId=${encodeURIComponent(tpl.id)}`);
      return;
    }
    navigate(`/client/register?templateId=${encodeURIComponent(tpl.id)}`);
  };

  return (
    <div className={isClientMode ? 'space-y-6' : 'min-h-screen bg-[#080D1C] text-white pt-28 pb-20 px-4 sm:px-6'}>
      {!isClientMode && (
        <SeoHead
          title="Choose a Website Template — VarAm WebTech Builder"
          description="Pick a ready-made design across 12 business & portfolio categories — customise anything afterwards."
          path="/templates"
        />
      )}

      <div className={isClientMode ? 'space-y-5' : 'max-w-7xl mx-auto space-y-8'}>
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            {!isClientMode && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-600/15 text-cyan-300 border border-blue-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                VarAm Multi-Client Website Builder
              </span>
            )}
            <h1 className={`font-display text-2xl sm:text-3xl font-extrabold tracking-tight ${isClientMode ? 'text-slate-900' : 'text-white'}`}>
              Choose a Template
            </h1>
            <p className={`text-sm ${isClientMode ? 'text-slate-600' : 'text-slate-300'}`}>
              Pick a ready-made design — a complete, multi-page website appears instantly. Customise anything afterwards.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates or categories..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none focus:border-indigo-500 ${
                isClientMode
                  ? 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
                  : 'bg-[#0F172A] border-white/15 text-white placeholder-slate-400'
              }`}
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {['All', ...TEMPLATE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white border-transparent shadow-sm'
                  : isClientMode
                  ? 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                  : 'bg-white/[0.03] text-slate-300 border-white/10 hover:border-white/25 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Templates Grid with Mini Browser Mockup Window */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => {
            const p = tpl.palette || {};
            const locked = isTemplateLocked(tpl);
            const fontLabel = FONT_PAIRS.find((f) => f.id === tpl.fontPairId)?.label || 'Modern Sans';

            return (
              <div
                key={tpl.id}
                className={`rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-xl ${
                  isClientMode
                    ? 'bg-white border-slate-200 text-slate-900'
                    : 'bg-[#0B1224] border-white/10 text-white'
                }`}
              >
                {/* Gradient Outer Frame + Browser Window Mockup */}
                <div
                  style={{
                    background: `linear-gradient(135deg, ${p.primary || '#2563EB'}35, ${p.secondary || '#7C3AED'}35)`,
                  }}
                  className="p-4 border-b border-slate-200/20"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(tpl)}
                    title={`Preview ${tpl.name} full screen`}
                    className="w-full text-left rounded-xl overflow-hidden shadow-lg border border-black/15 group transition transform group-hover:scale-[1.01]"
                    style={{ backgroundColor: p.bg || '#080D1C', color: p.text || '#FFFFFF' }}
                  >
                    {/* Browser Window Chrome Dots */}
                    <div className="px-3 py-1.5 bg-slate-900/80 flex items-center justify-between border-b border-white/10">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-400" />
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      </div>
                      <span className="text-[9px] font-mono text-slate-300 truncate max-w-[140px]">
                        /client/{tpl.slug}
                      </span>
                      <span className="text-[9px] text-cyan-300 opacity-0 group-hover:opacity-100 transition font-semibold">
                        Expand ↗
                      </span>
                    </div>

                    {/* Mini Live UI Canvas */}
                    <div className="p-3.5 space-y-2.5 h-36 relative overflow-hidden">
                      <div className="flex items-center justify-between text-[9px] opacity-85 border-b border-current/10 pb-1.5">
                        <span className="font-bold truncate">{tpl.name}</span>
                        <div className="flex gap-2 opacity-75">
                          <span>Home</span>
                          <span>Services</span>
                          <span>Contact</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-2 items-center pt-1">
                        <div className="col-span-8 space-y-1">
                          <div className="text-[8px] font-bold uppercase tracking-wider" style={{ color: p.accent }}>
                            {tpl.category}
                          </div>
                          <div className="text-xs font-extrabold leading-tight line-clamp-2">
                            {tpl.seedData?.heroHeadline || tpl.name}
                          </div>
                          <div className="pt-1">
                            <span
                              style={{ background: `linear-gradient(135deg, ${p.primary}, ${p.secondary})` }}
                              className="inline-block px-2 py-0.5 rounded text-[8px] font-bold text-white"
                            >
                              {tpl.seedData?.ctaPrimary || 'Get Started'}
                            </span>
                          </div>
                        </div>
                        <div className="col-span-4">
                          <div
                            style={{ backgroundColor: p.surface || '#0F172A' }}
                            className="h-16 rounded-lg border border-current/10 p-1.5 flex flex-col justify-between"
                          >
                            <div className="h-2 w-8 rounded bg-current/20" />
                            <div className="h-2 w-full rounded bg-current/15" />
                            <div className="h-3 w-full rounded" style={{ backgroundColor: `${p.primary}45` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Metadata, Swatches & Action Buttons */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-base truncate">{tpl.name}</h3>
                      <div className="flex items-center gap-1 shrink-0" title="Template colour palette">
                        {[p.primary, p.secondary, p.accent].map((clr, idx) => (
                          <span
                            key={idx}
                            style={{ backgroundColor: clr }}
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className={`font-semibold ${isClientMode ? 'text-indigo-600' : 'text-cyan-300'}`}>
                        {tpl.category}
                      </span>
                      <span className="opacity-40">·</span>
                      <span className={isClientMode ? 'text-slate-500' : 'text-slate-400'}>{tpl.designStyle}</span>
                    </div>

                    <p className={`text-xs leading-relaxed ${isClientMode ? 'text-slate-600' : 'text-slate-300'}`}>
                      {tpl.shortDescription}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                          isClientMode
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-white/5 text-slate-300 border border-white/10'
                        }`}
                      >
                        <Type className="w-3 h-3" /> {fontLabel}
                      </span>
                      {locked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-600 border border-amber-500/30">
                          <Lock className="w-3 h-3" /> Upgrade Plan
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={`grid grid-cols-2 gap-2.5 pt-3 border-t ${isClientMode ? 'border-slate-100' : 'border-white/10'}`}>
                    <button
                      type="button"
                      onClick={() => setPreviewTpl(tpl)}
                      className={`py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition ${
                        isClientMode
                          ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                          : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" /> Live Preview
                    </button>
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => handleUseTemplate(tpl)}
                      className="py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition disabled:opacity-40"
                    >
                      <Wand2 className="w-3.5 h-3.5" /> Use This Template
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Public Packages */}
        {!isClientMode && packages.length > 0 && (
          <div className="pt-10 border-t border-white/10 space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Simple Lifetime Packages — Build Your Website Today
              </h2>
              <p className="text-sm text-slate-300">
                Pick a plan, select any matching template, customise pages & sections visually, and publish to your dedicated link.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="p-6 rounded-2xl bg-[#0B1224] border border-white/10 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="text-xs font-semibold text-cyan-300">{pkg.targetType}</div>
                    <h3 className="text-xl font-bold mt-1">{pkg.name}</h3>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold">₹{Number(pkg.price || 0).toLocaleString()}</span>
                      <span className="text-xs text-slate-400">/ {pkg.billingLabel}</span>
                    </div>
                    <ul className="mt-4 space-y-2">
                      {(pkg.features || []).map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/client/register`)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
                  >
                    Create Website With {pkg.name} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <TemplatePreviewModal
        template={previewTpl}
        allTemplates={filtered}
        onSelectTemplate={(t) => setPreviewTpl(t)}
        onClose={() => setPreviewTpl(null)}
        onCustomise={handleUseTemplate}
        isLockedFn={isTemplateLocked}
      />
    </div>
  );
}
