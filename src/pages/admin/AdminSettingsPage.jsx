import React, { useState, useEffect } from 'react';
import { Save, Palette, Globe, Phone, Bell, Building, Sparkles, RefreshCw, Check } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { THEME_PRESETS } from '../../data/themePresets';
import { apiClient } from '../../services/apiClient';
import { useToast } from '../../components/common/ToastProvider';

export function AdminSettingsPage() {
  const { siteData, refreshSiteData, applyThemeTokens } = useSiteData();
  const { addToast } = useToast();
  const [form, setForm] = useState(() => structuredClone(siteData.settings));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(structuredClone(siteData.settings));
  }, [siteData.settings]);

  const updateNested = (section, key, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [key]: value,
      },
    }));
  };

  const updateSocial = (network, value) => {
    setForm((prev) => ({
      ...prev,
      contact: {
        ...(prev.contact || {}),
        socials: {
          ...(prev.contact?.socials || {}),
          [network]: value,
        },
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.branding?.companyName?.trim()) {
      addToast('Company Name is required.', 'error');
      return;
    }
    if (form.contact?.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact.email.trim())) {
      addToast('Enter a valid Contact Email Address.', 'error');
      return;
    }
    if (form.contact?.phone?.trim() && !/^[0-9+\-\s()]{7,20}$/.test(form.contact.phone.trim())) {
      addToast('Enter a valid Contact Phone Number.', 'error');
      return;
    }
    if (form.notifications?.notifyAdminEmail?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.notifications.notifyAdminEmail.trim())) {
      addToast('Enter a valid Admin Notification Email.', 'error');
      return;
    }
    const themeKeys = ['navy', 'primary', 'secondary', 'accent', 'surface'];
    for (const k of themeKeys) {
      if (form.theme?.[k] && !/^#[0-9A-Fa-f]{6}$/.test(form.theme[k].trim())) {
        addToast(`Invalid hex colour for ${k}. Use format #RRGGBB.`, 'error');
        return;
      }
    }
    setSaving(true);
    try {
      await apiClient.updateWebsiteSettings(form);
      await refreshSiteData();
      addToast('Website settings saved and applied live!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Website Settings & Theme
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure branding, colours, contact channels, SEO metadata, and notifications.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-sm font-semibold text-white shadow-lg disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </div>

      {/* Company & Branding */}
      <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Building className="w-5 h-5 text-cyan-400" />
          Company Information & Branding
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Company Name</label>
            <input
              type="text"
              value={form.branding?.companyName || ''}
              onChange={(e) => updateNested('branding', 'companyName', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Tagline</label>
            <input
              type="text"
              value={form.branding?.tagline || ''}
              onChange={(e) => updateNested('branding', 'tagline', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Custom Logo Image URL (Optional)</label>
            <input
              type="text"
              placeholder="Leave blank to use built-in VAW monogram"
              value={form.branding?.logoUrl || ''}
              onChange={(e) => updateNested('branding', 'logoUrl', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Favicon URL</label>
            <input
              type="text"
              value={form.branding?.faviconUrl || '/favicon.svg'}
              onChange={(e) => updateNested('branding', 'faviconUrl', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-400 mb-1">Company Description</label>
            <textarea
              rows={2}
              value={form.branding?.description || ''}
              onChange={(e) => updateNested('branding', 'description', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
        </div>
      </div>

      {/* Theme Colours: 16 Presets + Auto-Cycle + Custom Color Picker */}
      <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Palette className="w-5 h-5 text-violet-400" />
              Website Colours & Theme Tokens
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Choose from {THEME_PRESETS.length} curated templates, enable automatic colour cycling, or pick custom hex colours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const def = THEME_PRESETS[0];
              const nextTheme = {
                ...form.theme,
                activePresetId: def.id,
                navy: def.navy,
                primary: def.primary,
                secondary: def.secondary,
                accent: def.accent,
                surface: def.surface,
              };
              setForm((prev) => ({ ...prev, theme: nextTheme }));
              applyThemeTokens?.(nextTheme);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 self-start"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset to Default
          </button>
        </div>

        {/* Auto Colour Change Controls */}
        <div className="p-4 rounded-xl bg-[#080D1C] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <label className="flex items-start sm:items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.theme?.autoRotateEnabled)}
              onChange={(e) => updateNested('theme', 'autoRotateEnabled', e.target.checked)}
              className="mt-0.5 sm:mt-0 rounded"
            />
            <div>
              <span className="font-semibold text-white inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Enable Auto Colour Change (Cycles across all {THEME_PRESETS.length} templates live)
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Smoothly transitions website colours automatically on the public site.
              </p>
            </div>
          </label>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-slate-400">Interval:</span>
            <select
              value={Number(form.theme?.autoRotateIntervalSec) || 10}
              onChange={(e) => updateNested('theme', 'autoRotateIntervalSec', Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg bg-[#0F172A] border border-white/15 text-white"
            >
              <option value={6}>Every 6 sec</option>
              <option value={10}>Every 10 sec</option>
              <option value={20}>Every 20 sec</option>
              <option value={30}>Every 30 sec</option>
            </select>
          </div>
        </div>

        {/* 16 Curated Colour Templates */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Theme Templates ({THEME_PRESETS.length} Presets)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {THEME_PRESETS.map((preset) => {
              const isSelected =
                form.theme?.activePresetId === preset.id ||
                (form.theme?.navy === preset.navy &&
                  form.theme?.primary === preset.primary &&
                  form.theme?.accent === preset.accent);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    const nextTheme = {
                      ...form.theme,
                      activePresetId: preset.id,
                      navy: preset.navy,
                      primary: preset.primary,
                      secondary: preset.secondary,
                      accent: preset.accent,
                      surface: preset.surface,
                    };
                    setForm((prev) => ({ ...prev, theme: nextTheme }));
                    applyThemeTokens?.(nextTheme);
                  }}
                  className={`p-3 rounded-xl border text-left transition flex flex-col gap-2 ${
                    isSelected
                      ? 'bg-blue-600/15 border-cyan-400/70 shadow-md shadow-blue-950/40'
                      : 'bg-[#080D1C] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white truncate">{preset.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[preset.navy, preset.primary, preset.secondary, preset.accent, preset.surface].map((hex, i) => (
                      <span
                        key={`${preset.id}-${i}`}
                        className="w-5 h-5 rounded-md border border-white/20"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Colour Pickers + Hex Inputs */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Custom Colour Change (Pick or Enter Any Hex)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {[
              ['navy', 'Deep / Dark Bg'],
              ['primary', 'Primary Brand'],
              ['secondary', 'Secondary Gradient'],
              ['accent', 'Accent Highlight'],
              ['surface', 'Light Section Bg'],
            ].map(([key, label]) => (
              <div key={key} className="p-3 rounded-xl bg-[#080D1C] border border-white/10 space-y-2">
                <label className="block text-slate-300 font-medium">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.theme?.[key] || '#2563EB'}
                    onChange={(e) => {
                      const val = e.target.value;
                      const nextTheme = { ...form.theme, activePresetId: 'custom', [key]: val };
                      setForm((prev) => ({ ...prev, theme: nextTheme }));
                      applyThemeTokens?.(nextTheme);
                    }}
                    className="w-9 h-9 rounded cursor-pointer bg-transparent border-0 shrink-0"
                  />
                  <input
                    type="text"
                    value={form.theme?.[key] || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      const nextTheme = { ...form.theme, activePresetId: 'custom', [key]: val };
                      setForm((prev) => ({ ...prev, theme: nextTheme }));
                      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                        applyThemeTokens?.(nextTheme);
                      }
                    }}
                    placeholder="#2563EB"
                    className="w-full px-2 py-1.5 rounded-lg bg-[#0F172A] border border-white/10 font-mono text-[11px] text-slate-200"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact & Social */}
      <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Phone className="w-5 h-5 text-emerald-400" />
          Contact Details & Social Media
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Email Address</label>
            <input
              type="email"
              value={form.contact?.email || ''}
              onChange={(e) => updateNested('contact', 'email', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Contact Number</label>
            <input
              type="text"
              value={form.contact?.phone || ''}
              onChange={(e) => updateNested('contact', 'phone', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">WhatsApp Number (digits with country code)</label>
            <input
              type="text"
              value={form.contact?.whatsapp || ''}
              onChange={(e) => updateNested('contact', 'whatsapp', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Office Hours</label>
            <input
              type="text"
              value={form.contact?.officeHours || ''}
              onChange={(e) => updateNested('contact', 'officeHours', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-400 mb-1">Office Address</label>
            <input
              type="text"
              value={form.contact?.address || ''}
              onChange={(e) => updateNested('contact', 'address', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          {['linkedin', 'instagram', 'github', 'x', 'youtube'].map((net) => (
            <div key={net}>
              <label className="block text-slate-400 mb-1 capitalize">{net} URL</label>
              <input
                type="text"
                value={form.contact?.socials?.[net] || ''}
                onChange={(e) => updateSocial(net, e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
              />
            </div>
          ))}
        </div>
      </div>

      {/* SEO Settings */}
      <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Globe className="w-5 h-5 text-blue-400" />
          SEO, Google Analytics & Search Console
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Default SEO Title</label>
            <input
              type="text"
              value={form.seo?.siteTitle || ''}
              onChange={(e) => updateNested('seo', 'siteTitle', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Target Keywords</label>
            <input
              type="text"
              value={form.seo?.keywords || ''}
              onChange={(e) => updateNested('seo', 'keywords', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-400 mb-1">Default Meta Description</label>
            <textarea
              rows={2}
              value={form.seo?.siteDescription || ''}
              onChange={(e) => updateNested('seo', 'siteDescription', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Google Analytics 4 Measurement ID</label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={form.seo?.gaMeasurementId || ''}
              onChange={(e) => updateNested('seo', 'gaMeasurementId', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Google Search Console Verification Meta Content</label>
            <input
              type="text"
              placeholder="Verification token string"
              value={form.seo?.gscVerificationTag || ''}
              onChange={(e) => updateNested('seo', 'gscVerificationTag', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white font-mono"
            />
          </div>
        </div>
      </div>

      {/* Enquiry Notification Settings */}
      <div className="p-6 rounded-2xl bg-[#0F172A] border border-white/10 space-y-4">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-400" />
          Enquiry Notification Settings
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="flex items-center gap-2.5 text-slate-200 sm:col-span-2 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.notifications?.enableEmailAck)}
              onChange={(e) => updateNested('notifications', 'enableEmailAck', e.target.checked)}
              className="rounded"
            />
            <span>Send automatic acknowledgement email via Apps Script MailApp (within free daily quota)</span>
          </label>
          <div>
            <label className="block text-slate-400 mb-1">Admin Notification Email</label>
            <input
              type="email"
              value={form.notifications?.notifyAdminEmail || ''}
              onChange={(e) => updateNested('notifications', 'notifyAdminEmail', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Acknowledgement Subject</label>
            <input
              type="text"
              value={form.notifications?.ackSubject || ''}
              onChange={(e) => updateNested('notifications', 'ackSubject', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-400 mb-1">Acknowledgement Body</label>
            <textarea
              rows={2}
              value={form.notifications?.ackBody || ''}
              onChange={(e) => updateNested('notifications', 'ackBody', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-white"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
