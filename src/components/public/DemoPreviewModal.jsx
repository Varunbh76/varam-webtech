import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Check, Dumbbell, Building2, Utensils, GraduationCap, User, ArrowRight, Info } from 'lucide-react';

export function DemoPreviewModal({ project, onClose }) {
  const [cart, setCart] = useState([]);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [menuFilter, setMenuFilter] = useState('All');
  const [bookedMsg, setBookedMsg] = useState('');

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const cfg = project.demoConfig || {};
  const demoType = project.demoType || 'generic';

  const toggleCartItem = (item) => {
    setCart((prev) =>
      prev.find((i) => i.name === item.name)
        ? prev.filter((i) => i.name !== item.name)
        : [...prev, item]
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0B1224] border border-white/15 shadow-2xl overflow-hidden text-white"
        >
        {/* Top Browser Bar */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#080D1C] border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="ml-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Sample Concept Demo
            </span>
          </div>
          <div className="hidden md:block text-xs font-mono text-slate-400">
            preview.varamwebtech.in/{project.slug}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
            aria-label="Close demo preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Transparency Banner */}
        <div className="px-5 py-2.5 bg-blue-600/15 border-b border-blue-500/25 flex items-center gap-2 text-xs text-blue-200">
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong>Concept Demonstration:</strong> This is an interactive sample build by VarAm WebTech to showcase layout, UX, and functionality for the <strong>{project.category}</strong> industry.
          </span>
        </div>

        {/* Interactive Demo Stage */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 space-y-6">
          {project.imageUrl ? (
            <div className="rounded-xl overflow-hidden border border-white/10">
              <img
                src={project.imageUrl}
                alt={project.projectName}
                className="w-full max-h-80 object-cover"
              />
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                {cfg.brand || project.projectName}
              </p>
              <h3 className="font-display text-2xl font-bold mt-1">{project.projectName}</h3>
              <p className="text-sm text-slate-300 mt-1">{cfg.subtitle || project.description}</p>
            </div>
            <Link
              to={`/contact?websiteType=${encodeURIComponent(project.category)}`}
              onClick={onClose}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-sm font-semibold text-white hover:opacity-95 transition"
            >
              Build Similar Site
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Demo Type: E-Commerce */}
          {demoType === 'ecommerce' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-blue-400" />
                  Interactive Storefront Preview
                </h4>
                <div className="px-3 py-1 rounded-lg bg-blue-600/20 border border-blue-500/30 text-xs font-mono text-cyan-300">
                  Cart: {cart.length} items (${cart.reduce((s, i) => s + i.price, 0)})
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(cfg.items || []).map((item) => {
                  const inCart = cart.some((i) => i.name === item.name);
                  return (
                    <div
                      key={item.name}
                      className="p-4 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                          {item.tag}
                        </span>
                        <h5 className="font-semibold text-white mt-3">{item.name}</h5>
                        <p className="font-mono text-lg font-bold text-blue-400 mt-1">${item.price}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCartItem(item)}
                        className={`mt-4 w-full py-2 rounded-lg text-xs font-semibold transition ${
                          inCart
                            ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/40'
                            : 'bg-blue-600 hover:bg-blue-500 text-white'
                        }`}
                      >
                        {inCart ? 'Added to Cart ✓' : 'Add to Cart'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Demo Type: Gym */}
          {demoType === 'gym' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-cyan-400" />
                  Membership Plan Switcher
                </h4>
                <button
                  type="button"
                  onClick={() => setAnnualBilling((v) => !v)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-cyan-300"
                >
                  Billing: {annualBilling ? 'Annual (Save 20%)' : 'Monthly'} — Click to Toggle
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(cfg.plans || []).map((plan) => (
                  <div
                    key={plan.name}
                    className="p-5 rounded-xl bg-white/[0.04] border border-white/10 space-y-3"
                  >
                    <h5 className="font-display font-bold text-lg">{plan.name}</h5>
                    <p className="font-mono text-2xl font-bold text-cyan-300">
                      ${annualBilling ? plan.annual : plan.monthly}
                      <span className="text-xs text-slate-400 font-normal"> / month</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {plan.perks.map((p) => (
                        <li key={p} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          {p}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => setBookedMsg(`Sample trial booking triggered for ${plan.name}!`)}
                      className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold"
                    >
                      Claim 7-Day Trial
                    </button>
                  </div>
                ))}
              </div>
              {bookedMsg && (
                <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
                  {bookedMsg}
                </p>
              )}
            </div>
          )}

          {/* Demo Type: Corporate */}
          {demoType === 'corporate' && (
            <div className="space-y-4">
              <h4 className="font-semibold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-violet-400" />
                Executive Impact Dashboard Preview
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(cfg.metrics || []).map((m) => (
                  <div key={m.label} className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                    <p className="text-xs text-slate-400">{m.label}</p>
                    <p className="font-display text-2xl font-bold text-violet-300 mt-1">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Demo Type: Restaurant */}
          {demoType === 'restaurant' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-amber-400" />
                  Interactive Menu & Table Preview
                </h4>
                <div className="flex gap-1.5">
                  {['All', 'Starters', 'Mains', 'Desserts'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setMenuFilter(c)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                        menuFilter === c ? 'bg-amber-500 text-black' : 'bg-white/5 text-slate-300'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(cfg.menu || [])
                  .filter((d) => menuFilter === 'All' || d.course === menuFilter)
                  .map((dish) => (
                    <div key={dish.name} className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        {dish.tag}
                      </span>
                      <h5 className="font-semibold text-white mt-2">{dish.name}</h5>
                      <p className="font-mono text-sm text-amber-300 mt-1">{dish.price}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Demo Type: Education */}
          {demoType === 'education' && (
            <div className="space-y-4">
              <h4 className="font-semibold text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-400" />
                Cohort Admissions Preview
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(cfg.courses || []).map((course) => (
                  <div key={course.title} className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      {course.seats}
                    </span>
                    <h5 className="font-semibold text-white mt-2">{course.title}</h5>
                    <p className="text-xs text-slate-400 mt-1">Duration: {course.duration}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Demo Type: Personal Portfolio or Generic */}
          {(demoType === 'portfolio' || !['ecommerce', 'gym', 'corporate', 'restaurant', 'education'].includes(demoType)) && (
            <div className="space-y-4">
              <h4 className="font-semibold text-white flex items-center gap-2">
                <User className="w-4 h-4 text-blue-400" />
                Interactive Capability Showcase
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">{project.description}</p>
              {Array.isArray(cfg.skills) && (
                <div className="flex flex-wrap gap-2">
                  {cfg.skills.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-xs font-medium text-blue-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tech Stack Tags */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Technologies demonstrated:</span>
            {(project.technologies || []).map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-mono text-slate-300"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
