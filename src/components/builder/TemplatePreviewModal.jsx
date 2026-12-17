import React, { useState, useMemo, useEffect } from 'react';
import { Monitor, Tablet, Smartphone, X, Wand2, Lock, Sparkles } from 'lucide-react';
import { createInitialSiteConfig } from '../../data/builderTemplates';
import { TenantSiteRenderer } from './TenantSiteRenderer';
import { ResponsivePreviewFrame } from './ResponsivePreviewFrame';

export function TemplatePreviewModal({
  template,
  allTemplates = [],
  onSelectTemplate = null,
  onClose,
  onCustomise,
  isLockedFn = null,
}) {
  const [device, setDevice] = useState('desktop');

  useEffect(() => {
    if (!template) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [template, onClose]);

  const previewConfig = useMemo(() => {
    if (!template) return null;
    return createInitialSiteConfig(template, {
      businessName: template.name,
      category: template.category,
    });
  }, [template]);

  if (!template || !previewConfig) return null;

  const isLocked = isLockedFn ? isLockedFn(template) : false;

  const widthClass =
    device === 'mobile'
      ? 'w-[390px] max-w-full'
      : device === 'tablet'
      ? 'w-[768px] max-w-full'
      : 'w-full';

  // Quick template switcher list (nearby / matching or top 5)
  const switcherList = allTemplates.length > 0 ? allTemplates.slice(0, 6) : [template];

  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/90 backdrop-blur-md flex flex-col p-2 sm:p-4">
      {/* Top Toolbar */}
      <div className="bg-[#0B1224] border border-white/15 rounded-t-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
            {template.category}
          </span>
          <div className="min-w-0">
            <h3 className="font-bold text-sm truncate">{template.name}</h3>
            <p className="text-[11px] text-slate-400 truncate">{template.designStyle}</p>
          </div>
        </div>

        {/* Center Switchers: Template Switch Pills + Responsive Viewport */}
        <div className="flex flex-wrap items-center gap-2">
          {onSelectTemplate && switcherList.length > 1 && (
            <div className="hidden xl:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
              {switcherList.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTemplate(t)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    t.id === template.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {t.name.split(' ')[0]}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ].map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDevice(d.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                    device === d.id ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{d.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onCustomise && (
            <button
              type="button"
              disabled={isLocked}
              onClick={() => onCustomise(template)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
            >
              {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Wand2 className="w-3.5 h-3.5" />}
              {isLocked ? 'Upgrade Package' : 'Use This Template'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200"
            aria-label="Close template preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Canvas */}
      <div className="flex-1 bg-[#050814] border-x border-white/15 overflow-hidden p-2 sm:p-4 flex justify-center items-center">
        <ResponsivePreviewFrame device={device} title={`Template Preview: ${template.name}`}>
          <TenantSiteRenderer config={previewConfig} isPreview={true} />
        </ResponsivePreviewFrame>
      </div>

      {/* Bottom Info Bar */}
      <div className="bg-[#0B1224] border border-white/15 rounded-b-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span>{template.shortDescription}</span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
          <Sparkles className="w-3.5 h-3.5" />
          Template preview — nothing is saved until you click Use This Template
        </span>
      </div>
    </div>
  );
}
