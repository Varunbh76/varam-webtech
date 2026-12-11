import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { SeoHead } from '../../components/common/SeoHead';

export function ProcessPage() {
  const { siteData } = useSiteData();
  const steps = siteData.content?.processSteps || [];

  return (
    <>
      <SeoHead pageKey="process" canonicalPath="/process" />

      <section className="pt-32 pb-16 bg-[#080D1C] grid-mesh-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
            How We Work
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-3 max-w-3xl">
            Our 9-Step Engineering & Launch Process
          </h1>
          <p className="mt-4 text-lg text-slate-300 max-w-2xl">
            Every VarAm WebTech project moves through nine transparent checkpoints with clear deliverables, keeping you informed from first enquiry to post-launch care.
          </p>
        </div>
      </section>

      <section className="bg-[#0B1224] py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Vertical Animated Spine */}
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px origin-top bg-gradient-to-b from-blue-500/70 via-violet-500/70 to-cyan-500/70 -translate-x-1/2"
          />

          <div className="space-y-10">
            {steps.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45 }}
                  className={`relative flex flex-col md:flex-row items-center gap-6 ${
                    isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  <div className="w-full md:w-[calc(50%-2rem)] p-6 rounded-2xl bg-[#0F172A] border border-white/10 hover:border-cyan-400/40 transition shadow-xl">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-blue-600/20 text-cyan-300 border border-blue-500/30">
                        Step {String(item.step).padStart(2, '0')}
                      </span>
                      {item.deliverable && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {item.deliverable}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-bold text-white">{item.title}</h2>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.description}</p>
                  </div>

                  {/* Center Animated Node */}
                  <motion.div
                    whileHover={{ scale: 1.2 }}
                    className="hidden md:flex w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-violet-600 border-4 border-[#0B1224] items-center justify-center font-mono text-xs font-bold text-white shadow-lg shadow-blue-600/30 z-10 shrink-0"
                  >
                    {item.step}
                  </motion.div>

                  <div className="hidden md:block w-[calc(50%-2rem)]" />
                </motion.div>
              );
            })}
          </div>

          <div className="mt-16 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 shadow-xl shadow-blue-600/30"
            >
              Start Step 01: Submit Your Enquiry
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
