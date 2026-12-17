import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Rocket,
  Mail,
  Lock,
  User,
  Building2,
  Globe,
  Phone,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import { useToast } from '../../components/common/ToastProvider';
import { SeoHead } from '../../components/common/SeoHead';
import {
  DEFAULT_PACKAGES,
  DEFAULT_TEMPLATES,
  TEMPLATE_CATEGORIES,
  createInitialSiteConfig,
  slugifyText,
} from '../../data/builderTemplates';
import { apiClient } from '../../services/apiClient';

export function ClientRegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { authenticated, role, registerClient } = useAuth();
  const { siteData } = useSiteData();
  const toast = useToast();

  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);

  const preTemplateId = searchParams.get('templateId') || DEFAULT_TEMPLATES[0].id;
  const matchedPre = DEFAULT_TEMPLATES.find((t) => t.id === preTemplateId) || DEFAULT_TEMPLATES[0];
  const prePackageId = searchParams.get('packageId');

  const [form, setForm] = useState({
    ownerName: '',
    businessName: '',
    slug: '',
    email: '',
    mobile: '',
    password: '',
    category: matchedPre.category,
    templateId: matchedPre.id,
    packageId:
      DEFAULT_PACKAGES.some((p) => p.id === prePackageId)
        ? prePackageId
        : matchedPre.allowedPackages?.[0] || 'pkg-business',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (authenticated && role === 'client_owner') {
      navigate('/client', { replace: true });
    }
  }, [authenticated, role, navigate]);

  useEffect(() => {
    apiClient
      .getTemplateGallery()
      .then((res) => {
        if (res?.data?.packages?.length) setPackages(res.data.packages);
        if (res?.data?.templates?.length) setTemplates(res.data.templates);
      })
      .catch(() => {});
  }, []);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === form.templateId) || templates[0],
    [templates, form.templateId]
  );

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === form.packageId) || packages[0],
    [packages, form.packageId]
  );

  const branding = siteData.settings?.branding || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const ownerClean = form.ownerName.trim();
    const bizClean = form.businessName.trim();
    const slugClean = form.slug ? slugifyText(form.slug) : slugifyText(bizClean);
    const emailClean = form.email.trim().toLowerCase();
    const mobileClean = form.mobile.trim();

    if (ownerClean.length < 2 || bizClean.length < 2) {
      setErrorMsg('Full Name and Business Name must each be at least 2 characters.');
      return;
    }
    if (slugClean.length < 3) {
      setErrorMsg('URL slug must be at least 3 characters (letters, numbers, hyphens).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (mobileClean && !/^[0-9+\-\s()]{7,20}$/.test(mobileClean)) {
      setErrorMsg('Please enter a valid 7–20 digit mobile number.');
      return;
    }
    if (form.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    setSubmitting(true);
    try {
      const initialConfig = createInitialSiteConfig(selectedTemplate, {
        businessName: bizClean,
        slug: slugClean,
        ownerName: ownerClean,
        email: emailClean,
        phone: mobileClean,
        whatsappNumber: mobileClean,
        category: selectedTemplate?.category || form.category,
      });

      const regRes = await registerClient(
        {
          ...form,
          ownerName: ownerClean,
          businessName: bizClean,
          email: emailClean,
          mobile: mobileClean,
          slug: slugClean,
          category: selectedTemplate?.category || form.category,
          siteUrl: typeof window !== 'undefined' ? window.location.origin : '',
        },
        initialConfig
      );
      const emailSent = regRes?.customer?.welcomeEmailSent;
      toast.success(
        emailSent
          ? 'Account created! Welcome email with your login credentials has been sent.'
          : 'Website workspace created! Sign in anytime with your email and password.'
      );
      navigate('/client', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Unable to create your website account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D1C] text-white py-10 px-4 relative overflow-hidden">
      <SeoHead
        title="Create Your Website — VarAm WebTech Builder"
        description="Pick your package, choose a template across 12 business categories, and launch your business website in minutes."
        path="/client/register"
      />
      <div className="max-w-4xl mx-auto space-y-6 relative z-10">
        <div className="flex items-center justify-between">
          <Link to="/templates" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Back to Template Gallery
          </Link>
          <Link to="/client/login" className="text-xs text-cyan-300 hover:underline">
            Already have an account? Sign In
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Registration Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#0B1224] border border-white/15 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <BrandLogo
                companyName={branding.companyName}
                tagline="Launch Your Website"
                logoUrl={branding.logoUrl}
                variant="dark"
                size="sm"
              />
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Instant Builder Access
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={form.ownerName}
                    onChange={(e) => setForm((f) => ({ ...f, ownerName: e.target.value }))}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Business / Brand Name *</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={form.businessName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((f) => ({
                        ...f,
                        businessName: val,
                        slug: slugifyText(val),
                      }));
                    }}
                    placeholder="e.g. Apex Iron Gym"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Dedicated URL Slug *</label>
                <div className="flex items-center rounded-xl bg-[#080D1C] border border-white/15 overflow-hidden">
                  <span className="px-3 py-2.5 bg-white/5 text-[11px] font-mono text-slate-400 border-r border-white/10">
                    /client/
                  </span>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: slugifyText(e.target.value) }))}
                    placeholder="your-business-name"
                    className="flex-1 px-3 py-2.5 bg-transparent text-xs font-mono text-cyan-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="you@business.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile / WhatsApp</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={form.mobile}
                    onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password (8+ characters) *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                    placeholder="Create a strong password"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Package Plan</label>
                <select
                  value={form.packageId}
                  onChange={(e) => setForm((f) => ({ ...f, packageId: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none"
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (₹{Number(p.price || 0).toLocaleString()} — {p.billingLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Starter Template</label>
                <select
                  value={form.templateId}
                  onChange={(e) => {
                    const tpl = templates.find((t) => t.id === e.target.value);
                    setForm((f) => ({
                      ...f,
                      templateId: e.target.value,
                      category: tpl?.category || f.category,
                    }));
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#080D1C] border border-white/15 text-xs text-white outline-none"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:opacity-95 text-sm font-semibold text-white shadow-lg inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Rocket className="w-4 h-4" />
              {submitting ? 'Creating Website Workspace...' : 'Create Account & Launch Website Builder'}
            </button>
          </form>

          {/* Summary Card */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-[#0B1224] border border-white/15 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
              <Sparkles className="w-4 h-4" /> Selected Plan & Template
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
              <div className="text-xs text-slate-400">Starter Template</div>
              <div className="font-bold text-base text-white">{selectedTemplate?.name}</div>
              <div className="text-xs text-cyan-300">{selectedTemplate?.category} • {selectedTemplate?.designStyle}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-white">{selectedPackage?.name}</span>
                <span className="text-lg font-extrabold text-cyan-300">
                  ₹{Number(selectedPackage?.price || 0).toLocaleString()}
                </span>
              </div>
              <ul className="space-y-1.5 pt-1">
                {(selectedPackage?.features || []).map((ft, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{ft}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-600/10 border border-blue-500/25 text-[11px] text-blue-200 flex items-start gap-2">
              <Globe className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Start customising all pages, hero slides, offerings, colours, fonts, and categories right away. Publish to your permanent <strong>/client/{form.slug || 'your-name'}</strong> URL whenever ready!
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
