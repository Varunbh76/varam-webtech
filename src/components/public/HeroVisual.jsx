import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { CheckCircle2, Shield, Zap } from 'lucide-react';

const PREVIEW_TABS = [
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    url: 'varamwebtech.pages.dev/client/velora-shop',
    badge: 'Live Builder Template',
    headline: 'Velora Commerce Store',
    metricLabel: 'Cart + Checkout',
    metricVal: 'Included Ready',
    cards: [
      { title: 'AeroPods Studio ANC', price: '₹4,999', tag: 'Product Cart' },
      { title: 'MagCharge Desk Dock', price: '₹2,799', tag: 'Category Filter' },
    ],
  },
  {
    id: 'gym',
    label: 'Gym & Fitness',
    url: 'varamwebtech.pages.dev/client/ironpeak-fitness',
    badge: 'Live Builder Template',
    headline: 'IronPeak Athletic Club',
    metricLabel: 'Modules Active',
    metricVal: 'Trainers + Classes',
    cards: [
      { title: 'Annual Transformation', price: '₹19,999', tag: 'Membership Tier' },
      { title: 'Barbell & HIIT Schedule', price: 'Live Timetable', tag: 'Gym Module' },
    ],
  },
  {
    id: 'portfolio',
    label: 'Portfolio & Biz',
    url: 'varamwebtech.pages.dev/client/aarav-dev',
    badge: 'Live Builder Template',
    headline: 'DevCraft Creator Studio',
    metricLabel: 'Lifetime URL',
    metricVal: 'SEO + Enquiries',
    cards: [
      { title: 'Dynamic Project Showcase', price: 'Case Studies', tag: 'Portfolio Grid' },
      { title: 'Website Owner CRM', price: 'CSV + Status', tag: 'Isolated Inbox' },
    ],
  },
];

export function HeroVisual() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pausedAuto, setPausedAuto] = useState(false);

  // Interactive 3D tilt values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), { stiffness: 150, damping: 20 });

  useEffect(() => {
    if (pausedAuto) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PREVIEW_TABS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [pausedAuto]);

  const activeTab = PREVIEW_TABS[activeIndex];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      className="relative w-full max-w-xl mx-auto lg:ml-auto"
      style={{ perspective: 1200 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Ambient Animated Glow + Rotating Cyber Orbital Rings */}
      <motion.div
        animate={{ opacity: [0.45, 0.85, 0.45], scale: [0.98, 1.03, 0.98] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -inset-6 bg-gradient-to-tr from-blue-600/30 via-violet-600/25 to-cyan-500/25 rounded-3xl blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="hidden sm:block absolute -inset-4 rounded-full border border-dashed border-cyan-400/20 pointer-events-none"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
        className="hidden sm:block absolute -inset-9 rounded-full border border-violet-500/15 pointer-events-none"
      />

      {/* Main 3D-tilted Glass Browser Frame */}
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative rounded-2xl glass-dark shadow-2xl shadow-blue-950/60 overflow-hidden border border-white/15"
      >
        {/* Top Window Chrome */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.03]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="px-3 py-1 rounded-md bg-black/30 border border-white/10 text-[11px] font-mono text-slate-300 truncate max-w-[200px] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
            <span className="truncate">https://{activeTab.url}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-end gap-0.5 h-3" aria-hidden="true">
              {[0.5, 1, 0.7, 0.9].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ scaleY: [0.4, h, 0.35, 1] }}
                  transition={{ duration: 1.2 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-0.5 h-3 bg-cyan-400 origin-bottom rounded-full"
                />
              ))}
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              {activeTab.badge}
            </span>
          </div>
        </div>

        {/* Interactive Switcher Pills with layoutId slide */}
        <div className="flex items-center gap-1.5 px-4 pt-4">
          {PREVIEW_TABS.map((tab, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPausedAuto(true);
                  setActiveIndex(idx);
                }}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="heroPreviewPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 shadow-md -z-10"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Animated Preview Stage */}
        <div className="p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="space-y-4"
            >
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
                {activeTab.cards.map((c, cIdx) => (
                  <motion.div
                    key={c.title}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: cIdx * 0.08 }}
                    whileHover={{ y: -3, borderColor: 'rgba(56, 189, 248, 0.5)' }}
                    className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 transition-colors"
                  >
                    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 mb-2">
                      {c.tag}
                    </span>
                    <p className="text-sm font-semibold text-white leading-tight">{c.title}</p>
                    <p className="text-xs font-mono text-cyan-300 mt-2">{c.price}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Code / Performance Bar */}
          <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400">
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
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{ scale: 1.03 }}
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
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          whileHover={{ scale: 1.03 }}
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
