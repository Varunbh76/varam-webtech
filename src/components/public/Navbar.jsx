import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { BrandLogo } from '../common/BrandLogo';
import { useSiteData } from '../../context/SiteDataContext';

export function Navbar() {
  const { siteData } = useSiteData();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const branding = siteData.settings?.branding || {};
  const navLinks = siteData.content?.navigation || [];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#080D1C]/95 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-black/30 py-3'
          : 'bg-[#080D1C]/75 backdrop-blur-md py-4'
      }`}
    >
      {/* Top Reading / Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-brand-gradient z-[60]"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link to="/" aria-label="VarAm WebTech Home" className="focus:outline-none">
          <BrandLogo
            companyName={branding.companyName}
            tagline={branding.tagline}
            logoUrl={branding.logoUrl}
            variant="dark"
            size="md"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-md">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-gradient text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/templates"
            className={({ isActive }) =>
              `px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-gradient text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`
            }
          >
            Templates
          </NavLink>
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link
            to="/client/login"
            className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-cyan-200 transition whitespace-nowrap"
          >
            Website Owner Login
          </Link>
          <Link
            to="/client/register"
            className="cta-shimmer group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-brand-gradient transition-all duration-500 shadow-lg whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>Create Website</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden bg-[#080D1C]/95 border-b border-white/10 backdrop-blur-2xl"
          >
            <div className="px-4 py-5 space-y-2">
              {navLinks.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `block px-4 py-3 rounded-xl text-base font-medium transition ${
                      isActive
                        ? 'bg-blue-600/20 text-cyan-300 border border-blue-500/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/templates"
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-xl text-base font-medium transition ${
                    isActive
                      ? 'bg-blue-600/20 text-cyan-300 border border-blue-500/30'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                Templates
              </NavLink>
              <NavLink
                to="/client/login"
                className="block px-4 py-3 rounded-xl text-base font-medium text-cyan-300 bg-white/5 hover:bg-white/10 transition"
              >
                Website Owner Login
              </NavLink>
              <Link
                to="/client/register"
                className="mt-3 flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-blue-600 to-violet-600 shadow-lg"
              >
                <Sparkles className="w-4 h-4" />
                <span>Create Your Website</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
