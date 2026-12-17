import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Phone,
  Mail,
  MapPin,
  Clock,
  Check,
  Send,
  MessageCircle,
  ExternalLink,
  Plus,
  Minus,
  X,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Twitter,
  Sparkles,
  Calendar,
  Award,
  Layers,
  Menu,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUp,
} from 'lucide-react';
import { IconResolver } from '../common/IconResolver';
import { CATEGORY_CONFIG_SCHEMAS, FONT_PAIRS } from '../../data/builderTemplates';
import { apiClient } from '../../services/apiClient';

function toYoutubeEmbed(url = '') {
  if (!url) return '';
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  return '';
}

export function TenantSiteRenderer({
  config,
  tenantId = '',
  isPreview = false,
  selectedSectionId = null,
  onSelectSection = null,
  activePageKey = 'home',
  onNavigatePage = null,
}) {
  const rootRef = useRef(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProductCat, setSelectedProductCat] = useState('All');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState(null);

  // Public contact form state
  const [formState, setFormState] = useState({
    visitorName: '',
    email: '',
    mobile: '',
    businessName: '',
    subject: '',
    description: '',
    _hp: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState('');
  const [submitError, setSubmitError] = useState('');

  if (!config) return null;

  const info = config.businessInfo || {};
  const hero = config.hero || {};
  const about = config.about || {};
  const theme = config.theme || {};
  const palette = theme.palette || {
    primary: '#2563EB',
    secondary: '#7C3AED',
    accent: '#06B6D4',
    bg: '#080D1C',
    surface: '#0F172A',
    text: '#F8FAFC',
    mode: 'dark',
  };
  const isLight = palette.mode === 'light';
  const mutedText = isLight ? '#475569' : '#94A3B8';
  const borderColor = isLight ? 'rgba(15,23,42,0.1)' : 'rgba(255,255,255,0.1)';
  const fontPair = FONT_PAIRS.find((f) => f.id === theme.fontPairId) || FONT_PAIRS[0];
  const categorySchema = CATEGORY_CONFIG_SCHEMAS[config.category] || { enableCart: false };

  const enabledPages = useMemo(
    () =>
      (config.pages || [])
        .filter((p) => p.isEnabled !== false)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)),
    [config.pages]
  );

  const visibleSections = useMemo(() => {
    const rank = (s) => (s.type === 'header' ? -1000 : s.type === 'footer' ? 999999 : s.displayOrder || 0);
    return (config.sections || [])
      .filter((s) => s.isVisible !== false)
      .sort((a, b) => rank(a) - rank(b));
  }, [config.sections]);

  const products = config.products || [];
  const productCategories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category).filter(Boolean));
    (config.categorySpecific?.categories || []).forEach((c) => cats.add(c));
    return ['All', ...Array.from(cats)];
  }, [products, config.categorySpecific?.categories]);

  const filteredProducts =
    selectedProductCat === 'All'
      ? products
      : products.filter((p) => p.category === selectedProductCat);

  const addToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx === -1) return [...prev, { ...item, qty: 1 }];
      const next = [...prev];
      next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
      return next;
    });
    setCartOpen(true);
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const nameClean = String(formState.visitorName || '').trim();
    const emailClean = String(formState.email || '').trim().toLowerCase();
    const mobileClean = String(formState.mobile || '').trim();
    const descClean = String(formState.description || '').trim();

    if (nameClean.length < 2) {
      setSubmitError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(mobileClean)) {
      setSubmitError('Please enter a valid 7–20 digit mobile number.');
      return;
    }
    if (descClean.length < 10) {
      setSubmitError('Please share enquiry details (at least 10 characters).');
      return;
    }

    if (isPreview) {
      setSubmittedId('PREVIEW-OK');
      return;
    }
    setSubmitting(true);
    try {
      const cartSummary =
        cart.length > 0
          ? `\n\nRequested Cart Items:\n${cart.map((c) => `- ${c.name} (${c.price}) x ${c.qty}`).join('\n')}`
          : '';
      const res = await apiClient.createClientEnquiry(tenantId, info.slug, {
        ...formState,
        subject: formState.subject || (cart.length ? 'Order / Product Enquiry' : 'Website Enquiry'),
        description: `${formState.description}${cartSummary}`,
        sourceType: cart.length ? 'order' : 'contact',
        cartItems: cart.map((c) => ({ id: c.id, name: c.name, price: c.price, qty: c.qty })),
      });
      setSubmittedId(res.enquiryId || 'SUBMITTED');
      setFormState({
        visitorName: '',
        email: '',
        mobile: '',
        businessName: '',
        subject: '',
        description: '',
        _hp: '',
      });
      setCart([]);
      setCartOpen(false);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getSpacingClass = (spacing) => {
    if (spacing === 'compact') return 'py-10 sm:py-12 px-4 sm:px-8';
    if (spacing === 'spacious') return 'py-16 sm:py-24 px-4 sm:px-8';
    return 'py-14 sm:py-18 px-4 sm:px-8';
  };

  const renderSectionHeading = (eyebrow, title, centered = false) => (
    <div className={centered ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      <div
        className={`inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em] ${
          centered ? 'justify-center' : ''
        }`}
        style={{ color: palette.accent || palette.primary }}
      >
        <span
          className="w-6 h-0.5 rounded-full shrink-0"
          style={{ backgroundColor: palette.primary }}
        />
        <span>{eyebrow}</span>
      </div>
      <h2
        style={{ fontFamily: `"${fontPair.heading}", sans-serif` }}
        className="text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold tracking-tight leading-tight mt-2"
      >
        {title}
      </h2>
    </div>
  );

  const getBgStyle = (sec, index = 0) => {
    if (sec.bgStyle === 'gradient') {
      return {
        background: `radial-gradient(circle at top right, ${palette.primary}18, transparent 55%), ${palette.bg}`,
      };
    }
    if (sec.bgStyle === 'grid') {
      return {
        backgroundColor: palette.surface,
        backgroundImage: `linear-gradient(${borderColor} 1px, transparent 1px), linear-gradient(90deg, ${borderColor} 1px, transparent 1px)`,
        backgroundSize: '36px 36px',
      };
    }
    const isAltSurface = sec.type !== 'header' && sec.type !== 'hero' && sec.type !== 'footer' && index % 2 === 1;
    return {
      backgroundColor: isAltSurface
        ? isLight
          ? '#F8FAFC'
          : palette.surface
        : palette.bg,
    };
  };

  const wrapSection = (sec, children, index = 0) => {
    const isSelected = isPreview && selectedSectionId === sec.id;
    const animMode = sec.animation || 'smooth';
    const skipScrollReveal = sec.type === 'header' || sec.type === 'footer' || animMode === 'none';

    const motionProps = skipScrollReveal
      ? {}
      : animMode === 'minimal'
      ? {
          initial: { opacity: 0 },
          ...(isPreview
            ? { animate: { opacity: 1 }, transition: { duration: 0.35 } }
            : { whileInView: { opacity: 1 }, viewport: { once: true, amount: 0.08 }, transition: { duration: 0.35 } }),
        }
      : animMode === 'cyber'
      ? {
          initial: { opacity: 0, y: 28, scale: 0.975 },
          ...(isPreview
            ? { animate: { opacity: 1, y: 0, scale: 1 }, transition: { type: 'spring', stiffness: 120, damping: 18, delay: Math.min(index * 0.04, 0.25) } }
            : { whileInView: { opacity: 1, y: 0, scale: 1 }, viewport: { once: true, amount: 0.08 }, transition: { type: 'spring', stiffness: 120, damping: 18 } }),
        }
      : {
          initial: { opacity: 0, y: 22 },
          ...(isPreview
            ? { animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(index * 0.04, 0.25) } }
            : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.08 }, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } }),
        };

    return (
      <motion.section
        key={sec.id}
        id={`section-${sec.type}`}
        {...motionProps}
        onClick={(e) => {
          if (isPreview && onSelectSection) {
            e.stopPropagation();
            onSelectSection(sec.id);
          }
        }}
        style={{
          ...getBgStyle(sec, index),
          borderBottom: `1px solid ${borderColor}`,
        }}
        className={`relative ${sec.type !== 'header' ? 'overflow-x-clip' : ''} ${
          isPreview ? 'cursor-pointer group' : ''
        } ${isSelected ? 'ring-2 ring-cyan-400 ring-inset' : ''}`}
      >
        {isPreview && (
          <div
            className={`absolute top-2 right-2 z-20 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition ${
              isSelected
                ? 'bg-cyan-400 text-slate-950 opacity-100'
                : 'bg-black/70 text-white opacity-0 group-hover:opacity-100'
            }`}
          >
            {sec.title}
          </div>
        )}
        {children}
      </motion.section>
    );
  };

  const whatsappHref = info.whatsappNumber
    ? `https://wa.me/${String(info.whatsappNumber).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
        `Hi ${info.businessName}, I visited your website and would like to enquire.`
      )}`
    : null;

  const socials = [
    { key: 'instagram', icon: Instagram, label: 'Instagram' },
    { key: 'facebook', icon: Facebook, label: 'Facebook' },
    { key: 'linkedin', icon: Linkedin, label: 'LinkedIn' },
    { key: 'youtube', icon: Youtube, label: 'YouTube' },
    { key: 'x', icon: Twitter, label: 'X' },
  ].filter((s) => info.socialLinks?.[s.key]);

  const scrollToSection = (pageKey) => {
    setMobileMenuOpen(false);
    if (onNavigatePage) onNavigatePage(pageKey);
    const map = {
      home: 'hero',
      about: 'about',
      offerings: (config.products || []).length ? 'products' : 'services',
      gallery: 'gallery',
      contact: 'contact',
    };
    const el = rootRef.current?.querySelector(`#section-${map[pageKey] || pageKey}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const videoEmbedUrl = toYoutubeEmbed(info.videoUrl);

  return (
    <div
      ref={rootRef}
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        fontFamily: `"${fontPair.body}", system-ui, sans-serif`,
      }}
      className="min-h-full relative selection:bg-blue-500/30"
    >
      {config.seo?.customCss && <style>{config.seo.customCss}</style>}
      {visibleSections.map((sec, secIdx) => {
        if (sec.type === 'header') {
          const hStyle = theme.headerStyle || 'classic';
          return wrapSection(
            sec,
            <header
              style={{
                backgroundColor: isLight ? 'rgba(255,255,255,0.96)' : palette.surface,
                borderColor,
              }}
              className="sticky top-0 z-30 backdrop-blur-md border-b shadow-sm"
            >
              {hStyle === 'institutional' && (info.phone || info.email || info.workingHours) && (
                <div style={{ backgroundColor: palette.primary }} className="text-white text-[11px] px-4 sm:px-8 py-1.5">
                  <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <span className="truncate max-w-full sm:max-w-md">{info.workingHours || info.tagline}</span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-white/95">
                      {info.phone && (
                        <a
                          href={`tel:${String(info.phone).replace(/[^0-9+]/g, '')}`}
                          target={isPreview ? '_top' : undefined}
                          onClick={(e) => e.stopPropagation()}
                          className="whitespace-nowrap hover:underline"
                        >
                          {info.phone}
                        </a>
                      )}
                      {info.email && (
                        <a
                          href={`mailto:${String(info.email).trim()}`}
                          target={isPreview ? '_top' : undefined}
                          onClick={(e) => e.stopPropagation()}
                          className="hidden sm:inline truncate hover:underline"
                        >
                          {info.email}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <div className={`px-4 sm:px-8 ${hStyle === 'compact' ? 'py-2.5' : 'py-3.5'}`}>
                <div className={`max-w-7xl mx-auto flex ${hStyle === 'centered' ? 'flex-col items-center gap-3' : 'items-center justify-between gap-3 sm:gap-5'}`}>
                  <div className="flex items-center gap-3 min-w-0">
                    {info.logoUrl ? (
                      <img
                        src={info.logoUrl}
                        alt={info.businessName}
                        className="w-10 h-10 rounded-xl object-contain bg-white/10 p-1 shrink-0"
                      />
                    ) : (
                      <div
                        style={{
                          background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                        }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-sm shrink-0"
                      >
                        {(info.businessName || 'V').slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div
                        style={{ fontFamily: `"${fontPair.heading}", sans-serif` }}
                        className="font-extrabold text-sm sm:text-base lg:text-lg truncate"
                      >
                        {info.businessName || 'Your Business'}
                      </div>
                      {info.tagline && (
                        <p style={{ color: mutedText }} className="hidden sm:block text-[11px] truncate max-w-[260px]">
                          {info.tagline}
                        </p>
                      )}
                    </div>
                  </div>

                  <nav className="hidden lg:flex items-center gap-1">
                    {enabledPages.map((pg) => (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          scrollToSection(pg.pageKey);
                        }}
                        style={
                          activePageKey === pg.pageKey
                            ? { backgroundColor: `${palette.primary}15`, color: palette.primary }
                            : { color: mutedText }
                        }
                        className="px-3.5 py-2 rounded-full text-xs font-semibold hover:opacity-90 transition whitespace-nowrap"
                      >
                        {pg.title}
                      </button>
                    ))}
                  </nav>

                  <div className="flex items-center gap-2 shrink-0">
                    {categorySchema.enableCart && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCartOpen(true);
                        }}
                        style={{ backgroundColor: `${palette.primary}18`, color: palette.primary }}
                        className="relative px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>{cart.reduce((s, x) => s + x.qty, 0)}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollToSection('contact');
                      }}
                      style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                      }}
                      className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-md hover:shadow-lg hover:brightness-105 transition whitespace-nowrap"
                    >
                      {hero.ctaPrimary || 'Enquire Now'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMobileMenuOpen((v) => !v);
                      }}
                      className="lg:hidden p-2 rounded-xl border"
                      style={{ borderColor }}
                      aria-label="Menu"
                    >
                      {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {mobileMenuOpen && (
                <div className="lg:hidden px-4 sm:px-8 pb-4 pt-3 border-t flex flex-wrap items-center gap-2" style={{ borderColor }}>
                  {enabledPages.map((pg) => (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollToSection(pg.pageKey);
                      }}
                      style={{
                        backgroundColor: activePageKey === pg.pageKey ? palette.primary : `${palette.primary}12`,
                        color: activePageKey === pg.pageKey ? '#ffffff' : palette.text,
                      }}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold transition"
                    >
                      {pg.title}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      scrollToSection('contact');
                    }}
                    style={{
                      background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                    }}
                    className="px-4 py-1.5 rounded-full text-xs font-bold text-white ml-auto"
                  >
                    {hero.ctaPrimary || 'Enquire Now'}
                  </button>
                </div>
              )}
            </header>,
            secIdx
          );
        }

        if (sec.type === 'hero') {
          const activeSlides = (config.heroSlides || []).filter((sl) => sl.isActive !== false);
          const hasSlides = activeSlides.length > 0;
          const activeSlide = hasSlides ? activeSlides[slideIdx % activeSlides.length] : null;
          const slideTitle = activeSlide?.title || hero.headline || info.businessName;
          const slideSub = activeSlide?.subtitle || hero.subtext || info.description;
          const slideImg = activeSlide?.imageUrl || hero.heroImageUrl;
          const slideBtn = activeSlide?.buttonText || hero.ctaPrimary || 'Get Started';

          return wrapSection(
            sec,
            <div className={`relative max-w-7xl mx-auto ${getSpacingClass(sec.spacing)}`}>
              {sec.animation !== 'none' && (
                <div
                  style={{
                    background: `radial-gradient(circle, ${palette.primary}22 0%, ${palette.secondary}14 45%, transparent 72%)`,
                  }}
                  className="aurora-glow pointer-events-none absolute -top-12 -right-12 w-72 h-72 rounded-full blur-3xl"
                />
              )}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide?.id || `hero-${slideIdx}`}
                  initial={sec.animation === 'none' ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={sec.animation === 'none' ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative z-10 grid ${sec.layoutVariant === 'centered' ? 'text-center max-w-3xl mx-auto' : 'lg:grid-cols-12'} gap-10 items-center`}
                >
                  <div className={sec.layoutVariant === 'centered' ? 'space-y-5' : 'lg:col-span-7 space-y-5'}>
                    {hero.badge && (
                      <div
                        style={{ color: palette.accent || palette.primary }}
                        className={`inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] ${
                          sec.layoutVariant === 'centered' ? 'justify-center' : ''
                        }`}
                      >
                        <span className="w-6 h-0.5 rounded-full" style={{ backgroundColor: palette.primary }} />
                        <span>{hero.badge}</span>
                      </div>
                    )}
                    <h1
                      style={{ fontFamily: `"${fontPair.heading}", sans-serif` }}
                      className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.12] tracking-tight"
                    >
                      {slideTitle}
                    </h1>
                    <p style={{ color: mutedText }} className="text-sm sm:text-base leading-relaxed max-w-xl">
                      {slideSub}
                    </p>
                    <div className={`flex flex-wrap gap-3 pt-2 ${sec.layoutVariant === 'centered' ? 'justify-center' : ''}`}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          scrollToSection('contact');
                        }}
                        style={{
                          background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                        }}
                        className="cta-shimmer px-6 py-3 rounded-full text-sm font-bold text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition"
                      >
                        {slideBtn}
                      </button>
                      {hero.ctaSecondary && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            scrollToSection('offerings');
                          }}
                          style={{ borderColor, color: palette.text }}
                          className="px-6 py-3 rounded-full text-sm font-bold border hover:opacity-85 transition"
                        >
                          {hero.ctaSecondary}
                        </button>
                      )}
                    </div>

                    {activeSlides.length > 1 && (
                      <div className={`flex items-center gap-2 pt-3 ${sec.layoutVariant === 'centered' ? 'justify-center' : ''}`}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlideIdx((i) => (i - 1 + activeSlides.length) % activeSlides.length);
                          }}
                          style={{ borderColor }}
                          className="p-2 rounded-full border hover:opacity-80 transition"
                          aria-label="Previous slide"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        {activeSlides.map((sl, i) => (
                          <button
                            key={sl.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSlideIdx(i);
                            }}
                            style={{
                              backgroundColor: i === slideIdx % activeSlides.length ? palette.primary : borderColor,
                            }}
                            className="h-2 rounded-full transition-all"
                            aria-label={`Slide ${i + 1}`}
                          >
                            <span className={i === slideIdx % activeSlides.length ? 'block w-7 h-2' : 'block w-2 h-2'} />
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlideIdx((i) => (i + 1) % activeSlides.length);
                          }}
                          style={{ borderColor }}
                          className="p-2 rounded-full border hover:opacity-80 transition"
                          aria-label="Next slide"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {sec.layoutVariant !== 'centered' && (
                    <motion.div
                      whileHover={sec.animation === 'none' ? undefined : { y: -4, scale: 1.01 }}
                      transition={{ duration: 0.35 }}
                      className="lg:col-span-5"
                    >
                      {slideImg ? (
                        <div className="rounded-3xl overflow-hidden border shadow-2xl" style={{ borderColor }}>
                          <img
                            src={slideImg}
                            alt={slideTitle}
                            className="w-full h-64 sm:h-80 lg:h-[340px] object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          style={{
                            background: `linear-gradient(135deg, ${palette.primary}18, ${palette.secondary}22)`,
                            borderColor,
                          }}
                          className="h-64 sm:h-72 rounded-3xl border p-7 flex flex-col justify-between shadow-lg"
                        >
                          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: palette.primary }}>
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: palette.primary }} />
                            {config.category}
                          </div>
                          <div>
                            <div style={{ fontFamily: `"${fontPair.heading}", sans-serif` }} className="text-2xl font-extrabold">
                              {info.businessName}
                            </div>
                            <p className="text-xs mt-1.5" style={{ color: mutedText }}>{info.address || info.tagline}</p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'stats') {
          const stats = config.stats || [];
          const accentTiles = ['#4F46E5', '#0D9488', '#D97706', '#E11D48'];
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing || 'compact')}`}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
                {stats.map((st, idx) => {
                  const useVibrant = sec.layoutVariant === 'cards';
                  const tileColor = accentTiles[idx % accentTiles.length];
                  return (
                    <div
                      key={st.id}
                      style={
                        useVibrant
                          ? { backgroundColor: tileColor, borderColor: 'transparent', color: '#ffffff' }
                          : { backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }
                      }
                      className="p-5 sm:p-6 rounded-2xl border shadow-sm hover:shadow-md transition text-center"
                    >
                      <div
                        style={{
                          color: useVibrant ? '#ffffff' : palette.primary,
                          fontFamily: `"${fontPair.heading}", sans-serif`,
                        }}
                        className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                      >
                        {st.value}
                      </div>
                      <div
                        style={{ color: useVibrant ? 'rgba(255,255,255,0.9)' : mutedText }}
                        className="text-xs font-semibold mt-1.5"
                      >
                        {st.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'faq') {
          const faqs = config.faqs || [];
          return wrapSection(
            sec,
            <div className={`max-w-4xl mx-auto ${getSpacingClass(sec.spacing)} space-y-6`}>
              {renderSectionHeading(sec.eyebrow || 'Questions', sec.title || 'Frequently Asked Questions', true)}
              <div className="space-y-3">
                {faqs.map((fq) => {
                  const open = openFaqId === fq.id;
                  return (
                    <div key={fq.id} style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }} className="rounded-2xl border shadow-sm overflow-hidden">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenFaqId(open ? null : fq.id);
                        }}
                        className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left font-bold text-sm"
                      >
                        <span>{fq.question}</span>
                        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <div style={{ color: mutedText }} className="px-5 sm:px-6 pb-4 text-xs sm:text-sm leading-relaxed">
                          {fq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'cta') {
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing || 'compact')}`}>
              <div
                style={{
                  background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                }}
                className="p-8 sm:p-12 rounded-3xl text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl"
              >
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-white/85">
                    <span className="w-5 h-0.5 rounded-full bg-white/70" />
                    <span>{sec.eyebrow || 'Ready to Start?'}</span>
                  </div>
                  <h2 style={{ fontFamily: `"${fontPair.heading}", sans-serif` }} className="text-2xl sm:text-3xl font-extrabold">
                    {sec.title || `Connect With ${info.businessName}`}
                  </h2>
                  {sec.subtitle && <p className="text-xs sm:text-sm text-white/90">{sec.subtitle}</p>}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    scrollToSection('contact');
                  }}
                  className="px-7 py-3.5 rounded-full bg-white text-slate-900 font-bold text-sm shadow-lg hover:shadow-xl hover:opacity-95 transition shrink-0"
                >
                  {sec.buttonText || hero.ctaPrimary || 'Send Enquiry'}
                </button>
              </div>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'about') {
          const departments = config.categorySpecific?.departments || [];
          const experience = config.categorySpecific?.experience || [];
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing)} space-y-12`}>
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-5 relative pb-5">
                  {videoEmbedUrl ? (
                    <div className="aspect-video rounded-3xl overflow-hidden border shadow-xl" style={{ borderColor }}>
                      <iframe
                        src={videoEmbedUrl}
                        title="Business Showcase Video"
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  ) : about.imageUrl ? (
                    <img
                      src={about.imageUrl}
                      alt={about.title}
                      className="w-full h-64 sm:h-72 object-cover rounded-3xl border shadow-xl"
                      style={{ borderColor }}
                    />
                  ) : (
                    <div style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }} className="p-7 rounded-3xl border shadow-lg space-y-3">
                      <div className="text-base font-extrabold">Why Choose {info.businessName}?</div>
                      <p style={{ color: mutedText }} className="text-xs sm:text-sm leading-relaxed">
                        {info.workingHours && `Hours: ${info.workingHours}. `}
                        Dedicated service, transparent pricing, and direct owner support.
                      </p>
                    </div>
                  )}
                  <div
                    style={{ backgroundColor: palette.primary }}
                    className="absolute bottom-0 right-3 sm:right-5 px-4 py-2.5 rounded-2xl text-white shadow-xl max-w-[85%]"
                  >
                    <div className="text-[10px] uppercase tracking-wider text-white/80 font-semibold">{config.category}</div>
                    <div className="text-xs font-extrabold truncate">{info.workingHours || info.businessName}</div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  {renderSectionHeading('About Us', about.title || `About ${info.businessName}`)}
                  <p style={{ color: mutedText }} className="text-sm sm:text-base leading-relaxed">
                    {about.text || info.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    {(info.ownerName || info.ownerPhotoUrl) && (
                      <div
                        style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }}
                        className="inline-flex items-center gap-3 p-2.5 pr-4 rounded-full border shadow-sm"
                      >
                        {info.ownerPhotoUrl ? (
                          <img src={info.ownerPhotoUrl} alt={info.ownerName} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div
                            style={{ backgroundColor: `${palette.primary}20`, color: palette.primary }}
                            className="w-10 h-10 rounded-full flex items-center justify-center font-bold"
                          >
                            {(info.ownerName || 'O').slice(0, 1)}
                          </div>
                        )}
                        <div>
                          <div className="text-xs font-bold">{info.ownerName}</div>
                          <div style={{ color: mutedText }} className="text-[11px]">Founder • {info.businessName}</div>
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollToSection('offerings');
                      }}
                      style={{ backgroundColor: palette.primary }}
                      className="px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-md hover:opacity-95 transition"
                    >
                      Explore Our Offerings
                    </button>
                  </div>
                </div>
              </div>

              {departments.length > 0 && (
                <div>
                  <h3 className="text-lg font-extrabold mb-4 flex items-center gap-2">
                    <Layers className="w-4 h-4" style={{ color: palette.primary }} />
                    Departments & Divisions
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {departments.map((d) => (
                      <div key={d.id} style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }} className="p-5 rounded-2xl border shadow-sm">
                        <div className="font-bold text-sm">{d.name}</div>
                        {d.lead && <div style={{ color: palette.accent }} className="text-xs mt-0.5 font-semibold">Lead: {d.lead}</div>}
                        <p style={{ color: mutedText }} className="text-xs mt-2 leading-relaxed">{d.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {experience.length > 0 && (
                <div>
                  <h3 className="text-lg font-extrabold mb-4 flex items-center gap-2">
                    <Award className="w-4 h-4" style={{ color: palette.accent }} />
                    Experience & Credentials
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {experience.map((ex) => (
                      <div key={ex.id} style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }} className="p-5 rounded-2xl border shadow-sm">
                        <span style={{ color: palette.accent }} className="text-xs font-bold">{ex.period}</span>
                        <div className="font-bold text-sm mt-1">{ex.role}</div>
                        <div style={{ color: mutedText }} className="text-xs">{ex.organization}</div>
                        <p style={{ color: mutedText }} className="text-xs mt-2 leading-relaxed">{ex.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>,
            secIdx
          );
        }

        if (sec.type === 'services') {
          const services = config.services || [];
          const schedules = config.categorySpecific?.schedules || [];
          const isCardGrid = sec.layoutVariant === 'cards';
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing)} space-y-10`}>
              {renderSectionHeading('What We Offer', sec.title || 'Our Services', true)}

              {isCardGrid ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {services.map((srv) => (
                    <div
                      key={srv.id}
                      style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }}
                      className="p-6 rounded-2xl border shadow-sm hover:-translate-y-1 hover:shadow-md transition"
                    >
                      <div
                        style={{ backgroundColor: `${palette.primary}18`, color: palette.primary }}
                        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                      >
                        <IconResolver name={srv.icon || 'Sparkles'} className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-base">{srv.title}</h3>
                      <p style={{ color: mutedText }} className="text-xs sm:text-sm mt-2 leading-relaxed">
                        {srv.description}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`grid gap-x-10 gap-y-8 ${sec.layoutVariant === 'list' ? 'grid-cols-1 max-w-3xl mx-auto' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                  {services.map((srv) => (
                    <div key={srv.id} className="flex items-start gap-4">
                      <div
                        style={{ backgroundColor: `${palette.primary}15`, color: palette.primary }}
                        className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
                      >
                        <IconResolver name={srv.icon || 'Sparkles'} className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base">{srv.title}</h3>
                        <p style={{ color: mutedText }} className="text-xs sm:text-sm mt-1.5 leading-relaxed">
                          {srv.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {schedules.length > 0 && (
                <div style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }} className="rounded-2xl border p-6 shadow-sm">
                  <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4" style={{ color: palette.primary }} />
                    Schedule & Timings
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {schedules.map((sc) => (
                      <div key={sc.id} style={{ borderColor }} className="p-3.5 rounded-xl border flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-sm">{sc.className}</div>
                          <div style={{ color: mutedText }} className="text-xs">
                            {sc.day} • {sc.time}
                          </div>
                        </div>
                        <div className="text-right">
                          <div style={{ color: palette.accent }} className="text-xs font-semibold">{sc.trainer}</div>
                          <div style={{ color: mutedText }} className="text-[11px]">{sc.level}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>,
            secIdx
          );
        }

        if (sec.type === 'products') {
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing)} space-y-8`}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                {renderSectionHeading('Catalogue', sec.title || 'Products & Offerings')}
                {productCategories.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {productCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProductCat(cat);
                        }}
                        style={
                          selectedProductCat === cat
                            ? { backgroundColor: palette.primary, color: '#ffffff', borderColor: palette.primary }
                            : { borderColor, color: mutedText }
                        }
                        className="px-4 py-1.5 rounded-full text-xs font-bold border transition"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }}
                    className="rounded-2xl border shadow-sm hover:shadow-lg transition overflow-hidden flex flex-col group"
                  >
                    {prod.imageUrl && (
                      <div className="overflow-hidden">
                        <img src={prod.imageUrl} alt={prod.name} className="w-full h-48 object-cover group-hover:scale-105 transition duration-500" />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span style={{ color: palette.accent }} className="text-[11px] font-bold uppercase tracking-wider">
                            {prod.category || config.category}
                          </span>
                          {prod.badge && (
                            <span
                              style={{ backgroundColor: `${palette.primary}18`, color: palette.primary }}
                              className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                            >
                              {prod.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-base mt-1.5">{prod.name}</h3>
                        <p style={{ color: mutedText }} className="text-xs mt-1.5 leading-relaxed">{prod.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor }}>
                        <div>
                          <span className="text-base font-extrabold">{prod.price}</span>
                          {prod.comparePrice && (
                            <span style={{ color: mutedText }} className="text-xs line-through ml-2">
                              {prod.comparePrice}
                            </span>
                          )}
                        </div>
                        {categorySchema.enableCart ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(prod);
                            }}
                            style={{ backgroundColor: palette.primary }}
                            className="px-4 py-2 rounded-full text-xs font-bold text-white shadow-sm hover:opacity-95"
                          >
                            Add to Cart
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFormState((s) => ({ ...s, subject: `Enquiry: ${prod.name}` }));
                              scrollToSection('contact');
                            }}
                            style={{ borderColor, color: palette.primary }}
                            className="px-4 py-2 rounded-full text-xs font-bold border hover:opacity-85"
                          >
                            Enquire
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'gallery') {
          const items = config.gallery || [];
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing)} space-y-8`}>
              {renderSectionHeading('Showcase', sec.title || 'Gallery & Projects', true)}

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item) => (
                  <div
                    key={item.id}
                    style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }}
                    className="rounded-2xl border shadow-sm hover:shadow-lg transition overflow-hidden flex flex-col group"
                  >
                    {item.imageUrl && (
                      <div className="overflow-hidden">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-48 object-cover group-hover:scale-105 transition duration-500" />
                      </div>
                    )}
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span style={{ color: palette.accent }} className="text-[11px] font-bold uppercase tracking-wider">
                          {item.category}
                        </span>
                        {item.tag && (
                          <span style={{ borderColor, color: mutedText }} className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base">{item.title}</h3>
                      <p style={{ color: mutedText }} className="text-xs leading-relaxed">{item.description}</p>
                      {item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: palette.primary }}
                          className="inline-flex items-center gap-1 text-xs font-bold pt-1"
                        >
                          View Project <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'pricing') {
          const plans = config.pricing || [];
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing)} space-y-8`}>
              {renderSectionHeading('Plans & Pricing', sec.title || 'Packages & Pricing', true)}

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    style={{
                      backgroundColor: isLight ? '#FFFFFF' : palette.surface,
                      borderColor: plan.highlighted ? palette.primary : borderColor,
                    }}
                    className={`p-6 sm:p-7 rounded-3xl border flex flex-col justify-between gap-6 transition ${
                      plan.highlighted ? 'ring-2 ring-blue-500/30 shadow-xl' : 'shadow-sm hover:shadow-md'
                    }`}
                  >
                    <div>
                      <h3 className="font-extrabold text-lg">{plan.name}</h3>
                      <div className="flex items-baseline gap-1 mt-2">
                        <span className="text-3xl font-extrabold">{plan.price}</span>
                        <span style={{ color: mutedText }} className="text-xs">{plan.period}</span>
                      </div>
                      <p style={{ color: mutedText }} className="text-xs mt-2 leading-relaxed">{plan.description}</p>
                      <ul className="mt-5 space-y-2.5">
                        {(plan.features || []).map((ft, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs">
                            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: palette.accent }} />
                            <span>{ft}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormState((s) => ({ ...s, subject: `Plan Enquiry: ${plan.name}` }));
                        scrollToSection('contact');
                      }}
                      style={{
                        background: plan.highlighted
                          ? `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`
                          : 'transparent',
                        borderColor,
                        color: plan.highlighted ? '#ffffff' : palette.text,
                      }}
                      className="w-full py-3 rounded-full text-xs font-bold border hover:opacity-90 transition"
                    >
                      Select {plan.name}
                    </button>
                  </div>
                ))}
              </div>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'testimonials') {
          const testimonials = config.testimonials || [];
          const trainers = config.categorySpecific?.trainers || [];
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing)} space-y-10`}>
              {trainers.length > 0 && (
                <div className="space-y-6">
                  {renderSectionHeading('Specialists', 'Our Specialists & Team')}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {trainers.map((tr) => (
                      <div key={tr.id} style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }} className="p-6 rounded-2xl border shadow-sm">
                        <div className="font-bold text-base">{tr.name}</div>
                        <div style={{ color: palette.accent }} className="text-xs font-semibold mt-0.5">{tr.specialty}</div>
                        {tr.experience && <div style={{ color: mutedText }} className="text-[11px] mt-0.5">{tr.experience}</div>}
                        <p style={{ color: mutedText }} className="text-xs mt-2.5 leading-relaxed">{tr.bio}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {testimonials.length > 0 && (
                <div className="space-y-6">
                  {renderSectionHeading('Testimonials', 'What Clients Say', true)}
                  <div className="grid sm:grid-cols-2 gap-6">
                    {testimonials.map((t) => (
                      <div key={t.id} style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }} className="p-6 sm:p-7 rounded-2xl border shadow-sm">
                        <p className="text-sm italic leading-relaxed">"{t.quote}"</p>
                        <div className="mt-4 pt-3 border-t flex items-center justify-between" style={{ borderColor }}>
                          <div>
                            <div className="font-bold text-sm">{t.name}</div>
                            <div style={{ color: mutedText }} className="text-xs">{t.role}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>,
            secIdx
          );
        }

        if (sec.type === 'contact') {
          return wrapSection(
            sec,
            <div className={`max-w-7xl mx-auto ${getSpacingClass(sec.spacing)}`}>
              <div className="grid lg:grid-cols-12 gap-8 lg:gap-10">
                <div className="lg:col-span-5 space-y-5">
                  {renderSectionHeading('Contact Us', `Get in Touch With ${info.businessName}`)}
                  <div className="space-y-3 text-sm pt-1">
                    {info.phone && (
                      <a
                        href={`tel:${String(info.phone).replace(/[^0-9+]/g, '')}`}
                        target={isPreview ? '_top' : undefined}
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-3 hover:underline"
                      >
                        <Phone className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />
                        <span>{info.phone}</span>
                      </a>
                    )}
                    {info.email && (
                      <a
                        href={`mailto:${String(info.email).trim()}`}
                        target={isPreview ? '_top' : undefined}
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-3 hover:underline"
                      >
                        <Mail className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />
                        <span>{info.email}</span>
                      </a>
                    )}
                    {info.address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: palette.primary }} />
                        <span>{info.address}</span>
                      </div>
                    )}
                    {info.workingHours && (
                      <div className="flex items-center gap-3">
                        <Clock className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />
                        <span>{info.workingHours}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {whatsappHref && (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition"
                      >
                        <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                      </a>
                    )}
                    {socials.map((s) => {
                      const SIcon = s.icon;
                      return (
                        <a
                          key={s.key}
                          href={info.socialLinks[s.key]}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          style={{ borderColor }}
                          className="p-2.5 rounded-full border hover:opacity-80 transition"
                          aria-label={s.label}
                        >
                          <SIcon className="w-4 h-4" />
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleEnquirySubmit}
                    onClick={(e) => e.stopPropagation()}
                    style={{ backgroundColor: isLight ? '#FFFFFF' : palette.surface, borderColor }}
                    className="p-6 sm:p-8 rounded-3xl border shadow-sm space-y-4"
                  >
                    <h3 className="font-extrabold text-lg">Send an Enquiry</h3>
                    {/* Spam Honeypot */}
                    <input
                      type="text"
                      name="_hp"
                      value={formState._hp}
                      onChange={(e) => setFormState((s) => ({ ...s, _hp: e.target.value }))}
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                    />
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="Your Full Name *"
                        value={formState.visitorName}
                        onChange={(e) => setFormState((s) => ({ ...s, visitorName: e.target.value }))}
                        style={{ backgroundColor: palette.bg, borderColor }}
                        className="px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address *"
                        value={formState.email}
                        onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                        style={{ backgroundColor: palette.bg, borderColor }}
                        className="px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                      />
                      <input
                        required
                        placeholder="Mobile Number *"
                        value={formState.mobile}
                        onChange={(e) => setFormState((s) => ({ ...s, mobile: e.target.value }))}
                        style={{ backgroundColor: palette.bg, borderColor }}
                        className="px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                      />
                      <input
                        placeholder="Company / Subject"
                        value={formState.subject}
                        onChange={(e) => setFormState((s) => ({ ...s, subject: e.target.value }))}
                        style={{ backgroundColor: palette.bg, borderColor }}
                        className="px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                      />
                    </div>
                    <textarea
                      required
                      rows={3}
                      placeholder="How can we help you? *"
                      value={formState.description}
                      onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                      style={{ backgroundColor: palette.bg, borderColor }}
                      className="w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none"
                    />
                    {submitError && <p className="text-xs text-rose-400">{submitError}</p>}
                    {submittedId && (
                      <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-300">
                        Enquiry sent successfully! Reference ID: <strong>{submittedId}</strong>
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                      }}
                      className="px-6 py-3 rounded-full text-sm font-bold text-white shadow-md hover:opacity-95 inline-flex items-center gap-2 disabled:opacity-60 transition"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? 'Submitting...' : 'Submit Enquiry'}
                    </button>
                  </form>
                </div>
              </div>
            </div>,
            secIdx
          );
        }

        if (sec.type === 'footer') {
          const fStyle = theme.footerStyle || 'columns';
          return wrapSection(
            sec,
            <footer style={{ backgroundColor: palette.surface }} className="py-12 px-4 sm:px-8">
              {fStyle === 'columns' || fStyle === 'detailed' ? (
                <div className="max-w-7xl mx-auto space-y-8">
                  <div className="grid sm:grid-cols-3 gap-8 text-xs">
                    <div className="space-y-2">
                      <div className="font-extrabold text-sm">{info.businessName}</div>
                      <p style={{ color: mutedText }} className="leading-relaxed">{info.description || info.tagline}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="font-extrabold text-sm">Quick Links</div>
                      <div className="flex flex-wrap gap-3" style={{ color: mutedText }}>
                        {enabledPages.map((pg) => (
                          <button key={pg.id} type="button" onClick={(e) => { e.stopPropagation(); scrollToSection(pg.pageKey); }} className="hover:underline">
                            {pg.title}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5" style={{ color: mutedText }}>
                      <div className="font-extrabold text-sm" style={{ color: palette.text }}>Contact</div>
                      {info.phone && (
                        <div>
                          <a
                            href={`tel:${String(info.phone).replace(/[^0-9+]/g, '')}`}
                            target={isPreview ? '_top' : undefined}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:underline"
                          >
                            {info.phone}
                          </a>
                        </div>
                      )}
                      {info.email && (
                        <div>
                          <a
                            href={`mailto:${String(info.email).trim()}`}
                            target={isPreview ? '_top' : undefined}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:underline"
                          >
                            {info.email}
                          </a>
                        </div>
                      )}
                      {fStyle === 'detailed' && info.workingHours && <div>{info.workingHours}</div>}
                    </div>
                  </div>
                  <div className="pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs" style={{ borderColor, color: mutedText }}>
                    <span>{info.footerText || `© ${new Date().getFullYear()} ${info.businessName}`}</span>
                    <span>Built with VarAm WebTech Studio</span>
                  </div>
                </div>
              ) : (
                <div className={`max-w-7xl mx-auto flex ${fStyle === 'centered' ? 'flex-col text-center' : 'flex-col sm:flex-row justify-between'} items-center gap-3 text-xs`}>
                  <div className="font-semibold">{info.footerText || `© ${new Date().getFullYear()} ${info.businessName}`}</div>
                  <div style={{ color: mutedText }} className="flex items-center gap-4">
                    {info.email && (
                      <a
                        href={`mailto:${String(info.email).trim()}`}
                        target={isPreview ? '_top' : undefined}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline"
                      >
                        {info.email}
                      </a>
                    )}
                    <span>Built with VarAm WebTech Studio</span>
                  </div>
                </div>
              )}
            </footer>,
            secIdx
          );
        }

        return null;
      })}

      {/* Dual Circular Floating Action Buttons on Live Sites (Enquiry / WhatsApp + Scroll Top) */}
      {!isPreview && theme.enquiryWidget !== 'off' && (
        <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp Enquiry"
              className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-2xl flex items-center justify-center transition hover:scale-105"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              style={{ backgroundColor: palette.primary }}
              aria-label="Quick Enquiry"
              className="w-12 h-12 rounded-full text-white shadow-2xl flex items-center justify-center transition hover:scale-105"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => (rootRef.current?.ownerDocument?.defaultView || window).scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ backgroundColor: palette.surface, borderColor, color: palette.text }}
            aria-label="Scroll to top"
            className="w-11 h-11 rounded-full border shadow-lg flex items-center justify-center transition hover:scale-105"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* E-commerce Cart Drawer */}
      {cartOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 bg-black/70 flex justify-end"
        >
          <div
            style={{ backgroundColor: palette.surface, color: palette.text }}
            className="w-full max-w-sm h-full p-5 flex flex-col justify-between shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor }}>
                <h3 className="font-bold text-base">Your Cart ({cart.reduce((s, x) => s + x.qty, 0)})</h3>
                <button type="button" onClick={() => setCartOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                {cart.length === 0 ? (
                  <p style={{ color: mutedText }} className="text-sm">Your cart is empty.</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} style={{ borderColor }} className="p-3 rounded-xl border flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold">{item.name}</div>
                        <div style={{ color: palette.accent }} className="text-xs">{item.price}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => updateCartQty(item.id, -1)} className="p-1 rounded border" style={{ borderColor }}>
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                        <button type="button" onClick={() => updateCartQty(item.id, 1)} className="p-1 rounded border" style={{ borderColor }}>
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  setFormState((s) => ({
                    ...s,
                    subject: `Cart Order Enquiry (${cart.reduce((a, b) => a + b.qty, 0)} items)`,
                  }));
                  scrollToSection('contact');
                }}
                style={{ backgroundColor: palette.primary }}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white"
              >
                Proceed to Order Enquiry
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
