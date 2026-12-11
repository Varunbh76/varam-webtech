import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const CAPABILITIES = [
  'E-Commerce Storefronts',
  'Gym & Fitness Portals',
  'Corporate Web Platforms',
  'Personal Brand Portfolios',
  'Restaurant & Booking UI',
  'Education & LMS Portals',
  'Real Estate Showcases',
  'Custom React Workflows',
  'Technical SEO & Schema.org',
  'Google Sheets & Apps Script CRM',
];

export function TechMarquee() {
  const items = [...CAPABILITIES, ...CAPABILITIES];

  return (
    <div className="relative overflow-hidden bg-[#060A17] border-y border-white/10 py-3.5 select-none">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-[#060A17] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-[#060A17] to-transparent z-10" />

      <motion.div
        className="flex items-center gap-8 whitespace-nowrap w-max"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
      >
        {items.map((label, idx) => (
          <div
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-3 text-xs sm:text-sm font-medium text-slate-300"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>{label}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
