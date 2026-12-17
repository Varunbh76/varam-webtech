import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LayoutTemplate, FileText, Settings, Rocket, CheckCircle2, ArrowRight } from 'lucide-react';
import { TEMPLATE_CATEGORIES } from '../../data/builderTemplates';

export function ClientGuidePage() {
  const [searchParams] = useSearchParams();
  const tenantQuery = searchParams.get('tenantId')
    ? `?tenantId=${encodeURIComponent(searchParams.get('tenantId'))}`
    : '';

  const steps = [
    {
      num: '1',
      title: 'Pick a Template',
      desc: 'Browse 12 industry-specific designs (E-commerce, Gym, Portfolio, Corporate, Restaurant & more), preview on Desktop/Mobile, and apply in one click.',
      to: `/client/templates${tenantQuery}`,
      cta: 'Open Templates',
      icon: LayoutTemplate,
    },
    {
      num: '2',
      title: 'Customise Pages & Sections',
      desc: 'Edit Home, About, Services, Shop, Projects, or add new pages. Drag-and-drop sections and pick design variants.',
      to: `/client/pages${tenantQuery}`,
      cta: 'Manage Pages',
      icon: FileText,
    },
    {
      num: '3',
      title: 'Menu, Colours & Category Setup',
      desc: 'Set your brand palette, font pairing, header/footer layout, hero slides, navigation links, and business-specific offerings.',
      to: `/client/settings${tenantQuery}`,
      cta: 'Design & Settings',
      icon: Settings,
    },
    {
      num: '4',
      title: 'Go Live & Track Leads',
      desc: 'Publish to your permanent VarAm WebTech URL and manage visitor enquiries directly in your isolated inbox.',
      to: `/client/enquiries${tenantQuery}`,
      cta: 'View Enquiries',
      icon: Rocket,
    },
  ];

  const capabilities = [
    'Multi-page drag-and-drop section ordering',
    '19+ design variants across 11 section types',
    'Interactive Hero Slides carousel with CTAs',
    'Visual Icon Picker grid for Services & Facilities',
    'Category-specific setup (Cart, Trainers, Schedules, Projects)',
    '8 Brand Colour palettes + Custom colour pickers',
    '4 Header & 4 Footer layout styles',
    'Built-in SEO metadata & downloadable XML Sitemap',
    'Automated Draft autosave & Revision Restore history',
    'Spam-protected Enquiry form + WhatsApp direct chat',
  ];

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
        <h1 className="text-2xl font-extrabold text-slate-900">How VarAm Website Builder Works</h1>
        <p className="text-sm text-slate-600">
          The big picture: launch a complete, mobile-friendly website for your business or portfolio in 4 guided steps — no coding required.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.num} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center">
                    {s.num}
                  </span>
                  <Icon className="w-5 h-5 text-indigo-500" />
                </div>
                <h3 className="font-bold text-base text-slate-900">{s.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
              <Link to={s.to} className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1">
                {s.cta} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-base text-slate-900">Included Builder Features</h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {capabilities.map((cap) => (
              <div key={cap} className="flex items-start gap-2 text-xs text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{cap}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-base text-slate-900">Supported Industry & Portfolio Scenarios</h2>
          <div className="flex flex-wrap gap-2">
            {TEMPLATE_CATEGORIES.map((cat) => (
              <span key={cat} className="px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                {cat}
              </span>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Need help switching categories or packages? Visit the <strong>Templates</strong> tab or contact VarAm WebTech support anytime.
          </p>
        </div>
      </div>
    </div>
  );
}
