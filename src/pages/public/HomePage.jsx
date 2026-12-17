import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  Star,
  Layers,
  Quote,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { SeoHead } from '../../components/common/SeoHead';
import { HeroVisual } from '../../components/public/HeroVisual';
import { AnimatedTechBackdrop } from '../../components/public/AnimatedTechBackdrop';
import { TechMarquee } from '../../components/public/TechMarquee';
import { AnimatedCounter } from '../../components/common/AnimatedCounter';
import { IconResolver } from '../../components/common/IconResolver';
import { PortfolioCard } from '../../components/public/PortfolioCard';
import { DemoPreviewModal } from '../../components/public/DemoPreviewModal';

export function HomePage() {
  const { siteData } = useSiteData();
  const [activeDemo, setActiveDemo] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const { content, services, portfolio, testimonials, faqs } = siteData;
  const hero = content.hero || {};
  const stats = content.stats || [];
  const whyUs = content.whyChooseUs || [];
  const processSteps = content.processSteps || [];
  const packages = content.packages || [];
  const footer = content.footer || {};

  const activeServices = (services || []).filter((s) => s.isActive !== false);
  const featuredPortfolio = (portfolio || []).filter((p) => p.featured).slice(0, 3);
  const activeTestimonials = (testimonials || []).filter((t) => t.isActive !== false);
  const activeFaqs = (faqs || []).filter((f) => f.isActive !== false);

  return (
    <>
      <SeoHead pageKey="home" canonicalPath="/" />

      {/* 1. HERO SECTION (Dark Navy + Interactive Canvas Particle Network) */}
      <section className="relative overflow-hidden bg-navy-900 pt-32 pb-20 lg:pt-40 lg:pb-28 grid-mesh-dark">
        <AnimatedTechBackdrop />

        {/* Subtle Floating 3D-Inspired Geometric Shapes */}
        <motion.div
          animate={{ y: [0, -18, 0], rotate: [0, 12, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute top-28 left-[46%] w-12 h-12 rounded-2xl border border-cyan-400/25 bg-cyan-400/5 backdrop-blur-sm pointer-events-none"
        />
        <motion.div
          animate={{ y: [0, 16, 0], rotate: [45, 25, 45] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute bottom-20 left-[42%] w-8 h-8 rounded-lg border border-violet-400/30 bg-violet-500/10 pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-cyan-300 text-xs font-semibold tracking-wider uppercase"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>{hero.badge}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.6 }}
              className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-white leading-[1.08]"
            >
              {hero.headline}
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.55, duration: 0.7, ease: 'easeOut' }}
                className="block h-1 w-32 mt-4 rounded-full origin-left bg-brand-gradient"
              />
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.55 }}
              className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl"
            >
              {hero.subheadline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36, duration: 0.5 }}
              className="flex flex-wrap gap-3 pt-2"
            >
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/client/register"
                  className="cta-shimmer inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-white bg-brand-gradient transition-all duration-500 shadow-xl"
                >
                  <span>{hero.primaryCtaLabel || 'Start Building Your Website'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/templates"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 transition"
                >
                  <span>{hero.secondaryCtaLabel || 'Explore 12 Templates'}</span>
                </Link>
              </motion.div>
            </motion.div>

            <div className="text-xs text-slate-400 pt-1">
              Already built with us?{' '}
              <Link to="/client/login" className="text-cyan-300 font-semibold hover:underline">
                Website Owner Login →
              </Link>
              {' '}· Need bespoke development?{' '}
              <Link to="/contact" className="text-slate-300 hover:text-white underline">
                Request Custom Quote
              </Link>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.48, duration: 0.6 }}
              className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300"
            >
              {(hero.highlights || []).map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  {item}
                </span>
              ))}
            </motion.div>
          </motion.div>

          <div className="lg:col-span-6">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* ANIMATED CAPABILITIES MARQUEE */}
      <TechMarquee />

      {/* 2. ANIMATED STATISTICS BAR */}
      <section className="bg-[#0B1224] border-b border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.id || stat.label}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.09, duration: 0.45 }}
              whileHover={{ y: -4, borderColor: 'rgba(6, 182, 212, 0.45)' }}
              className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 text-center sm:text-left transition-colors"
            >
              <p className="font-display text-3xl sm:text-4xl font-bold text-gradient">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="font-semibold text-white text-sm sm:text-base mt-1">{stat.label}</p>
              {stat.helper && <p className="text-xs text-slate-400 mt-1">{stat.helper}</p>}
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. WHY CHOOSE VARAM WEBTECH (Light Surface Strategic Contrast) */}
      <section className="bg-surface text-navy-900 py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              The VarAm Advantage
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 tracking-tight">
              Why Growing Businesses Choose VarAm WebTech
            </h2>
            <p className="mt-3 text-slate-600 text-base sm:text-lg">
              We combine agency-grade design, clean software engineering, and measurable conversion strategy.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyUs.map((item, idx) => (
              <motion.div
                key={item.id || item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group p-6 rounded-2xl bg-white border border-slate-200/80 shadow-lg shadow-slate-200/50 hover:border-blue-500/40 hover:shadow-xl transition-all"
              >
                <motion.div
                  whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
                  transition={{ duration: 0.4 }}
                  className="w-12 h-12 rounded-xl bg-brand-gradient text-white flex items-center justify-center shadow-md"
                >
                  <IconResolver name={item.icon} className="w-6 h-6" />
                </motion.div>
                <h3 className="font-display text-lg font-bold mt-5 text-[#080D1C]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SERVICES SHOWCASE (Dark Navy) */}
      <section className="bg-navy-900 py-20 lg:py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                What We Build
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
                Specialized Web Development Services
              </h2>
              <p className="mt-3 text-slate-400 text-base sm:text-lg">
                Tailored digital platforms for e-commerce brands, gyms, corporates, restaurants, educators, and personal creators.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-white transition"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeServices.map((srv, idx) => (
              <motion.div
                key={srv.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: idx * 0.07, duration: 0.45 }}
                whileHover={{ y: -8, borderColor: 'rgba(59, 130, 246, 0.55)' }}
                className="group p-6 rounded-2xl bg-[#0F172A]/85 border border-white/10 transition-all flex flex-col justify-between shadow-lg hover:shadow-2xl hover:shadow-blue-950/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-600/15 border border-blue-500/30 text-cyan-300 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <IconResolver name={srv.icon} className="w-6 h-6" />
                    </div>
                    {srv.startingPrice && (
                      <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-white/5 text-slate-300 border border-white/10">
                        {srv.startingPrice}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mt-5">
                    {srv.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    {srv.tagline || srv.description}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {(srv.features || []).slice(0, 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                  <Link
                    to={`/services/${srv.slug}`}
                    className="text-xs font-semibold text-slate-300 hover:text-white transition"
                  >
                    Explore Details →
                  </Link>
                  <Link
                    to={`/contact?service=${encodeURIComponent(srv.title)}`}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-xs font-semibold border border-blue-500/30 transition"
                  >
                    Enquire Now
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURED SAMPLE CONCEPT PORTFOLIO */}
      <section className="bg-[#0B1224] py-20 lg:py-24 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Interactive Concept Showcase
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
                Featured Sample Website Concepts
              </h2>
              <p className="mt-3 text-slate-400 text-sm sm:text-base">
                Explore interactive demonstration concepts built by VarAm WebTech across key industries. Click any build to test the live interactive UI.
              </p>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-white transition"
            >
              <Layers className="w-4 h-4 text-cyan-400" />
              All 6 Industry Demos
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPortfolio.map((project) => (
              <PortfolioCard
                key={project.id}
                project={project}
                onOpenDemo={setActiveDemo}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. 9-STEP DEVELOPMENT PROCESS (Light Surface) */}
      <section className="bg-surface text-navy-900 py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
                Transparent Delivery
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Our 9-Step Development Process
              </h2>
              <p className="mt-3 text-slate-600">
                Structured milestones from your first enquiry to post-launch growth support.
              </p>
            </div>
            <Link
              to="/process"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5"
            >
              Detailed Process Guide
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {processSteps.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-400/50 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                    STEP {String(step.step).padStart(2, '0')}
                  </span>
                  {step.deliverable && (
                    <span className="text-[11px] font-medium text-slate-500">
                      {step.deliverable}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-[#080D1C]">{step.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PACKAGES / PRICING */}
      {packages.length > 0 && (
        <section className="bg-navy-900 py-20 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                Lifetime Builder Plans
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
                Choose Your Website Builder Package
              </h2>
              <p className="mt-3 text-slate-400">
                Pick a package for self-serve instant setup across 12 domains, or contact us for custom enterprise workflows.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {packages.map((pkg, idx) => (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ delay: idx * 0.08 }}
                  whileHover={{ y: -8 }}
                  className={`p-7 rounded-2xl flex flex-col justify-between transition-all ${
                    pkg.highlighted
                      ? 'bg-gradient-to-b from-blue-600/20 via-[#0F172A] to-[#0F172A] border-2 border-blue-500/60 shadow-2xl shadow-blue-900/30'
                      : 'bg-[#0F172A]/80 border border-white/10 hover:border-white/25'
                  }`}
                >
                  <div>
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-cyan-300">
                      {pkg.badge}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-white mt-4">{pkg.name}</h3>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-display text-4xl font-bold text-white">{pkg.price}</span>
                      <span className="text-xs text-slate-400">{pkg.billingNote}</span>
                    </div>
                    <p className="mt-3 text-sm text-slate-400">{pkg.description}</p>
                    <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                      {(pkg.features || []).map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={`/client/register?packageId=${encodeURIComponent(pkg.id)}`}
                    className={`mt-8 w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition ${
                      pkg.highlighted
                        ? 'cta-shimmer bg-brand-gradient text-white shadow-lg'
                        : 'bg-white/5 hover:bg-white/10 text-white border border-white/15'
                    }`}
                  >
                    Start With This Package
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. TESTIMONIALS */}
      <section className="bg-[#0B1224] py-20 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Partner Feedback
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Trusted For Craft, Speed & Clarity
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeTestimonials.map((t, idx) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                whileHover={{ y: -5 }}
                className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-violet-400/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-amber-400">
                      {Array.from({ length: Number(t.rating) || 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-slate-600" />
                  </div>
                  <p className="mt-4 text-sm text-slate-300 leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/10">
                  <p className="font-semibold text-white text-sm">{t.clientName}</p>
                  <p className="text-xs text-slate-400">
                    {t.role} · {t.company}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS (Light Surface) */}
      <section className="bg-surface text-navy-900 py-20 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Common Questions
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {activeFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-semibold text-base text-[#080D1C] hover:bg-slate-50 transition"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL ENQUIRY CTA */}
      <section className="relative overflow-hidden bg-navy-900 py-20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-violet-600/20 to-cyan-500/20 pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
            {footer.ctaTitle}
          </h2>
          <p className="mt-4 text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">
            {footer.ctaSubtitle}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/client/register"
              className="cta-shimmer inline-flex items-center gap-2 px-7 py-4 rounded-xl font-semibold text-white bg-brand-gradient shadow-xl hover:scale-[1.02] transition-transform"
            >
              Create Your Website
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/templates"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/15 transition"
            >
              Browse 12 Industry Templates
            </Link>
            <Link
              to="/client/login"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-semibold text-cyan-300 bg-white/5 hover:bg-white/10 border border-cyan-500/30 transition"
            >
              Website Owner Login
            </Link>
          </div>
        </div>
      </section>

      <DemoPreviewModal project={activeDemo} onClose={() => setActiveDemo(null)} />
    </>
  );
}
