import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, Compass, HeartHandshake, CheckCircle2, Cpu, ArrowRight } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { SeoHead } from '../../components/common/SeoHead';

export function AboutPage() {
  const { siteData } = useSiteData();
  const about = siteData.content?.about || {};
  const branding = siteData.settings?.branding || {};

  return (
    <>
      <SeoHead pageKey="about" canonicalPath="/about" />

      {/* Header */}
      <section className="pt-32 pb-16 bg-[#080D1C] grid-mesh-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              About {branding.companyName}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-3 leading-tight">
              Engineering Digital Growth Through Design & Modern Web Architecture
            </h1>
            <p className="mt-5 text-lg text-slate-300 leading-relaxed">{about.intro}</p>
          </motion.div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="bg-[#0B1224] py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -4 }}
            className="p-8 rounded-2xl bg-gradient-to-br from-blue-600/15 to-transparent border border-blue-500/30 transition-transform"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-4">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-white">Our Vision</h2>
            <p className="mt-3 text-slate-300 leading-relaxed">{about.vision}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            whileHover={{ y: -4 }}
            className="p-8 rounded-2xl bg-gradient-to-br from-violet-600/15 to-transparent border border-violet-500/30 transition-transform"
          >
            <div className="w-12 h-12 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center mb-4">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-white">Our Mission</h2>
            <p className="mt-3 text-slate-300 leading-relaxed">{about.mission}</p>
          </motion.div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-[#F5F7FF] text-[#080D1C] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Our Principles
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
              Values That Guide Every Build
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(about.values || []).map((val, idx) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ y: -5 }}
                className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all"
              >
                <HeartHandshake className="w-8 h-8 text-blue-600 mb-4" />
                <h3 className="font-display text-lg font-bold">{val.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Expertise, Approach & Trust */}
      <section className="bg-[#080D1C] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="p-8 rounded-2xl bg-[#0F172A] border border-white/10 space-y-5">
            <div className="flex items-center gap-3">
              <Cpu className="w-6 h-6 text-cyan-400" />
              <h2 className="font-display text-2xl font-bold text-white">Industry Expertise</h2>
            </div>
            <ul className="space-y-3">
              {(about.expertise || []).map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-8 rounded-2xl bg-[#0F172A] border border-white/10 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Our Development Approach</h2>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">{about.approach}</p>
            </div>
            <div className="pt-4 border-t border-white/10">
              <h3 className="font-display text-lg font-bold text-white mb-3">
                Why Businesses Trust {branding.companyName}
              </h3>
              <ul className="space-y-2.5">
                {(about.trustReasons || []).map((reason) => (
                  <li key={reason} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 shadow-lg shadow-blue-600/25"
          >
            Start Your Project With Us
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
