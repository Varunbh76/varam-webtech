import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowUpRight, Lock, MessageCircle } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useSiteData } from '../../context/SiteDataContext';

export function Footer() {
  const { siteData } = useSiteData();
  const branding = siteData.settings?.branding || {};
  const contact = siteData.settings?.contact || {};
  const footer = siteData.content?.footer || {};
  const services = siteData.services || [];
  const nav = siteData.content?.navigation || [];

  const socials = contact.socials || {};

  return (
    <footer className="bg-[#040711] border-t border-white/10 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo
              companyName={branding.companyName}
              tagline={branding.tagline}
              logoUrl={branding.logoUrl}
              variant="dark"
              size="md"
            />
            <p className="text-sm text-slate-400 leading-relaxed">
              {footer.aboutSummary}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {Object.entries(socials)
                .filter(([, url]) => Boolean(url))
                .map(([network, url]) => (
                  <a
                    key={network}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-slate-300 hover:text-white hover:border-cyan-400/50 transition capitalize inline-flex items-center gap-1"
                  >
                    {network}
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              {nav.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="text-slate-400 hover:text-cyan-300 transition">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/templates"
                  className="text-slate-400 hover:text-cyan-300 transition"
                >
                  Website Templates
                </Link>
              </li>
              <li>
                <Link
                  to="/client/login"
                  className="text-cyan-300 hover:text-white transition font-medium"
                >
                  Website Owner Login
                </Link>
              </li>
              <li>
                <Link
                  to="/client/register"
                  className="text-slate-400 hover:text-cyan-300 transition"
                >
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-slate-400 hover:text-blue-400 transition"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Super Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Web Solutions
            </h4>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0, 6).map((srv) => (
                <li key={srv.id}>
                  <Link
                    to={`/services/${srv.slug}`}
                    className="text-slate-400 hover:text-cyan-300 transition"
                  >
                    {srv.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Get In Touch
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              {contact.email && (
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-start gap-2.5 hover:text-white transition"
                  >
                    <Mail className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{contact.email}</span>
                  </a>
                </li>
              )}
              {contact.phone && (
                <li>
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="flex items-start gap-2.5 hover:text-white transition"
                  >
                    <Phone className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>{contact.phone}</span>
                  </a>
                </li>
              )}
              {contact.whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-2.5 hover:text-emerald-300 transition"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </li>
              )}
              {contact.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>{contact.address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {footer.copyrightText || 'VarAm WebTech. All rights reserved.'}
          </p>
          <p>
            Sample concepts in Portfolio are interactive demonstration builds crafted by VarAm WebTech.
          </p>
        </div>
      </div>
    </footer>
  );
}
