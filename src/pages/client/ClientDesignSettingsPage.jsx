import React, { useState } from 'react';
import {
  Save,
  Rocket,
  Upload,
  Palette,
  Type,
  Layout,
  Search,
  RotateCcw,
  Download,
  Code2,
} from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import {
  BRAND_COLOR_PRESETS,
  FONT_PAIRS,
  HEADER_STYLES,
  FOOTER_STYLES,
  slugifyText,
} from '../../data/builderTemplates';
import { optimizeImageFile } from '../../utils/imageOptimizer';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';
import { downloadTextFile, generateTenantSitemapXml } from '../../utils/tenantSeoHelpers';

export function ClientDesignSettingsPage() {
  const { tenantId, studio, config, setConfig, saving, publishing, saveDraft, publishSite, restoreRevision } =
    useClientTenant();
  const toast = useToast();
  const [releaseNote, setReleaseNote] = useState('');

  if (!config) return null;

  const info = config.businessInfo || {};
  const theme = config.theme || {};
  const palette = theme.palette || BRAND_COLOR_PRESETS[0];
  const seo = config.seo || {};
  const history = studio?.publishingHistory || [];
  const slug = info.slug || studio?.customer?.slug || 'my-site';
  const siteOrigin =
    import.meta.env.VITE_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://varamwebtech.pages.dev');

  const updateInfo = (patch) =>
    setConfig((p) => ({ ...p, businessInfo: { ...(p.businessInfo || {}), ...patch } }));

  const updateTheme = (patch) =>
    setConfig((p) => ({ ...p, theme: { ...(p.theme || {}), ...patch } }));

  const updatePalette = (patch) =>
    setConfig((p) => ({
      ...p,
      theme: { ...(p.theme || {}), palette: { ...(p.theme?.palette || {}), ...patch } },
    }));

  const updateSeo = (patch) =>
    setConfig((p) => ({ ...p, seo: { ...(p.seo || {}), ...patch } }));

  const handleUpload = async (e, key) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const opt = await optimizeImageFile(file, { maxWidth: 400, maxHeight: 400 });
      await apiClient.addTenantMedia(tenantId, {
        name: file.name,
        mimeType: opt.mimeType,
        urlOrData: opt.dataUrl,
        sizeBytes: opt.sizeBytes,
      });
      if (key === 'logo') updateInfo({ logoUrl: opt.dataUrl });
      else if (key === 'favicon') updateInfo({ faviconUrl: opt.dataUrl });
      else if (key === 'ownerPhoto') updateInfo({ ownerPhotoUrl: opt.dataUrl });
      toast.success(`Uploaded & optimized ${key}.`);
    } catch (err) {
      toast.error(err.message || 'Upload failed.');
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white';
  const labelCls = 'block text-xs font-semibold text-slate-700 mb-1';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Design & Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure your brand identity, colour palette, typography, header/footer layout, SEO, and live publishing.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveDraft()}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
          <button
            type="button"
            disabled={publishing}
            onClick={() => publishSite(releaseNote || 'Updated design & settings')}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Rocket className="w-4 h-4" /> {publishing ? 'Publishing...' : 'Publish Changes'}
          </button>
        </div>
      </div>

      {/* 1. General Business Info & Branding */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
        <h2 className="font-bold text-base text-slate-900">General, Business Details & Logo</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Business / Brand Name *</label>
            <input value={info.businessName || ''} onChange={(e) => updateInfo({ businessName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Dedicated URL Slug (/client/...)</label>
            <input value={info.slug || ''} onChange={(e) => updateInfo({ slug: slugifyText(e.target.value) })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Tagline</label>
            <input value={info.tagline || ''} onChange={(e) => updateInfo({ tagline: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Owner / Contact Person</label>
            <input value={info.ownerName || ''} onChange={(e) => updateInfo({ ownerName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Email Address *</label>
            <input value={info.email || ''} onChange={(e) => updateInfo({ email: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Phone Number</label>
            <input value={info.phone || ''} onChange={(e) => updateInfo({ phone: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Number</label>
            <input value={info.whatsappNumber || ''} onChange={(e) => updateInfo({ whatsappNumber: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Working Hours</label>
            <input value={info.workingHours || ''} onChange={(e) => updateInfo({ workingHours: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Enquiry / WhatsApp Widget</label>
            <select
              value={theme.enquiryWidget || 'floating'}
              onChange={(e) => updateTheme({ enquiryWidget: e.target.value })}
              className={inputCls}
            >
              <option value="floating">Floating WhatsApp + Contact Form</option>
              <option value="inline">Inline Contact Form Only</option>
              <option value="off">Hide Floating Button</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Business Address</label>
            <input value={info.address || ''} onChange={(e) => updateInfo({ address: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Showcase Video URL (YouTube)</label>
            <input value={info.videoUrl || ''} onChange={(e) => updateInfo({ videoUrl: e.target.value })} placeholder="https://youtube.com/watch?v=..." className={inputCls} />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
          {[
            { key: 'logo', label: 'Company Logo', url: info.logoUrl },
            { key: 'favicon', label: 'Custom Favicon', url: info.faviconUrl },
            { key: 'ownerPhoto', label: 'Owner Portrait', url: info.ownerPhotoUrl },
          ].map((up) => (
            <div key={up.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {up.url && <img src={up.url} alt={up.label} className="w-10 h-10 rounded-lg object-contain bg-white border border-slate-200 p-0.5" />}
                <div className="text-xs font-bold text-slate-800 truncate">{up.label}</div>
              </div>
              <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1 shrink-0">
                <Upload className="w-3 h-3" /> Upload
                <input type="file" accept="image/*" onChange={(e) => handleUpload(e, up.key)} className="hidden" />
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Brand Colors */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Palette className="w-4 h-4 text-indigo-600" /> Brand Colors
          </h2>
          <select
            value={palette.mode || 'dark'}
            onChange={(e) => updatePalette({ mode: e.target.value })}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
          >
            <option value="light">Light Website Background</option>
            <option value="dark">Dark Website Background</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BRAND_COLOR_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => updatePalette(p)}
              className={`p-3 rounded-xl border text-left space-y-2 transition ${
                palette.primary === p.primary && palette.bg === p.bg
                  ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex gap-1.5">
                <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: p.primary }} />
                <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: p.secondary }} />
                <span className="w-5 h-5 rounded-full border border-black/10" style={{ backgroundColor: p.accent }} />
              </div>
              <div className="text-xs font-bold text-slate-900 truncate">{p.name}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-100">
          {[
            { key: 'primary', label: 'Primary' },
            { key: 'secondary', label: 'Secondary' },
            { key: 'accent', label: 'Accent' },
            { key: 'bg', label: 'Background' },
            { key: 'surface', label: 'Surface' },
            { key: 'text', label: 'Text Color' },
          ].map((c) => (
            <div key={c.key}>
              <label className={labelCls}>{c.label}</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={palette[c.key] || '#2563EB'}
                  onChange={(e) => updatePalette({ [c.key]: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer border border-slate-200"
                />
                <input
                  value={palette[c.key] || ''}
                  onChange={(e) => updatePalette({ [c.key]: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Typography & Header/Footer Layouts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Type className="w-4 h-4 text-indigo-600" /> Typography Pairing
          </h2>
          <div className="space-y-2.5">
            {FONT_PAIRS.map((f) => (
              <label
                key={f.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                  theme.fontPairId === f.id ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">{f.heading}</div>
                  <div className="text-[11px] text-slate-500">Body: {f.body} · {f.label}</div>
                </div>
                <input
                  type="radio"
                  name="fontPair"
                  checked={theme.fontPairId === f.id}
                  onChange={() => updateTheme({ fontPairId: f.id })}
                  className="accent-indigo-600"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <Layout className="w-4 h-4 text-indigo-600" /> Header & Footer Layout
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {HEADER_STYLES.map((hs) => (
              <label
                key={hs.id}
                className={`p-3 rounded-xl border cursor-pointer text-xs ${
                  (theme.headerStyle || 'classic') === hs.id ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>{hs.label}</span>
                  <input
                    type="radio"
                    name="headerStyle"
                    checked={(theme.headerStyle || 'classic') === hs.id}
                    onChange={() => updateTheme({ headerStyle: hs.id })}
                    className="accent-indigo-600"
                  />
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{hs.desc}</div>
              </label>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
            {FOOTER_STYLES.map((fs) => (
              <label
                key={fs.id}
                className={`p-3 rounded-xl border cursor-pointer text-xs ${
                  (theme.footerStyle || 'columns') === fs.id ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>{fs.label}</span>
                  <input
                    type="radio"
                    name="footerStyle"
                    checked={(theme.footerStyle || 'columns') === fs.id}
                    onChange={() => updateTheme({ footerStyle: fs.id })}
                    className="accent-indigo-600"
                  />
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{fs.desc}</div>
              </label>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <label className={labelCls}>Footer Copyright / About Line</label>
            <input value={info.footerText || ''} onChange={(e) => updateInfo({ footerText: e.target.value })} className={inputCls} />
            <div className="grid grid-cols-2 gap-2 pt-1">
              {['instagram', 'facebook', 'linkedin', 'youtube'].map((soc) => (
                <input
                  key={soc}
                  placeholder={`${soc.toUpperCase()} URL`}
                  value={info.socialLinks?.[soc] || ''}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      businessInfo: {
                        ...(p.businessInfo || {}),
                        socialLinks: { ...(p.businessInfo?.socialLinks || {}), [soc]: e.target.value },
                      },
                    }))
                  }
                  className={inputCls}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. SEO, Custom CSS & Revision History */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Search className="w-4 h-4 text-indigo-600" /> SEO & Analytics
            </h2>
            <button
              type="button"
              onClick={() => {
                downloadTextFile(`${slug}-sitemap.xml`, generateTenantSitemapXml(config, siteOrigin), 'application/xml');
                toast.success('Sitemap XML downloaded.');
              }}
              className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Sitemap XML
            </button>
          </div>
          <div>
            <label className={labelCls}>Meta Title</label>
            <input value={seo.metaTitle || ''} onChange={(e) => updateSeo({ metaTitle: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Meta Description</label>
            <textarea rows={2} value={seo.metaDescription || ''} onChange={(e) => updateSeo({ metaDescription: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Meta Keywords</label>
              <input value={seo.metaKeywords || ''} onChange={(e) => updateSeo({ metaKeywords: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Google Analytics ID</label>
              <input value={seo.gaMeasurementId || ''} onChange={(e) => updateSeo({ gaMeasurementId: e.target.value })} placeholder="G-XXXXXXXXXX" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={`${labelCls} flex items-center gap-1.5`}>
              <Code2 className="w-3.5 h-3.5 text-indigo-600" /> Custom CSS (Advanced)
            </label>
            <textarea
              rows={2}
              value={seo.customCss || ''}
              onChange={(e) => updateSeo({ customCss: e.target.value })}
              placeholder="/* Optional CSS overrides */"
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-base text-slate-900">Publishing & Version Restore</h2>
          <div className="flex gap-2">
            <input
              value={releaseNote}
              onChange={(e) => setReleaseNote(e.target.value)}
              placeholder="Release note (e.g. Updated header & branding)"
              className={inputCls}
            />
            <button
              type="button"
              disabled={publishing}
              onClick={async () => {
                const res = await publishSite(releaseNote || undefined);
                if (res) setReleaseNote('');
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold shrink-0"
            >
              Publish
            </button>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">No published revisions yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {history.map((rev) => (
                <div key={rev.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">
                      Version {rev.version} · <span className="text-indigo-600">{rev.note}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {rev.publishedBy} • {new Date(rev.publishedAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => restoreRevision(rev.id)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-700 font-semibold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
