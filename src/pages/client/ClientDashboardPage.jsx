import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Wand2,
  ArrowRight,
  Eye,
  ExternalLink,
  Copy,
  Check,
  FileText,
  Images,
  Plus,
  Settings,
  Inbox,
  CheckCircle2,
  Circle,
  Download,
  Globe,
  X,
  Monitor,
  Tablet,
  Smartphone,
} from 'lucide-react';
import { useClientTenant } from '../../context/ClientTenantContext';
import { useToast } from '../../components/common/ToastProvider';
import { downloadTextFile, generateTenantSitemapXml } from '../../utils/tenantSeoHelpers';
import { TenantSiteRenderer } from '../../components/builder/TenantSiteRenderer';
import { ResponsivePreviewFrame } from '../../components/builder/ResponsivePreviewFrame';

export function ClientDashboardPage() {
  const { tenantId, studio, config } = useClientTenant();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop');

  const customer = studio?.customer || {};
  const pkg = studio?.packageInfo || {};
  const enquiries = studio?.enquiries || [];
  const pages = config?.pages || [];
  const slides = config?.heroSlides || [];
  const offerings = config?.services || [];
  const testimonials = config?.testimonials || [];
  const tenantQuery = searchParams.get('tenantId')
    ? `?tenantId=${encodeURIComponent(searchParams.get('tenantId'))}`
    : '';

  const siteOrigin =
    import.meta.env.VITE_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://varamwebtech.pages.dev');
  const slug = config?.businessInfo?.slug || customer.slug || 'my-site';
  const liveUrl = `${siteOrigin.replace(/\/$/, '')}/client/${slug}`;
  const isPublished = customer.publishStatus === 'Published';

  const pendingEnq = enquiries.filter((e) => e.status === 'New').length;
  const last7DaysEnq = enquiries.filter(
    (e) => e.createdAt && Date.now() - new Date(e.createdAt).getTime() <= 7 * 86400000
  ).length;

  const checklist = [
    {
      label: 'Customise Hero Banner Slides',
      done: slides.length > 0 && Boolean(slides[0]?.title),
      to: `/client/slides${tenantQuery}`,
    },
    {
      label: 'Add Services / Core Offerings',
      done: offerings.length >= 2,
      to: `/client/offerings${tenantQuery}`,
    },
    {
      label: 'Add Client Testimonials',
      done: testimonials.length > 0,
      to: `/client/testimonials${tenantQuery}`,
    },
    {
      label: 'Configure Business Details & Brand Colours',
      done: Boolean(config?.businessInfo?.businessName && config?.businessInfo?.email),
      to: `/client/settings${tenantQuery}`,
    },
    {
      label: 'Publish Website Live',
      done: isPublished,
      to: `/client/settings${tenantQuery}`,
    },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      toast.success('Dedicated URL copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(liveUrl);
    }
  };

  return (
    <div className="space-y-6">
      {/* Start With Ready-Made Template Hero Banner */}
      <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Wand2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold">
              Start with a ready-made template
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1 leading-relaxed">
              Pick a professional design across 12 business & portfolio categories and get a complete multi-page website in one click — then customise anything.
            </p>
          </div>
        </div>

        <Link
          to={`/client/templates${tenantQuery}`}
          className="px-5 py-3 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs sm:text-sm font-bold inline-flex items-center gap-2 shrink-0 self-start md:self-center shadow"
        >
          Browse Templates <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Website Status & Dedicated Domain Card */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-extrabold text-slate-900">Website is</h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
                  isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isPublished ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {isPublished ? 'Live' : 'Draft Only'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                Plan: {pkg.name || 'Standard'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isPublished
                ? `Your website (v${studio?.version || 1}) is publicly visible to visitors worldwide.`
                : 'Your site is currently in Draft mode. Customise your pages and click Publish Site to go live.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Preview
            </button>
            <button
              type="button"
              onClick={copyLink}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied URL' : 'Copy Link'}
            </button>
            {isPublished && (
              <Link
                to={`/client/${slug}`}
                target="_blank"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" /> Open Live Site
              </Link>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Domain Status</div>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
              {customer.isActive !== false ? 'Active (Lifetime)' : 'Inactive'}
            </span>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Dedicated URL Path</div>
            <div className="mt-1 font-mono font-semibold text-slate-800">/client/{slug}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Public Address</div>
            <div className="mt-1 font-mono text-indigo-600 truncate">{liveUrl}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-semibold text-slate-500 mr-1">OPEN TO THE PUBLIC:</span>
            {['Public website', 'Visitor enquiry capture', 'Dynamic offerings & gallery', 'WhatsApp direct connect'].map(
              (cap) => (
                <span key={cap} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                  {cap}
                </span>
              )
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(`${slug}-sitemap.xml`, generateTenantSitemapXml(config, siteOrigin), 'application/xml');
              toast.success('Sitemap XML downloaded.');
            }}
            className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> Download Sitemap XML
          </button>
        </div>
      </div>

      {/* 4 Stat / Quick-Action Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to={`/client/pages${tenantQuery}`}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-sm transition flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-slate-900">{pages.length} Pages</div>
            <div className="text-xs text-slate-500">Edit sections & layout</div>
          </div>
        </Link>

        <Link
          to={`/client/slides${tenantQuery}`}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-sm transition flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
            <Images className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-slate-900">{slides.length} Hero Slides</div>
            <div className="text-xs text-slate-500">Banner photos & CTAs</div>
          </div>
        </Link>

        <Link
          to={`/client/pages?new=1${tenantQuery ? `&tenantId=${encodeURIComponent(searchParams.get('tenantId'))}` : ''}`}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-sm transition flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-slate-900">New Page</div>
            <div className="text-xs text-slate-500">Add a custom page</div>
          </div>
        </Link>

        <Link
          to={`/client/settings${tenantQuery}`}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-sm transition flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-slate-900">Design Settings</div>
            <div className="text-xs text-slate-500">Colors, fonts & SEO</div>
          </div>
        </Link>
      </div>

      {/* Enquiries Summary & Make It Yours Checklist */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-base text-slate-900">
                <Inbox className="w-5 h-5 text-indigo-600" />
                <span>Website Enquiries</span>
              </div>
              <Link to={`/client/enquiries${tenantQuery}`} className="text-xs font-semibold text-indigo-600 hover:underline">
                View all enquiries →
              </Link>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Visitor submissions from your published contact form and cart checkout save automatically to your isolated Enquiries inbox.
            </p>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-center">
                <div className="text-xl font-extrabold text-amber-700">{pendingEnq}</div>
                <div className="text-[11px] font-semibold text-amber-600">Pending New</div>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-center">
                <div className="text-xl font-extrabold text-indigo-700">{last7DaysEnq}</div>
                <div className="text-[11px] font-semibold text-indigo-600">Last 7 Days</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-xl font-extrabold text-slate-800">{enquiries.length}</div>
                <div className="text-[11px] font-semibold text-slate-500">All Time</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900">Make It Yours</h3>
              <p className="text-xs text-slate-500">Complete these quick steps to launch a polished website.</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
              {doneCount} / {checklist.length} done
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${(doneCount / checklist.length) * 100}%` }}
            />
          </div>

          <div className="space-y-2">
            {checklist.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition text-xs"
              >
                <div className="flex items-center gap-2.5 font-semibold text-slate-800">
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                  )}
                  <span className={item.done ? 'line-through text-slate-400' : ''}>{item.label}</span>
                </div>
                <span className="text-indigo-600 font-semibold">Open →</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Your Pages Summary Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">Your Pages</h3>
          <Link to={`/client/pages${tenantQuery}`} className="text-xs font-semibold text-indigo-600 hover:underline">
            Manage All Pages →
          </Link>
        </div>
        <div className="md:hidden divide-y divide-slate-100">
          {pages.map((pg) => (
            <div key={pg.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate">
                  {pg.title} <span className="text-slate-400 font-mono font-normal">/{pg.slug || 'home'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">{pg.pageType || 'Standard'}</span>
                  <span>{pg.isEnabled !== false ? 'In Nav' : 'Hidden'}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      isPublished && pg.isPublished !== false
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {!isPublished ? 'Draft' : pg.isPublished !== false ? 'Live' : 'Hidden'}
                  </span>
                </div>
              </div>
              <Link
                to={`/client/pages?edit=${encodeURIComponent(pg.id)}${tenantQuery ? `&tenantId=${encodeURIComponent(searchParams.get('tenantId'))}` : ''}`}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 font-semibold shrink-0"
              >
                Edit
              </Link>
            </div>
          ))}
        </div>
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <th className="py-3 px-6">Page</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">In Nav</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Edit</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((pg) => (
                <tr key={pg.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                  <td className="py-3 px-6 font-semibold text-slate-900">
                    {pg.title} <span className="text-slate-400 font-mono font-normal ml-1">/{pg.slug || 'home'}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">{pg.pageType || 'Standard'}</span>
                  </td>
                  <td className="py-3 px-4">{pg.isEnabled !== false ? '✓ Yes' : 'Hidden'}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        isPublished && pg.isPublished !== false
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {!isPublished ? 'Draft (Site Not Live)' : pg.isPublished !== false ? 'Live on Site' : 'Hidden'}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-right">
                    <Link
                      to={`/client/pages?edit=${encodeURIComponent(pg.id)}${tenantQuery ? `&tenantId=${encodeURIComponent(searchParams.get('tenantId'))}` : ''}`}
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      Edit Page
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Preview Modal right from Overview */}
      {previewOpen && config && (
        <div className="fixed inset-0 z-[90] bg-slate-950/90 backdrop-blur-md flex flex-col p-3 sm:p-5">
          <div className="bg-[#0B1224] border border-white/15 rounded-t-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>Preview: {config.businessInfo?.businessName}</span>
            </div>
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
                    aria-label={`${d.label} preview`}
                    onClick={() => setPreviewDevice(d.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                      previewDevice === d.id ? 'bg-indigo-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{d.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-white"
              aria-label="Close live preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 bg-slate-900 border-x border-b border-white/15 rounded-b-2xl overflow-hidden p-2 sm:p-4 flex justify-center items-center">
            <ResponsivePreviewFrame device={previewDevice} title={`Overview Preview: ${config.businessInfo?.businessName || 'Website'}`}>
              <TenantSiteRenderer config={config} tenantId={tenantId} isPreview={true} />
            </ResponsivePreviewFrame>
          </div>
        </div>
      )}
    </div>
  );
}
