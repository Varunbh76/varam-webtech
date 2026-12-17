import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { TenantSiteRenderer } from '../../components/builder/TenantSiteRenderer';
import { SeoHead } from '../../components/common/SeoHead';

export function PublishedClientSitePage() {
  const { slug, pageSlug } = useParams();
  const [loading, setLoading] = useState(true);
  const [site, setSite] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiClient
      .getPublishedSite(slug)
      .then((res) => {
        if (!active) return;
        setSite(res.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Website is unavailable or has not been published yet.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const favicon = site?.config?.businessInfo?.faviconUrl;
    if (!favicon) return;
    const link = document.querySelector("link[rel~='icon']");
    if (link) link.setAttribute('href', favicon);
  }, [site]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080D1C] text-white flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
        <p className="text-sm text-slate-400">Loading published website...</p>
      </div>
    );
  }

  if (error || !site?.config) {
    return (
      <div className="min-h-screen bg-[#080D1C] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[#0F172A] border border-white/10 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">Website Not Published Yet</h1>
          <p className="text-sm text-slate-300">{error}</p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Visit VarAm WebTech
            </Link>
            <Link
              to="/client/login"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold"
            >
              Owner Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const seo = site.config.seo || {};
  const info = site.config.businessInfo || {};

  return (
    <>
      <SeoHead
        title={seo.metaTitle || info.businessName}
        description={seo.metaDescription || info.description}
        keywords={seo.metaKeywords}
        path={`/client/${site.slug}`}
      />
      <TenantSiteRenderer
        config={site.config}
        tenantId={site.tenantId}
        isPreview={false}
        activePageKey={pageSlug || 'home'}
      />
    </>
  );
}
