import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Eye, Sparkles } from 'lucide-react';

const CATEGORY_GRADIENTS = {
  'E-commerce': 'from-blue-600/30 via-cyan-500/20 to-indigo-900/40',
  'Gym & Fitness': 'from-cyan-500/30 via-emerald-500/20 to-slate-900/40',
  'Corporate Business': 'from-violet-600/30 via-blue-600/20 to-slate-900/40',
  Restaurant: 'from-amber-500/30 via-orange-600/20 to-slate-900/40',
  Education: 'from-emerald-500/30 via-teal-600/20 to-slate-900/40',
  'Personal Portfolio': 'from-sky-500/30 via-indigo-600/20 to-slate-900/40',
};

export const PortfolioCard = forwardRef(function PortfolioCard({ project, onOpenDemo }, ref) {
  const gradient = CATEGORY_GRADIENTS[project.category] || 'from-blue-600/30 via-violet-600/20 to-slate-900/40';

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.35 }}
      className="group rounded-2xl bg-[#0F172A]/90 border border-white/10 hover:border-cyan-400/50 overflow-hidden flex flex-col shadow-xl shadow-black/30 hover:shadow-cyan-950/40 transition-colors"
    >
      {/* Preview Surface */}
      <div className={`relative h-52 bg-gradient-to-br ${gradient} p-5 flex flex-col justify-between overflow-hidden`}>
        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={`${project.projectName} preview`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          /* Clean stylized mockup chrome when no custom screenshot URL is uploaded */
          <div className="relative z-10 mt-6 rounded-xl bg-[#080D1C]/85 border border-white/15 p-3.5 shadow-2xl transform group-hover:scale-[1.02] transition-transform duration-500">
            <div className="flex items-center gap-1.5 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-rose-400/80" />
              <span className="w-2 h-2 rounded-full bg-amber-400/80" />
              <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
              <span className="ml-2 h-2 w-24 rounded-full bg-white/10" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-3/4 rounded bg-gradient-to-r from-blue-400/50 to-cyan-400/40" />
              <div className="h-2 w-full rounded bg-white/10" />
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="h-10 rounded-lg bg-white/5 border border-white/10" />
                <div className="h-10 rounded-lg bg-white/5 border border-white/10" />
                <div className="h-10 rounded-lg bg-white/5 border border-white/10" />
              </div>
            </div>
          </div>
        )}

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#080D1C]/80 border border-white/15 text-cyan-300 backdrop-blur-md">
            {project.category}
          </span>
          {project.isSampleConcept !== false && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-500/20 border border-amber-400/40 text-amber-200 backdrop-blur-md">
              <Sparkles className="w-3 h-3" />
              Sample Concept
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
            {project.projectName}
          </h3>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed line-clamp-3">
            {project.description}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(project.technologies || []).map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-[11px] font-mono text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onOpenDemo(project)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-gradient-to-r hover:from-blue-600 hover:to-violet-600 border border-white/10 hover:border-transparent text-sm font-semibold text-white transition-all"
          >
            <Eye className="w-4 h-4" />
            View Interactive Demo
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
});
