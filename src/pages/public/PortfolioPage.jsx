import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { SeoHead } from '../../components/common/SeoHead';
import { PortfolioCard } from '../../components/public/PortfolioCard';
import { DemoPreviewModal } from '../../components/public/DemoPreviewModal';

export function PortfolioPage() {
  const { siteData } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeDemo, setActiveDemo] = useState(null);

  const projects = siteData.portfolio || [];

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const filtered =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <>
      <SeoHead pageKey="portfolio" canonicalPath="/portfolio" />

      <section className="pt-32 pb-16 bg-[#080D1C] grid-mesh-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Portfolio & Interactive Concepts
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-3 max-w-3xl">
              Explore Our Multi-Industry Website Showcase
            </h1>
            <p className="mt-4 text-lg text-slate-300 max-w-2xl">
              Click “View Interactive Demo” on any concept below to explore live UI interactions, conversion flows, and responsive layouts.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-3 text-sm text-amber-100 max-w-3xl">
            <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p>
              <strong>Demonstration Notice:</strong> Projects labelled <em>Sample Concept</em> are interactive prototype demonstrations crafted by VarAm WebTech to illustrate design and engineering capabilities across industries, not fictionalized client testimonials.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#0B1224] py-16 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-600/25'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white/[0.03] border border-white/10 text-slate-400">
              No projects found in this category yet.
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filtered.map((project) => (
                  <PortfolioCard
                    key={project.id}
                    project={project}
                    onOpenDemo={setActiveDemo}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      <DemoPreviewModal project={activeDemo} onClose={() => setActiveDemo(null)} />
    </>
  );
}
