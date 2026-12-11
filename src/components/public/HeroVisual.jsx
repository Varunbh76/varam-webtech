import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Activity,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  Shield,
  Zap,
} from 'lucide-react';

const PREVIEW_TABS = [
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    url: 'shop.aetherwear.demo',
    accent: 'from-blue-500 to-cyan-400',
    badge: 'Sample Concept',
    headline: 'AetherWear Storefront',
    metricLabel: 'Checkout Speed',
    metricVal: '1.2s LCP',
    cards: [
      { title: 'AeroShell Tech Jacket', price: '$149', tag: 'In Stock' },
      { title: 'Kinetic Knit Runner', price: '$118', tag: 'Trending' },
    ],
  },
  {
    id: 'gym',
    label: 'Gym & Fitness',
    url: 'ironpulse.fitness.demo',
    accent: 'from-cyan-500 to-emerald-400',
    badge: 'Sample Concept',
    headline: 'IronPulse Athletics',
    metricLabel: 'Trial Flow',
    metricVal: '3-Step Signup',
    cards: [
      { title: 'Performance Pro Plan', price: '$55/mo', tag: 'HIIT + Coaching' },
      { title: '7-Day Free Trial Pass', price: 'Free', tag: 'Instant Lead' },
    ],
  },
  {
    id: 'corporate',
    label: 'Corporate',
    url: 'vanguard.advisory.demo',
    accent: 'from-violet-500 to-blue-500',
    badge: 'Sample Concept',
    headline: 'Vanguard Nexus B2B',
    metricLabel: 'SEO Score',
    metricVal: '100 / 100',
    cards: [
      { title: 'Enterprise Strategy', price: 'Case Study', tag: 'B2B Portal' },
      { title: 'Consultation Funnel', price: 'Live CRM', tag: 'Auto-Synced' },
    ],
  },
];

export function HeroVisual() {
  const [activeTab, setActiveTab] = useState(PREVIEW_TABS[0]);

  return (
    <div className="relative w-full max-w-xl mx-auto lg:ml-auto perspective-[1200px]">
      {/* Ambient Glow */}
      <div className="absolute -inset-6 bg-gradient-to-tr from-blue-600/30 via-violet-600/25 to-cyan-500/25 rounded-3xl blur-3xl animate-pulse-glow pointer-events-none" />

      {/* Main 3D-inspired Glass Browser Frame */}
      <motion.div
        initial={{ opacity: 0, y: 24, rotateY: -6 }}
        animate={{ opacity: 1, y: 0, rotateY: 0 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
        whileHover={{ rotateY: -2, rotateX: 2 }}
        className="relative rounded-2xl glass-dark shadow-2xl shadow-blue-950/60 overflow-hidden border border-white/15"
      >
        {/* Top Window Chrome */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.03]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="px-3 py-1 rounded-md bg-black/30 border border-white/10 text-[11px] font-mono text-slate-300 truncate max-w-[200px]">
            https://{activeTab.url}
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            {activeTab.badge}
          </span>
        </div>

        {/* Interactive Switcher Pills */}
        <div className="flex items-center gap-1.5 px-4 pt-4">
          {PREVIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab.id === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Preview Stage */}
        <div className="p-5 space-y-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/10 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-cyan-300 font-semibold">
                Live Architecture Preview
              </p>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">
                {activeTab.headline}
              </h3>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-400">{activeTab.metricLabel}</p>
              <p className="font-mono text-sm font-bold text-emerald-400">{activeTab.metricVal}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {activeTab.cards.map((c) => (
              <div
                key={c.title}
                className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-blue-400/40 transition"
              >
                <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 mb-2">
                  {c.tag}
                </span>
                <p className="text-sm font-semibold text-white leading-tight">{c.title}</p>
                <p className="text-xs font-mono text-cyan-300 mt-2">{c.price}</p>
              </div>
            ))}
          </div>

          {/* Code / Performance Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Mobile + SEO + Admin CMS Ready
            </span>
            <span className="font-mono text-[11px] text-slate-400">React · Tailwind · Motion</span>
          </div>
        </div>
      </motion.div>

      {/* Floating Micro-Cards Dock (Zero Overlap) */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10">
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl glass-dark border border-cyan-400/30 shadow-xl"
        >
          <div className="w-9 h-9 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-300 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 leading-none">Performance</p>
            <p className="text-xs font-bold text-white mt-1">99+ Lighthouse Ready</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl glass-dark border border-violet-400/30 shadow-xl"
        >
          <div className="w-9 h-9 rounded-lg bg-violet-500/20 flex items-center justify-center text-violet-300 shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 leading-none">Security</p>
            <p className="text-xs font-bold text-white mt-1">Auth + Sanitised Leads</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
