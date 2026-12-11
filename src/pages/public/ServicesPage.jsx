import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Clock, Tag, ArrowLeft } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { SeoHead } from '../../components/common/SeoHead';
import { IconResolver } from '../../components/common/IconResolver';

export function ServicesPage() {
  const { slug } = useParams();
  const { siteData } = useSiteData();
  const services = (siteData.services || []).filter((s) => s.isActive !== false);

  const selectedService = slug ? services.find((s) => s.slug === slug) : null;

  if (slug && selectedService) {
    return (
      <>
        <SeoHead
          pageKey="services"
          titleOverride={`${selectedService.title} — VarAm WebTech`}
          descriptionOverride={selectedService.description}
          canonicalPath={`/services/${selectedService.slug}`}
        />
        <section className="pt-32 pb-20 bg-[#080D1C] grid-mesh-dark min-h-screen">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Services
            </Link>

            <div className="p-8 sm:p-10 rounded-3xl bg-[#0F172A] border border-white/10 shadow-2xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shadow-lg">
                  <IconResolver name={selectedService.icon} className="w-7 h-7" />
                </div>
                <div className="flex flex-wrap gap-3">
                  {selectedService.startingPrice && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-sm font-mono text-cyan-300">
                      <Tag className="w-4 h-4" />
                      {selectedService.startingPrice}
                    </span>
                  )}
                  {selectedService.deliveryTimeline && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-slate-300">
                      <Clock className="w-4 h-4 text-violet-400" />
                      {selectedService.deliveryTimeline}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  {selectedService.title}
                </h1>
                <p className="mt-2 text-lg text-cyan-300 font-medium">{selectedService.tagline}</p>
                <p className="mt-4 text-slate-300 leading-relaxed">{selectedService.description}</p>
              </div>

              <div className="pt-4 border-t border-white/10">
                <h2 className="font-display text-xl font-bold text-white mb-4">
                  Key Capabilities & Deliverables
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(selectedService.features || []).map((feat) => (
                    <div
                      key={feat}
                      className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-200">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 flex flex-wrap gap-4">
                <Link
                  to={`/contact?service=${encodeURIComponent(selectedService.title)}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 shadow-lg shadow-blue-600/25"
                >
                  Request Quote for {selectedService.title}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/15"
                >
                  View Sample Concepts
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead pageKey="services" canonicalPath="/services" />

      <section className="pt-32 pb-16 bg-[#080D1C] grid-mesh-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
            Our Services
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-3 max-w-3xl">
            End-to-End Website Solutions Built Around Your Business Model
          </h1>
          <p className="mt-4 text-lg text-slate-300 max-w-2xl">
            Whether you are launching an online store, growing a fitness studio, establishing corporate credibility, or needing custom workflows, we architect for speed and conversion.
          </p>
        </div>
      </section>

      <section className="bg-[#0B1224] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {services.map((srv, idx) => (
            <motion.div
              key={srv.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="p-7 sm:p-9 rounded-3xl bg-[#0F172A]/90 border border-white/10 hover:border-blue-500/40 transition-all grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shadow-lg">
                    <IconResolver name={srv.icon} className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-cyan-400">
                      0{idx + 1} · {srv.deliveryTimeline || 'Flexible Timeline'}
                    </span>
                    <h2 className="font-display text-2xl font-bold text-white">{srv.title}</h2>
                  </div>
                </div>
                <p className="text-sm font-medium text-blue-300">{srv.tagline}</p>
                <p className="text-sm text-slate-400 leading-relaxed">{srv.description}</p>

                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to={`/contact?service=${encodeURIComponent(srv.title)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-sm font-semibold text-white shadow-md"
                  >
                    Enquire Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/services/${srv.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-white transition"
                  >
                    Service Details
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(srv.features || []).map((feat) => (
                  <div
                    key={feat}
                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-200">{feat}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
}
